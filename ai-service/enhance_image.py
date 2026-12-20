import cv2
import numpy as np
from PIL import Image, ImageEnhance


# =========================
# CONFIGURATION
# =========================

INPUT_IMAGE = "./output/pottery_no_bg.png"
OUTPUT_IMAGE = "./output/pottery_enhanced.png"


# =========================
# LOAD IMAGE
# =========================

print("Loading image...")

image = Image.open(INPUT_IMAGE).convert("RGBA")

print("Image loaded:", image.size)


# =========================
# SPLIT RGB + ALPHA
# =========================

rgb = image.convert("RGB")
alpha = image.getchannel("A")


# =========================
# BRIGHTNESS
# =========================

print("Improving brightness...")

brightness = ImageEnhance.Brightness(rgb)
rgb = brightness.enhance(1.08)


# =========================
# CONTRAST
# =========================

print("Improving contrast...")

contrast = ImageEnhance.Contrast(rgb)
rgb = contrast.enhance(1.10)


# =========================
# COLOR
# =========================

print("Improving color...")

color = ImageEnhance.Color(rgb)
rgb = color.enhance(1.08)


# =========================
# SHARPNESS
# =========================

print("Improving sharpness...")

sharpness = ImageEnhance.Sharpness(rgb)
rgb = sharpness.enhance(1.15)


# =========================
# COMBINE WITH ORIGINAL MASK
# =========================

enhanced = rgb.convert("RGBA")
enhanced.putalpha(alpha)


# =========================
# SAVE
# =========================

enhanced.save(OUTPUT_IMAGE)

print()
print("================================")
print("Image enhancement completed!")
print("Output:", OUTPUT_IMAGE)
print("================================")