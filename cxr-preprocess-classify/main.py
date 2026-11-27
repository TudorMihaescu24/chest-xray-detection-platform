import asyncio
import base64
import logging
from io import BytesIO

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image

from preprocess import PreprocessImage
from classificator import Classificator

# Constants
# ---------------------------------------------------------------------------

ALLOWED_CONTENT_TYPES = {"image/png", "image/jpeg", "image/jpg", "application/octet-stream"}

CORS_ORIGINS = [
    "http://localhost:4200",
    "http://localhost:8080",
    "http://localhost:3000",
    "http://127.0.0.1:4200",
]

# App & middleware
# ---------------------------------------------------------------------------

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

# Services
# ---------------------------------------------------------------------------

preprocessor = PreprocessImage()
classificator = Classificator()

# Helpers
# ---------------------------------------------------------------------------

def decode_image(file_bytes: bytes) -> np.ndarray:
    pil_img = Image.open(BytesIO(file_bytes)).convert("RGB")
    return np.array(pil_img)


def encode_png(arr: np.ndarray) -> str:
    pil = Image.fromarray(arr.astype(np.uint8))
    buf = BytesIO()
    pil.save(buf, format="PNG")
    return base64.b64encode(buf.getvalue()).decode("utf-8")


def validate_file(file: UploadFile) -> None:
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(status_code=400, detail=f"Unsupported file type: {file.content_type}")


async def run_preprocessing(file_bytes: bytes) -> np.ndarray:
    img_np = await asyncio.to_thread(decode_image, file_bytes)
    processed = await asyncio.to_thread(preprocessor.process, img_np)
    if processed is None:
        raise HTTPException(status_code=422, detail="Could not detect lungs.")
    return processed

# Routes
# ---------------------------------------------------------------------------

@app.post("/preprocess")
async def inference(image: UploadFile = File(...)):
    validate_file(image)
    file_bytes = await image.read()
    processed = await run_preprocessing(file_bytes)

    probs = await asyncio.to_thread(classificator.get_probs, processed)
    classifications = sorted(
        [{"class_id": i, "confidence": round(float(probs[i]) * 100, 2)} for i in range(len(probs))],
        key=lambda x: x["confidence"],
        reverse=True,
    )

    if not classificator.classifier_passes(probs):
        return {
            "image": encode_png(processed),
            "classifications": classifications,
            "toDetector": False,
        }

    return  { 
        "image": encode_png(processed),
        "classifications": classifications,
        "toDetector": True,
        }
