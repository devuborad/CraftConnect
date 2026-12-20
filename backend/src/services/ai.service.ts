// @ts-ignore
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { ENV } from '../config/env.js';
import { db } from '../config/db.js';
import { cryptoRandomUUID } from '../utils/uuid.js';
import { ImageService } from './image.service.js';
import { getRotatedKeys, markKeyQuotaExceeded } from '../utils/keyRotator.js';

export function sanitizeCatalogueOutput(item: any): CatalogueAIOutput {
  const guRegex = /[\u0A80-\u0AFF]/g;
  const hiRegex = /[\u0900-\u097F]/g;
  const latinRegex = /[a-zA-Z]/;

  // 1. Clean English Title & Description (MUST contain valid Latin words and NO Gujarati or Devanagari characters)
  let rawTitleEn = (item.title || item.titleEn || '')
    .replace(guRegex, '')
    .replace(hiRegex, '')
    .replace(/[^\w\s\-\,\&\(\)\'\"]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!latinRegex.test(rawTitleEn) || rawTitleEn.length < 3) {
    rawTitleEn = item.title || 'Handcrafted Artisan Product';
  }

  let rawDescEn = (item.descriptionEn || '')
    .replace(guRegex, '')
    .replace(hiRegex, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!latinRegex.test(rawDescEn) || rawDescEn.length < 5) {
    rawDescEn = item.descriptionEn || '';
  }

  // 2. Clean Hindi Title & Description (MUST contain valid Devanagari script and NO Gujarati characters)
  let rawTitleHi = (item.titleHindi || item.titleHi || '')
    .replace(guRegex, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!hiRegex.test(rawTitleHi) || rawTitleHi.length < 2) {
    rawTitleHi = item.titleHindi || 'हस्तनिर्मित उत्पाद';
  }

  let rawDescHi = (item.descriptionHi || '')
    .replace(guRegex, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!hiRegex.test(rawDescHi) || rawDescHi.length < 5) {
    rawDescHi = item.descriptionHi || '';
  }

  // 3. Clean Gujarati Title & Description (MUST contain valid Gujarati script and NO Devanagari characters)
  let rawTitleGu = (item.titleGujarati || item.titleGu || '')
    .replace(hiRegex, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!guRegex.test(rawTitleGu) || rawTitleGu.length < 2) {
    rawTitleGu = item.titleGujarati || 'હસ્તનિર્મિત વસ્તુ';
  }

  let rawDescGu = (item.descriptionGu || '')
    .replace(hiRegex, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!guRegex.test(rawDescGu) || rawDescGu.length < 5) {
    rawDescGu = item.descriptionGu || '';
  }

  return {
    title: rawTitleEn || item.title,
    titleGujarati: rawTitleGu || item.titleGujarati,
    titleHindi: rawTitleHi || item.titleHindi,
    category: item.category || 'Handicrafts',
    material: item.material || 'Not specified',
    craftType: item.craftType || 'Not specified',
    origin: item.origin || 'Not specified',
    descriptionEn: rawDescEn || item.descriptionEn || '',
    descriptionHi: rawDescHi || item.descriptionHi || '',
    descriptionGu: rawDescGu || item.descriptionGu || '',
  };
}

export interface CatalogueAIInput {
  transcript?: string;
  language?: 'gu' | 'hi' | 'en';
  originalImage?: string;
  craftType?: string;
  file?: {
    buffer: Buffer;
    mimetype: string;
  };
}

export interface CatalogueAIOutput {
  title: string;
  titleGujarati: string;
  titleHindi: string;
  category: string;
  material: string;
  craftType: string;
  origin: string;
  descriptionEn: string;
  descriptionHi: string;
  descriptionGu: string;
}

export class AIService {
  /**
   * Log AI requests into ai_activity table for admin analytics
   */
  static async logActivity(
    userId: string | null,
    feature: 'image_enhancement' | 'catalogue' | 'pricing' | 'chat' | 'speech',
    status: 'success' | 'failed' = 'success',
    processingTimeMs: number = 1200
  ): Promise<void> {
    try {
      const id = cryptoRandomUUID();
      let validUserId = userId;
      if (userId) {
        const [rows]: any = await db.execute(`SELECT id FROM users WHERE id = ?`, [userId]);
        if (!rows || rows.length === 0) {
          validUserId = null;
        }
      }
      await db.execute(
        `INSERT INTO ai_activity (id, user_id, feature, status, processing_time_ms, created_at) VALUES (?, ?, ?, ?, ?, NOW())`,
        [id, validUserId, feature, status, processingTimeMs]
      );
    } catch (err) {
      console.warn('Failed to log AI activity:', err);
    }
  }

  /**
   * Image studio enhancement abstraction
   */
  static async enhanceImage(imageUrl: string, userId: string | null) {
    return ImageService.enhanceProductImage({ imageUrl }, userId);
  }

  /**
   * Generates multi-lingual catalogue from image & voice transcript using Gemini multimodal AI
   */
  static async generateCatalogue(input: CatalogueAIInput, userId: string | null): Promise<CatalogueAIOutput> {
    const startTime = Date.now();
    const candidateKeys = getRotatedKeys();
    const candidateModels = [
      ENV.GEMINI_MODEL,
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3-flash-preview',
      'gemini-flash-latest'
    ].filter((v, i, a) => v && a.indexOf(v) === i);

    try {
      if (!candidateKeys || candidateKeys.length === 0) {
        console.warn('⚠️ Gemini Catalogue Warning: GEMINI_API_KEY is not configured in environment variables.');
        const err: any = new Error('GEMINI_API_KEY is not configured in backend/.env.');
        err.statusCode = 500;
        throw err;
      }

      // 1. Process and encode the uploaded image
      let base64Data = '';
      let mimeType = 'image/jpeg';

      const detectMimeFromBuffer = (buf: Buffer, fallbackMime?: string): string => {
        if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
          return 'image/jpeg';
        }
        if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
          return 'image/png';
        }
        if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
          return 'image/webp';
        }
        if (buf.length >= 3 && buf.toString('ascii', 0, 3) === 'GIF') {
          return 'image/gif';
        }
        const normalized = (fallbackMime || '').toLowerCase().split(';')[0].trim();
        if (normalized === 'image/jpg' || normalized === 'image/pjpeg' || normalized === 'image/jfif') {
          return 'image/jpeg';
        }
        if (normalized === 'image/x-png') {
          return 'image/png';
        }
        if (normalized.startsWith('image/')) {
          return normalized;
        }
        return 'image/jpeg';
      };

      if (input.file && input.file.buffer) {
        base64Data = input.file.buffer.toString('base64');
        mimeType = detectMimeFromBuffer(input.file.buffer, input.file.mimetype);
      } else if (input.originalImage && typeof input.originalImage === 'string') {
        const rawImg = input.originalImage.trim();
        if (rawImg.startsWith('data:image')) {
          const parts = rawImg.split(',');
          base64Data = parts[1] || '';
          const match = parts[0].match(/data:(image\/[a-zA-Z0-9\+\-]+);base64/i);
          const buf = Buffer.from(base64Data, 'base64');
          mimeType = detectMimeFromBuffer(buf, match ? match[1] : undefined);
        } else {
          // Support local /uploads/... paths directly from disk (including http://localhost:.../uploads/...)
          let localRelPath: string | null = null;
          if (rawImg.startsWith('/uploads/')) {
            localRelPath = rawImg.slice(1);
          } else if (rawImg.includes('/uploads/')) {
            const idx = rawImg.indexOf('/uploads/');
            if (rawImg.startsWith('http://localhost') || rawImg.startsWith('http://127.0.0.1')) {
              localRelPath = rawImg.slice(idx + 1);
            }
          }

          if (localRelPath) {
            const diskPath = path.resolve(process.cwd(), localRelPath);
            if (fs.existsSync(diskPath)) {
              const diskBuf = fs.readFileSync(diskPath);
              base64Data = diskBuf.toString('base64');
              const ext = path.extname(diskPath).toLowerCase();
              const extMime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
              mimeType = detectMimeFromBuffer(diskBuf, extMime);
            }
          }

          if (!base64Data && (rawImg.startsWith('http://') || rawImg.startsWith('https://'))) {
            try {
              const fetchRes = await fetch(rawImg, {
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
              });
              if (fetchRes.ok) {
                const arrayBuf = await fetchRes.arrayBuffer();
                const fetchBuf = Buffer.from(arrayBuf);
                base64Data = fetchBuf.toString('base64');
                const contentHeader = fetchRes.headers.get('content-type');
                mimeType = detectMimeFromBuffer(fetchBuf, contentHeader || undefined);
              }
            } catch (e) {
              console.warn('[Gemini AI] Failed to fetch image URL for vision processing:', e);
            }
          }
        }
      }

      if (!base64Data) {
        const err: any = new Error('Product image is required for AI catalogue generation.');
        err.statusCode = 400;
        throw err;
      }

      const transcriptText = (input.transcript && input.transcript.trim()) ? input.transcript.trim() : 'Not provided';
      const lang = input.language || 'gu';
      const craft = input.craftType || 'Not specified';

      const promptText = `You are analyzing a product image uploaded by a rural Indian artisan along with what the artisan spoke/typed about it.

Analyze BOTH:
1. The actual visible product in the photo (exact item, shape, colors, patterns, artwork, material, craft style).
2. Every meaningful detail in the artisan's spoken/typed line (product name/use, material, origin/village, festival/occasion, making story, special quality).

Combine the visual evidence from the photo AND the spoken line into one cohesive, accurate marketplace catalogue.
Do not invent facts that cannot reasonably be inferred from the image or the spoken line.
If exact origin is not stated or visible, return 'Not specified' rather than inventing a location.
If material is uncertain, return the most likely material visually or from the spoken line; otherwise return 'Not specified'.

Context provided:
- Spoken / Typed Line by Artisan: "${transcriptText}"
- Artisan Preferred Language: "${lang}"
- Craft Specialty / Type (if selected): "${craft}"

Reasoning order:
1. What exact product is visibly present in the photo? (e.g., clay pot / kalash / diya, saree / chaniya choli, wooden figurine, silver/bead jewellery, terracotta vase, embroidered wall hanging, etc.)
2. What details did the artisan mention in their spoken/typed line? Incorporate those details naturally into the title, metadata, and descriptions.
3. What material and craft technique match the photo + spoken line?
4. Use spoken line for origin/location if provided.

Strict Language Isolation & Formatting Rules:
- "title" must be in 100% English (Latin script), specific to the photo + spoken line.
- "titleHindi" must be in 100% Hindi (Devanagari script), translating the specific product title.
- "titleGujarati" must be in 100% Gujarati (Gujarati script), translating the specific product title.
- "category" must be assigned to EXACTLY ONE of: "Textiles", "Pottery", "Woodcraft", "Jewellery", "Handicrafts", "Art", "Home Decor".
- "material": visible material or material stated in the spoken line; if uncertain, return "Not specified".
- "craftType": visible craft technique or technique stated in the spoken line; if uncertain, return "Not specified".
- "origin": if stated in artisan spoken line, use that; otherwise return "Not specified".
- "descriptionEn": 2-3 sentences in 100% pure English describing the visible product from the photo and incorporating the details from the artisan's spoken line.
- "descriptionHi": 2-3 sentences in 100% pure Hindi (Devanagari script) describing the same product and spoken details.
- "descriptionGu": 2-3 sentences in 100% pure Gujarati (Gujarati script) describing the same product and spoken details.
- The three descriptions must be localized versions of the SAME product information. Do not merge languages into one description.

Do NOT generate generic text like "Authentic Handcrafted Artisan Heritage Item" when the product in the photo is identifiable.
Do NOT output markdown (no \`\`\`json code blocks).
Do NOT return explanatory text outside JSON.

Return ONLY a valid raw JSON object with exactly these fields:
{
  "title": "",
  "titleGujarati": "",
  "titleHindi": "",
  "category": "",
  "material": "",
  "craftType": "",
  "origin": "",
  "descriptionEn": "",
  "descriptionHi": "",
  "descriptionGu": ""
}`;

      const contentsParts: any[] = [
        {
          inlineData: {
            mimeType: mimeType,
            data: base64Data,
          },
        },
        promptText,
      ];

      let response: any = null;
      let lastErr: any = null;

      // Key & Model Rotation Loop
      keyLoop: for (const apiKey of candidateKeys) {
        const ai = new GoogleGenAI({ apiKey });
        for (const mName of candidateModels) {
          try {
            const apiPromise = ai.models.generateContent({
              model: mName,
              contents: contentsParts,
              config: {
                responseMimeType: 'application/json',
              },
            });
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error(`Timeout on ${mName}`)), 15000));
            response = await Promise.race([apiPromise, timeoutPromise]);
            if (response && response.text) {
              console.log(`[Gemini AI] Successfully generated catalogue using key (${apiKey.substring(0, 12)}...) and model '${mName}'`);
              break keyLoop;
            }
          } catch (e: any) {
            lastErr = e;
            const is429 = e.message?.includes('429') || e.message?.includes('Quota exceeded') || e.message?.includes('RESOURCE_EXHAUSTED');
            if (is429) {
              console.warn(`[Gemini AI] Rate limit (429) on key (${apiKey.substring(0, 12)}...) model '${mName}'. Switching active key...`);
              markKeyQuotaExceeded(apiKey);
              break;
            } else {
              console.warn(`[Gemini AI] Model '${mName}' notice:`, e.message || e);
            }
          }
        }
      }

      if (!response || !response.text) {
        const err: any = new Error(lastErr?.message || 'Gemini API models call failed across all candidate keys/models.');
        err.statusCode = 502;
        throw err;
      }

      const rawText = response.text || '';
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        const err: any = new Error('Gemini API response did not contain a valid JSON object structure.');
        err.statusCode = 502;
        throw err;
      }

      const parsed = JSON.parse(jsonMatch[0]);
      const titleEn = (parsed.title || parsed.titleEn || '').trim();
      const descriptionEn = (parsed.descriptionEn || '').trim();

      if (!titleEn || !descriptionEn) {
        const err: any = new Error('JSON validation failed: missing product title or description.');
        err.statusCode = 502;
        throw err;
      }

      const output: CatalogueAIOutput = {
        title: titleEn,
        titleGujarati: (parsed.titleGujarati || parsed.titleGu || '').trim() || 'હસ્તનિર્મિત વસ્તુ',
        titleHindi: (parsed.titleHindi || parsed.titleHi || '').trim() || 'हस्तनिर्मित उत्पाद',
        category: (typeof parsed.category === 'string' && parsed.category.trim()) ? parsed.category.trim() : 'Handicrafts',
        material: (typeof parsed.material === 'string' && parsed.material.trim()) ? parsed.material.trim() : 'Not specified',
        craftType: (typeof parsed.craftType === 'string' && parsed.craftType.trim()) ? parsed.craftType.trim() : (input.craftType || 'Not specified'),
        origin: (typeof parsed.origin === 'string' && parsed.origin.trim()) ? parsed.origin.trim() : 'Not specified',
        descriptionEn,
        descriptionHi: (typeof parsed.descriptionHi === 'string' && parsed.descriptionHi.trim()) ? parsed.descriptionHi.trim() : descriptionEn,
        descriptionGu: (typeof parsed.descriptionGu === 'string' && parsed.descriptionGu.trim()) ? parsed.descriptionGu.trim() : descriptionEn,
      };

      await this.logActivity(userId, 'catalogue', 'success', Date.now() - startTime);
      return sanitizeCatalogueOutput(output);
    } catch (err: any) {
      console.error('❌ Gemini AI Catalogue Generation failed:', err.message || err);
      await this.logActivity(userId, 'catalogue', 'failed', Date.now() - startTime);
      throw err;
    }
  }

  /**
   * Generates rich multilingual product descriptions using Gemini AI
   */
  static async generateMultilingualDescriptions(input: {
    title: string;
    category?: string;
    material?: string;
    craftType?: string;
    origin?: string;
    story?: string;
  }, userId: string | null): Promise<{ descriptionEn: string; descriptionHi: string; descriptionGu: string }> {
    const startTime = Date.now();
    const candidateKeys = getRotatedKeys();
    const candidateModels = [ENV.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview', 'gemini-flash-latest'].filter((v, i, a) => v && a.indexOf(v) === i);

    if (candidateKeys && candidateKeys.length > 0) {
      const prompt = `You are CraftConnect AI, an expert digital cataloguer and copywriter for Indian rural artisans.
Write rich, compelling, 2-3 sentence multilingual product descriptions tailored to the craft item described below.

Product Details:
- Title: "${input.title}"
- Category: "${input.category || 'Handicrafts'}"
- Material: "${input.material || 'Natural Materials'}"
- Craft Specialty: "${input.craftType || 'Traditional Handcraft'}"
- Origin / Region: "${input.origin || 'India'}"
- Artisan Story / Input: "${input.story || ''}"

Guidelines:
1. "descriptionEn": Write an elegant, rich 2-3 sentence English description highlighting heritage, design, materials, and artisan skill.
2. "descriptionHi": Write an authentic 2-3 sentence Hindi description in Devanagari script.
3. "descriptionGu": Write an authentic 2-3 sentence Gujarati description in Gujarati script.

Respond with ONLY a raw JSON object:
{
  "descriptionEn": "string",
  "descriptionHi": "string",
  "descriptionGu": "string"
}`;

      for (const apiKey of candidateKeys) {
        const ai = new GoogleGenAI({ apiKey });
        for (const mName of candidateModels) {
          try {
            const apiPromise = ai.models.generateContent({
              model: mName,
              contents: prompt,
              config: {
                responseMimeType: 'application/json',
              },
            });
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('AI Description Timeout')), 12000));
            const response: any = await Promise.race([apiPromise, timeoutPromise]);

            const rawText = response.text || '';
            const jsonMatch = rawText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const parsed = JSON.parse(jsonMatch[0]);
              if (parsed.descriptionEn && parsed.descriptionHi && parsed.descriptionGu) {
                await this.logActivity(userId, 'catalogue', 'success', Date.now() - startTime);
                return {
                  descriptionEn: parsed.descriptionEn,
                  descriptionHi: parsed.descriptionHi,
                  descriptionGu: parsed.descriptionGu,
                };
              }
            }
          } catch (err: any) {
            const is429 = err.message?.includes('429') || err.message?.includes('Quota exceeded') || err.message?.includes('RESOURCE_EXHAUSTED');
            if (is429) {
              console.warn(`[Gemini AI] Rate limit (429) on key (${apiKey.substring(0, 12)}...) model '${mName}'. Rotating key...`);
              markKeyQuotaExceeded(apiKey);
              break;
            } else {
              console.warn(`⚠️ Gemini AI description enhancement notice (${mName}):`, err.message || err);
            }
          }
        }
      }
    }

    await this.logActivity(userId, 'catalogue', 'failed', Date.now() - startTime);
    const title = input.title || 'Handcrafted Indian Artisan Item';
    const mat = input.material || 'traditional natural materials';
    const craft = input.craftType || 'handicraft techniques';
    const origin = input.origin || 'India';

    return {
      descriptionEn: `Handmade with authentic artisan passion in ${origin}, this original ${title} is crafted using finest ${mat} and heritage ${craft} techniques. Perfect for adding timeless Indian elegance, rustic charm, and rich cultural heritage to your collection.`,
      descriptionHi: `${origin} के प्रसिद्ध कारीगरों द्वारा ${mat} और पारंपरिक ${craft} से हस्तनिर्मित यह प्रामाणिक ${title} भारतीय लोक कला और सांस्कृतिक विरासत का उत्कृष्ट प्रतीक है।`,
      descriptionGu: `${origin} ના શ્રેષ્ઠ કારીગરો દ્વારા ${mat} અને પરંપરાગત ${craft} કળા વડે હાથથી બનાવેલ આ અસલી ${title} ભારતીય સંસ્કૃતિ અને અનન્ય કારીગરીનું અદભુત પ્રતીક છે.`
    };
  }

  /**
   * CraftMate Floating AI Assistant chatbot response using Gemini AI
   */
  static async handleCraftMateChat(prompt: string, userId: string | null): Promise<string> {
    const startTime = Date.now();
    const candidateKeys = getRotatedKeys();
    const candidateModels = [ENV.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3-flash-preview', 'gemini-flash-latest'].filter((v, i, a) => v && a.indexOf(v) === i);

    if (candidateKeys && candidateKeys.length > 0) {
      for (const apiKey of candidateKeys) {
        const ai = new GoogleGenAI({ apiKey });
        for (const mName of candidateModels) {
          try {
            const apiPromise = ai.models.generateContent({
              model: mName,
              contents: `You are CraftMate 🤖, an AI assistant for CraftConnect AI—an e-commerce platform helping Indian rural artisans bring their crafts online and connect with buyers.
Artisan/User question: "${prompt}".

Provide a friendly, helpful, short response (2-3 sentences max) answering their query in clear language. You may include Gujarati or Hindi words naturally.`,
            });
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('AI Chat Timeout')), 6000));
            const response: any = await Promise.race([apiPromise, timeoutPromise]);

            if (response && response.text) {
              await this.logActivity(userId, 'chat', 'success', Date.now() - startTime);
              return response.text.trim();
            }
          } catch (err: any) {
            console.warn(`❌ Gemini Chat notice (${mName}):`, err.message || err);
          }
        }
      }
      await this.logActivity(userId, 'chat', 'failed', Date.now() - startTime);
    } else {
      await this.logActivity(userId, 'chat', 'failed', Date.now() - startTime);
    }

    const lower = prompt.toLowerCase();
    let reply = 'Namaste! I am CraftMate 🤖. I am here to assist you with describing your products, setting fair prices, translating descriptions into Gujarati, Hindi, or English, and finding buyers across India!';

    if (lower.includes('price') || lower.includes('cost') || lower.includes('ભાવ')) {
      reply = 'To set a fair price, list your raw material cost, labor hours, and packaging expenses. Our AI Pricing Assistant will calculate fair market ranges and recommended prices!';
    } else if (lower.includes('photo') || lower.includes('image') || lower.includes('ફોટો')) {
      reply = 'Use clear, bright lighting for your product photos! You can tap "Improve Photo with AI" in the Add Product wizard to automatically clean the background and enhance colors.';
    } else if (lower.includes('buyer') || lower.includes('sell') || lower.includes('વેચાણ')) {
      reply = 'Buyers on CraftConnect can view your products in the Marketplace or send direct Bulk Order Inquiries. Keep your stock and details updated to receive more inquiries!';
    }

    return reply;
  }
}
