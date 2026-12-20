import torch
from PIL import Image
from transformers import AutoModelForImageSegmentation
from torchvision import transforms


# =========================
# CONFIGURATION
# =========================

MODEL_PATH = "./models/BiRefNet"
INPUT_IMAGE = "./input/pottery.jpg"
OUTPUT_IMAGE = "./output/pottery_no_bg.png"

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"


# =========================
# LOAD MODEL
# =========================

print("Loading BiRefNet...")
print("Device:", DEVICE)

model = AutoModelForImageSegmentation.from_pretrained(
    MODEL_PATH,
    trust_remote_code=True
)

model = model.to(DEVICE)
model.eval()

print("BiRefNet loaded successfully.")


# =========================
# LOAD IMAGE
# =========================

image = Image.open(INPUT_IMAGE).convert("RGB")

print("Input image:", INPUT_IMAGE)
print("Image size:", image.size)


# =========================
# PREPROCESS IMAGE
# =========================

transform = transforms.Compose([
    transforms.Resize((1024, 1024)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

input_tensor = transform(image).unsqueeze(0).to(DEVICE)


# =========================
# RUN BIREFNET
# =========================

print("Removing background...")

with torch.no_grad():
    prediction = model(input_tensor)[-1].sigmoid()


# =========================
# CREATE MASK
# =========================

mask = prediction[0].squeeze().cpu()

mask = transforms.ToPILImage()(mask)

mask = mask.resize(image.size)


# =========================
# CREATE TRANSPARENT IMAGE
# =========================

image = image.convert("RGBA")

image.putalpha(mask)


# =========================
# SAVE RESULT
# =========================

image.save(OUTPUT_IMAGE)

print()
print("Background removal completed!")
print("Output:", OUTPUT_IMAGE)