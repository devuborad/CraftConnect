import os
import uuid

import torch
from PIL import Image, ImageEnhance
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import FileResponse
from transformers import AutoModelForImageSegmentation
from torchvision import transforms


# ============================================================
# CONFIGURATION
# ============================================================

MODEL_PATH = "./models/BiRefNet"

UPLOAD_DIR = "./uploads"
OUTPUT_DIR = "./processed"

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"


# ============================================================
# CREATE DIRECTORIES
# ============================================================

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)


# ============================================================
# FASTAPI
# ============================================================

app = FastAPI(
    title="CraftConnect AI Service",
    description="AI image processing service for CraftConnect",
    version="1.0.0"
)


# ============================================================
# LOAD BIREFNET
# ============================================================

print("Loading BiRefNet...")
print("Device:", DEVICE)

model = AutoModelForImageSegmentation.from_pretrained(
    MODEL_PATH,
    trust_remote_code=True
)

model = model.to(DEVICE)
model.eval()

print("BiRefNet loaded successfully.")


# ============================================================
# BIREFNET TRANSFORM
# ============================================================

transform = transforms.Compose([
    transforms.Resize((1024, 1024)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# ============================================================
# HEALTH CHECK
# ============================================================

@app.get("/")
def root():
    return {
        "message": "CraftConnect AI Service is running",
        "status": "online"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "device": DEVICE,
        "gpu": torch.cuda.get_device_name(0)
        if torch.cuda.is_available()
        else "CPU"
    }


# ============================================================
# IMAGE PROCESSING
# ============================================================

@app.post("/api/image/process")
async def process_image(file: UploadFile = File(...)):

    # --------------------------------------------------------
    # Validate file
    # --------------------------------------------------------

    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are supported."
        )

    # --------------------------------------------------------
    # Generate unique filename
    # --------------------------------------------------------

    image_id = str(uuid.uuid4())

    input_path = os.path.join(
        UPLOAD_DIR,
        f"{image_id}_input"
    )

    output_path = os.path.join(
        OUTPUT_DIR,
        f"{image_id}_processed.png"
    )

    # --------------------------------------------------------
    # Save uploaded image
    # --------------------------------------------------------

    image_bytes = await file.read()

    with open(input_path, "wb") as buffer:
        buffer.write(image_bytes)

    print()
    print("======================================")
    print("Processing image")
    print("Filename:", file.filename)
    print("Device:", DEVICE)
    print("======================================")

    try:

        # ----------------------------------------------------
        # Load image
        # ----------------------------------------------------

        image = Image.open(input_path).convert("RGB")

        original_size = image.size

        print("Original size:", original_size)

        # ----------------------------------------------------
        # Prepare input for BiRefNet
        # ----------------------------------------------------

        input_tensor = transform(image).unsqueeze(0).to(DEVICE)

        # ----------------------------------------------------
        # Background removal
        # ----------------------------------------------------

        print("Removing background...")

        with torch.no_grad():

            prediction = model(input_tensor)[-1].sigmoid()

        mask = prediction[0].squeeze().cpu()

        mask = transforms.ToPILImage()(mask)

        mask = mask.resize(original_size)

        # ----------------------------------------------------
        # Image enhancement
        # ----------------------------------------------------

        print("Enhancing image...")

        enhanced = image

        enhanced = ImageEnhance.Brightness(
            enhanced
        ).enhance(1.08)

        enhanced = ImageEnhance.Contrast(
            enhanced
        ).enhance(1.10)

        enhanced = ImageEnhance.Color(
            enhanced
        ).enhance(1.08)

        enhanced = ImageEnhance.Sharpness(
            enhanced
        ).enhance(1.15)

        # ----------------------------------------------------
        # Add transparency
        # ----------------------------------------------------

        enhanced = enhanced.convert("RGBA")

        enhanced.putalpha(mask)

        # ----------------------------------------------------
        # Save result
        # ----------------------------------------------------

        enhanced.save(output_path)

        print("Processing completed!")
        print("Output:", output_path)

        # ----------------------------------------------------
        # Return processed image
        # ----------------------------------------------------

        return FileResponse(
            output_path,
            media_type="image/png",
            filename="craftconnect_processed.png"
        )

    except Exception as e:

        print("ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail=f"Image processing failed: {str(e)}"
        )