FROM python:3.13-slim
RUN apt-get update && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-ind poppler-utils && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY server.py impor.py qr.py ./
COPY static ./static
COPY asset ./asset
ENV DATA_DIR=/data PYTHONUNBUFFERED=1
CMD ["python", "server.py"]
