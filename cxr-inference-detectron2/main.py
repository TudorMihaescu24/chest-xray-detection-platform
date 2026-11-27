import asyncio
import base64
from enum import Enum
from io import BytesIO

import numpy as np
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
from pydantic import BaseModel

from predict_resnet import PredictResnet
from predict_retinanet import PredictRetinanet

CORS_ORIGINS = [
    "http://localhost:4200",
    "http://localhost:8080",
    "http://localhost:3000",
    "http://127.0.0.1:4200",
]


class Detectron2Model(str, Enum):
    resnet50 = "detectron2-resnet50"
    retinanet = "detectron2-retinanet"


class InferencePrediction(BaseModel):
    image: str
    model: Detectron2Model = Detectron2Model.resnet50


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)

models = {
    Detectron2Model.resnet50: PredictResnet(
        zoo_config="COCO-Detection/faster_rcnn_R_50_FPN_3x.yaml",
        weights_path="detectron2-resnet50.pth",
    ),
    Detectron2Model.retinanet: PredictRetinanet(
        zoo_config="COCO-Detection/retinanet_R_101_FPN_3x.yaml",
        weights_path="detectron2-retinanet.pth",
    ),
}


def decode_image(file_bytes):
    image = Image.open(BytesIO(file_bytes)).convert("RGB")
    return np.array(image)


@app.post("/inference-detectron2")
async def inference_detectron2(body: InferencePrediction):
    try:
        image = await asyncio.to_thread(decode_image, base64.b64decode(body.image))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid base64 image data.")

    detector = models[body.model]
    detections = await asyncio.to_thread(detector.predict, image)
    return {"detections": detections}
