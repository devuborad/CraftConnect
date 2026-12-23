import { db } from '../config/db.js';
import { cryptoRandomUUID } from '../utils/uuid.js';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import FormData from 'form-data';

const UPLOAD_DIR = path.resolve(
  process.cwd(),
  'uploads/products'
);

const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL ||
  'http://127.0.0.1:8000';

const MAX_SIZE = 10 * 1024 * 1024;

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/pjpeg',
  'image/jfif',
  'image/png',
  'image/x-png',
  'image/webp',
  'image/gif',
];

function detectImageMime(buf: Buffer, fallbackMime?: string, filename?: string): string {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'image/png';
  }
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  const norm = (fallbackMime || '').toLowerCase().split(';')[0].trim();
  if (norm === 'image/jpg' || norm === 'image/pjpeg' || norm === 'image/jfif') return 'image/jpeg';
  if (norm === 'image/x-png') return 'image/png';
  if (norm.startsWith('image/')) return norm;
  const lower = (filename || '').toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, {
    recursive: true,
  });
}

export interface ImageEnhanceInput {
  imageUrl?: string;

  file?: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
    size: number;
  };

  productId?: string;
}

export interface ImageEnhanceOutput {
  originalImageUrl: string;
  enhancedImageUrl: string;
  status: 'completed';
}

export class ImageService {

  // ============================================================
  // LOG AI ACTIVITY
  // ============================================================

  static async logActivity(
    userId: string | null,
    status: 'success' | 'failed',
    processingTimeMs: number,
    metadata?: Record<string, any>
  ): Promise<void> {

    try {

      const id = cryptoRandomUUID();

      let validUserId = userId;

      if (userId) {

        const [rows]: any =
          await db.execute(
            'SELECT id FROM users WHERE id = ?',
            [userId]
          );

        if (
          !rows ||
          rows.length === 0
        ) {
          validUserId = null;
        }
      }

      await db.execute(
        `INSERT INTO ai_activity
        (
          id,
          user_id,
          feature,
          status,
          processing_time_ms,
          created_at
        )
        VALUES
        (
          ?,
          ?,
          'image_enhancement',
          ?,
          ?,
          NOW()
        )`,
        [
          id,
          validUserId,
          status,
          processingTimeMs,
        ]
      );

    } catch (error) {

      console.warn(
        'Failed to log image AI activity:',
        error
      );

    }
  }


  // ============================================================
  // MAIN IMAGE ENHANCEMENT
  // ============================================================

  static async enhanceProductImage(
    input: ImageEnhanceInput,
    userId: string | null
  ): Promise<ImageEnhanceOutput> {

    const startTime = Date.now();

    let imageBuffer: Buffer | null = null;
    let mimeType = '';
    let originalUrl =
      input.imageUrl || '';


    // ==========================================================
    // 1. GET IMAGE
    // ==========================================================

    if (input.file) {

      if (
        !input.file.buffer ||
        input.file.buffer.length === 0
      ) {

        const error: any =
          new Error(
            'Product image file is empty or corrupted.'
          );

        error.statusCode = 400;

        throw error;
      }


      if (
        input.file.size > MAX_SIZE
      ) {

        const error: any =
          new Error(
            'Image file size exceeds maximum limit of 10 MB.'
          );

        error.statusCode = 413;

        throw error;
      }


      imageBuffer =
        input.file.buffer;

      mimeType = detectImageMime(
        imageBuffer,
        input.file.mimetype,
        input.file.originalname
      );

      if (
        !ALLOWED_MIME_TYPES.includes(
          mimeType
        )
      ) {

        const error: any =
          new Error(
            'Unsupported image format. Please use JPG, PNG, or WEBP.'
          );

        error.statusCode = 400;

        throw error;
      }

      originalUrl =
        `uploaded://${input.file.originalname}`;
    }


    // ==========================================================
    // BASE64 IMAGE
    // ==========================================================

    else if (
      originalUrl.startsWith('data:')
    ) {

      const matches =
        originalUrl.match(
          /^data:(image\/[a-zA-Z0-9+\-]+);base64,/i
        );

      if (!matches) {

        const error: any =
          new Error(
            'Invalid base64 image format.'
          );

        error.statusCode = 400;

        throw error;
      }


      mimeType =
        matches[1].toLowerCase();


      if (
        !ALLOWED_MIME_TYPES.includes(
          mimeType
        )
      ) {

        const error: any =
          new Error(
            'Unsupported image format.'
          );

        error.statusCode = 400;

        throw error;
      }


      const base64Data =
        originalUrl.split(',')[1];

      imageBuffer =
        Buffer.from(
          base64Data,
          'base64'
        );
    }


    // ==========================================================
    // HTTP IMAGE
    // ==========================================================

    else if (
      originalUrl.startsWith(
        'http://'
      ) ||
      originalUrl.startsWith(
        'https://'
      )
    ) {

      try {

        const response =
          await axios.get(
            originalUrl,
            {
              responseType:
                'arraybuffer',
            }
          );


        imageBuffer =
          Buffer.from(
            response.data
          );


        mimeType =
          (response.headers[
            'content-type'
          ] as string) || 'image/jpeg';

      } catch (error: any) {

        const err: any =
          new Error(
            `Failed to fetch image URL: ${error.message}`
          );

        err.statusCode = 400;

        throw err;
      }
    }


    // ==========================================================
    // NO IMAGE
    // ==========================================================

    else {

      const error: any =
        new Error(
          'Product image is required.'
        );

      error.statusCode = 400;

      throw error;
    }


    // ==========================================================
    // 2. FINAL VALIDATION
    // ==========================================================

    if (
      !imageBuffer ||
      imageBuffer.length === 0
    ) {

      const error: any =
        new Error(
          'Unable to extract valid image data.'
        );

      error.statusCode = 400;

      throw error;
    }


    // ==========================================================
    // 3. SEND IMAGE TO FASTAPI
    // ==========================================================

    console.log('');
    console.log(
      '======================================'
    );

    console.log(
      '[CraftConnect AI] Sending image to local AI service...'
    );

    console.log(
      '[CraftConnect AI] AI Service:',
      AI_SERVICE_URL
    );

    console.log(
      '[CraftConnect AI] Image size:',
      imageBuffer.length,
      'bytes'
    );

    console.log(
      '======================================'
    );


    try {

      const form =
        new FormData();


      /*
       * FastAPI expects:
       * file: UploadFile = File(...)
       */

      form.append(
        'file',
        imageBuffer,
        {
          filename:
            input.file?.originalname ||
            'product-image.jpg',

          contentType:
            mimeType ||
            'image/jpeg',
        }
      );


      // ========================================================
      // CALL FASTAPI
      // ========================================================

      const response =
        await axios.post(
          `${AI_SERVICE_URL}/api/image/process`,
          form,
          {
            headers:
              form.getHeaders(),

            maxContentLength:
              Infinity,

            maxBodyLength:
              Infinity,

            responseType:
              'arraybuffer',

            timeout:
              120000,
          }
        );


      // ========================================================
      // 4. RECEIVE PROCESSED IMAGE
      // ========================================================

      const processedBuffer =
        Buffer.from(
          response.data
        );


      if (
        processedBuffer.length === 0
      ) {

        const error: any =
          new Error(
            'AI service returned an empty image.'
          );

        error.statusCode = 502;

        throw error;
      }


      console.log(
        '[CraftConnect AI] Processed image received:',
        processedBuffer.length,
        'bytes'
      );


      // ========================================================
      // 5. SAVE PROCESSED IMAGE
      // ========================================================

      const safeId =
        input.productId
          ? input.productId.replace(
              /[^a-zA-Z0-9_-]/g,
              ''
            )
          : 'session';


      const timestamp =
        Date.now();


      const randomSuffix =
        Math.random()
          .toString(36)
          .substring(2, 8);


      const filename =
        `enhanced_${safeId}_${timestamp}_${randomSuffix}.png`;


      const filePath =
        path.join(
          UPLOAD_DIR,
          filename
        );


      fs.writeFileSync(
        filePath,
        processedBuffer
      );


      if (
        !fs.existsSync(
          filePath
        ) ||
        fs.statSync(
          filePath
        ).size === 0
      ) {

        const error: any =
          new Error(
            'Failed to save processed image.'
          );

        error.statusCode = 500;

        throw error;
      }


      console.log(
        '[CraftConnect AI] Saved:',
        filePath
      );


      // ========================================================
      // 6. IMAGE URL
      // ========================================================

      const enhancedImageUrl =
        `/uploads/products/${filename}`;


      // ========================================================
      // 7. UPDATE PRODUCT
      // ========================================================

      if (
        input.productId
      ) {

        await db.execute(
          `UPDATE products
           SET enhanced_image_url = ?,
               updated_at = NOW()
           WHERE id = ?`,
          [
            enhancedImageUrl,
            input.productId,
          ]
        );
      }


      // ========================================================
      // 8. LOG SUCCESS
      // ========================================================

      const processingTime =
        Date.now() - startTime;


      await this.logActivity(
        userId,
        'success',
        processingTime,
        {
          ai_engine:
            'BiRefNet + Local Image Enhancement',

          device:
            'NVIDIA RTX 5050',

          processing_time_ms:
            processingTime,
        }
      );


      console.log(
        '[CraftConnect AI] Image processing completed!'
      );

      console.log(
        '[CraftConnect AI] Output:',
        enhancedImageUrl
      );

      console.log(
        '[CraftConnect AI] Processing time:',
        processingTime,
        'ms'
      );


      // ========================================================
      // 9. RETURN
      // ========================================================

      return {
        originalImageUrl:
          originalUrl,

        enhancedImageUrl,

        status:
          'completed',
      };

    } catch (error: any) {

      console.error(
        '[CraftConnect AI] Image processing failed:',
        error.message
      );


      await this.logActivity(
        userId,
        'failed',
        Date.now() - startTime
      );


      // Convert Axios errors into useful messages
      if (
        error.response
      ) {

        let message =
          `AI service returned HTTP ${error.response.status}`;

        try {

          const data =
            Buffer.isBuffer(
              error.response.data
            )
              ? error.response.data.toString()
              : error.response.data;

          if (
            data?.detail
          ) {
            message =
              data.detail;
          }

        } catch {
          // Ignore parsing error
        }

        const err: any =
          new Error(message);

        err.statusCode = 502;

        throw err;
      }


      throw error;
    }
  }
}

