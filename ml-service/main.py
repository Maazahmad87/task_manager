from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import joblib
import pandas as pd
import os

app = FastAPI(title="Project Management ML Service")

# Allow CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model
model_path = os.path.join(os.path.dirname(__file__), 'overdue_model.pkl')
try:
    model = joblib.load(model_path)
    print("Model loaded successfully.")
except Exception as e:
    print(f"Error loading model: {e}. Please run train_model.py first.")
    model = None

class TaskFeatures(BaseModel):
    days_until_due_date: int
    status_change_frequency: int
    assignee_role: int  # 0 for Member, 1 for Admin
    project_member_count: int

@app.get("/")
def read_root():
    return {"message": "ML Service is running. Use /predict-overdue"}

@app.post("/predict-overdue")
def predict_overdue(features: TaskFeatures):
    if model is None:
        raise HTTPException(status_code=500, detail="Model is not loaded. Train model first.")
        
    try:
        # Create DataFrame for prediction
        df = pd.DataFrame([features.dict()])
        
        # Predict probability
        # predict_proba returns [[prob_0, prob_1]]
        probability = model.predict_proba(df)[0][1]
        
        return {
            "probability": round(probability, 4),
            "is_high_risk": probability > 0.5
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
