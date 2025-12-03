from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import random

app = FastAPI()

class PredictRequest(BaseModel):
    hour: int
    location: str

@app.get("/")
def read_root():
    return {"status": "AI Service running"}

@app.post("/predict")
def predict_price(request: PredictRequest):
    # Logic: If hour > 17 (5 PM), return multiplier 1.5, else 1.0
    multiplier = 1.5 if request.hour > 17 else 1.0
    return {"multiplier": multiplier}

@app.post("/ocr-scan")
def ocr_scan():
    # Mock OCR: Return a random license plate
    letters = "".join(random.choices("ABCDEFGHIJKLMNOPQRSTUVWXYZ", k=2))
    numbers = "".join(random.choices("0123456789", k=4))
    plate = f"MH 12 {letters} {numbers}"
    return {"license_plate": plate}
