FROM pytorch/pytorch:2.1.0-cuda11.8-cudnn8-runtime

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3-dev gcc g++ git libgl1 libglib2.0-0 libxcb1 \
    && rm -rf /var/lib/apt/lists/*

RUN pip install --timeout=120 "git+https://github.com/facebookresearch/detectron2.git"

RUN --mount=type=cache,target=/root/.cache/pip \
    pip install --timeout=120 opencv-python-headless fastapi uvicorn python-multipart pillow pydantic

# Force a single numpy after all installs — conda + pip layering causes _ARRAY_API mismatch
RUN conda remove --force numpy -y && pip install --timeout=120 "numpy==1.26.4"

WORKDIR /app
COPY . .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
