# filesonar as a made-up user "sam", for the README demo. See demo/README.md.
FROM python:3.13-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends tesseract-ocr ffmpeg \
 && rm -rf /var/lib/apt/lists/*

COPY pyproject.toml README.md LICENSE /src/
COPY src /src/src
RUN pip install --no-cache-dir "/src[media]"

RUN useradd --create-home --uid 1000 sam
USER sam
WORKDIR /home/sam
ENTRYPOINT ["filesonar"]
