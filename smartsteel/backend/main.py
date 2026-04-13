from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sys, os

sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'ml'))
from model import predict

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class SteelInput(BaseModel):
    carbon: float
    chromium: float
    nickel: float
    manganese: float
    heat_temp: float
    cooling_rate: str
    duration: float
    exposure_time: float
    env_type: str
    ph: float
    env_temp: float

@app.get("/api/health")
def health():
    return {"status": "ok", "service": "SmartSteel Lite+"}

@app.post("/api/predict")
def predict_properties(data: SteelInput):
    try:
        result = predict(data.dict())
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))