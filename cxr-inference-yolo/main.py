import asyncio
import base64
from enum import Enum
from io import BytesIO

import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from pydantic import BaseModel

from predict_detection import PredictDetection

CORS_ORIGINS = [
    "http://localhost:4200",
    "http://localhost:8080",
    "http://localhost:3000",
    "http://127.0.0.1:4200",
]


class YoloModel(str, Enum):
    yolo11l = "yolo11l"
    yolo26l = "yolo26l"


class InferencePrediction(BaseModel):
    image: str
    model: YoloModel = YoloModel.yolo26l


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

models = {
    YoloModel.yolo11l: PredictDetection("yolo11l.pt"),
    YoloModel.yolo26l: PredictDetection("yolo26l.pt"),
}


def decode_image(file_bytes):
    image = Image.open(BytesIO(file_bytes)).convert("RGB")
    return np.array(image)


@app.post("/inference-yolo")
async def inference_yolo(body: InferencePrediction):
    try:
        image = await asyncio.to_thread(decode_image, base64.b64decode(body.image))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 image data.")

    detector = models[body.model]
    detections = await asyncio.to_thread(detector.predict, image)
    return {"detections": detections}
