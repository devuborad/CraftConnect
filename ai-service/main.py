import os
import threading
import uuid

import torch
from PIL import Image, ImageEnhance
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.concurrency import run_in_threadpool
from fastapi.responses import FileResponse
from transformers import AutoModelForImageSegmentation
from torchvision import transforms


# ============================================================
# CONFIGURATION
# ============================================================

MODEL_PATH = "./models/BiRefNet"

UPLOAD_DIR = "./uploads"
OUTPUT_DIR = "./processed"

def select_device() -> str:
    if not torch.cuda.is_available():
        return "cpu"
    try:
        major, minor = torch.cuda.get_device_capability(0)
        arch = f"sm_{major}{minor}"
        arch_list = getattr(torch.cuda, "get_arch_list", lambda: [])()
        if arch_list and arch not in arch_list:
            print(f"GPU {torch.cuda.get_device_name(0)} ({arch}) not in PyTorch arch list {arch_list}; using CPU.")
            return "cpu"
        t = torch.zeros((1, 3, 8, 8), device="cuda")
        _ = torch.nn.functional.relu(t).sum().item()
        return "cuda"
    except Exception as exc:
        print("CUDA unavailable for inference, falling back to CPU:", exc)
        return "cpu"


DEVICE = select_device()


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

if DEVICE == "cpu":
    model = model.float()

model = model.to(DEVICE)
model.eval()
MODEL_DTYPE = next(model.parameters()).dtype

print("BiRefNet loaded successfully. dtype:", MODEL_DTYPE)

INFERENCE_LOCK = threading.Lock()


# ============================================================
# BIREFNET TRANSFORM
# ============================================================

def build_transform(device: str):
    input_size = 1024 if device == "cuda" else 512
    return transforms.Compose([
        transforms.Resize((input_size, input_size)),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],
            std=[0.229, 0.224, 0.225]
        )
    ])


transform = build_transform(DEVICE)


def run_birefnet_and_enhance(input_path: str, output_path: str):
    global DEVICE, MODEL_DTYPE, model, transform

    image = Image.open(input_path).convert("RGB")
    original_size = image.size
    print("Original size:", original_size)

    with INFERENCE_LOCK:
        print("Removing background...")
        input_tensor = transform(image).unsqueeze(0).to(device=DEVICE, dtype=MODEL_DTYPE)

        try:
            with torch.inference_mode():
                prediction = model(input_tensor)[-1].sigmoid()
        except RuntimeError as cuda_err:
            if DEVICE == "cuda":
                print("CUDA inference failed, falling back to CPU float32:", str(cuda_err))
                DEVICE = "cpu"
                model = model.to("cpu").float()
                MODEL_DTYPE = torch.float32
                transform = build_transform("cpu")
                input_tensor = transform(image).unsqueeze(0).to(device="cpu", dtype=torch.float32)
                with torch.inference_mode():
                    prediction = model(input_tensor)[-1].sigmoid()
            else:
                raise

        mask = prediction[0].squeeze().detach().float().cpu()
        mask = transforms.ToPILImage()(mask).resize(original_size)

    print("Enhancing image...")
    enhanced = ImageEnhance.Brightness(image).enhance(1.08)
    enhanced = ImageEnhance.Contrast(enhanced).enhance(1.10)
    enhanced = ImageEnhance.Color(enhanced).enhance(1.08)
    enhanced = ImageEnhance.Sharpness(enhanced).enhance(1.15)
    enhanced = enhanced.convert("RGBA")
    enhanced.putalpha(mask)
    enhanced.save(output_path)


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
    global DEVICE, MODEL_DTYPE, model

    # --------------------------------------------------------
    # Validate file
    # --------------------------------------------------------

    allowed_types = {
        "image/jpeg",
        "image/jpg",
        "image/pjpeg",
        "image/jfif",
        "image/png",
        "image/x-png",
        "image/webp",
    }

    content_type = (file.content_type or "").lower().split(";")[0].strip()
    filename_lower = (file.filename or "").lower()
    is_valid_ext = filename_lower.endswith((".jpg", ".jpeg", ".jfif", ".png", ".webp"))

    if content_type not in allowed_types and not (
        content_type in ("", "application/octet-stream", "binary/octet-stream") and is_valid_ext
    ):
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
        await run_in_threadpool(run_birefnet_and_enhance, input_path, output_path)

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