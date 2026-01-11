# from fastapi import FastAPI
# from pydantic import BaseModel
# import joblib
# import numpy as np

# app = FastAPI(title="PCOS Prediction Service")

# # Load the trained model
# model_path = "pcos_model.pkl"
# model = joblib.load(model_path)

# # Mapping dictionaries (same as used in training)
# BMI_MAP = {
#     "Underweight": 0,
#     "Normal": 1,
#     "Overweight": 2,
#     "Obese": 3
# }

# MENSTRUAL_MAP = {
#     "Regular": 0,
#     "Irregular": 1
# }

# HIRSUTISM_MAP = {
#     "No": 0,
#     "Yes": 1
# }

# ACNE_MAP = {
#     "None": 0,
#     "Mild": 1,
#     "Moderate": 2,
#     "Severe": 3
# }

# FAMILY_HISTORY_MAP = {
#     "No": 0,
#     "Yes": 1
# }

# # Input schema
# class PCOSInput(BaseModel):
#     Age: float
#     BMI: str
#     Menstrual_Regularity: str
#     Hirsutism: str
#     Acne_Severity: str
#     Family_History_of_PCOS: str

# @app.get("/")
# def root():
#     return {"status": "PCOS ML service running"}

# @app.post("/predict")
# def predict(data: PCOSInput):
#     try:
#         # Map string inputs to numeric
#         bmi = BMI_MAP.get(data.BMI)
#         menstrual = MENSTRUAL_MAP.get(data.Menstrual_Regularity)
#         hirsutism = HIRSUTISM_MAP.get(data.Hirsutism)
#         acne = ACNE_MAP.get(data.Acne_Severity)
#         family_history = FAMILY_HISTORY_MAP.get(data.Family_History_of_PCOS)

#         # Check for invalid inputs
#         if None in [bmi, menstrual, hirsutism, acne, family_history]:
#             return {"error": "Invalid input values. Check spelling or allowed options."}

#         # Prepare input array
#         X = np.array([[data.Age, bmi, menstrual, hirsutism, acne, family_history]])

#         # Prediction
#         pred = model.predict(X)[0]
#         prob = model.predict_proba(X)[0][1] if hasattr(model, "predict_proba") else None

#         return {
#             "pcos_prediction": int(pred),
#             "risk_probability": float(prob) if prob is not None else None
#         }

#     except Exception as e:
#         return {"error": str(e)}
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import numpy as np
import os

app = FastAPI(title="PCOS Prediction Service")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load the trained model
model_path = "pcos_model.pkl"

if not os.path.exists(model_path):
    raise FileNotFoundError(f"Model file not found: {model_path}")

model = joblib.load(model_path)
print(f"✅ Model loaded successfully from {model_path}")

# Mapping dictionaries (same as used in training)
BMI_MAP = {
    "Underweight": 0,
    "Normal": 1,
    "Overweight": 2,
    "Obese": 3
}

MENSTRUAL_MAP = {
    "Regular": 0,
    "Irregular": 1
}

HIRSUTISM_MAP = {
    "No": 0,
    "Yes": 1
}

ACNE_MAP = {
    "None": 0,
    "Mild": 1,
    "Moderate": 2,
    "Severe": 3
}

FAMILY_HISTORY_MAP = {
    "No": 0,
    "Yes": 1
}

# Input schema
class PCOSInput(BaseModel):
    Age: float = Field(..., ge=15, le=50, description="Age between 15 and 50")
    BMI: str = Field(..., description="BMI category: Underweight, Normal, Overweight, Obese")
    Menstrual_Regularity: str = Field(..., description="Regular or Irregular")
    Hirsutism: str = Field(..., description="Yes or No")
    Acne_Severity: str = Field(..., description="None, Mild, Moderate, or Severe")
    Family_History_of_PCOS: str = Field(..., description="Yes or No")

@app.get("/")
def root():
    return {
        "status": "PCOS ML service running",
        "model": "RandomForest",
        "version": "1.0"
    }

@app.post("/predict")
def predict(data: PCOSInput):
    try:
        print(f"📥 Received prediction request: {data.dict()}")
        
        # Map string inputs to numeric
        bmi = BMI_MAP.get(data.BMI)
        menstrual = MENSTRUAL_MAP.get(data.Menstrual_Regularity)
        hirsutism = HIRSUTISM_MAP.get(data.Hirsutism)
        acne = ACNE_MAP.get(data.Acne_Severity)
        family_history = FAMILY_HISTORY_MAP.get(data.Family_History_of_PCOS)

        # Check for invalid inputs
        if bmi is None:
            return {"error": f"Invalid BMI value '{data.BMI}'. Allowed: Underweight, Normal, Overweight, Obese"}
        if menstrual is None:
            return {"error": f"Invalid Menstrual_Regularity value '{data.Menstrual_Regularity}'. Allowed: Regular, Irregular"}
        if hirsutism is None:
            return {"error": f"Invalid Hirsutism value '{data.Hirsutism}'. Allowed: Yes, No"}
        if acne is None:
            return {"error": f"Invalid Acne_Severity value '{data.Acne_Severity}'. Allowed: None, Mild, Moderate, Severe"}
        if family_history is None:
            return {"error": f"Invalid Family_History_of_PCOS value '{data.Family_History_of_PCOS}'. Allowed: Yes, No"}

        # Prepare input array in correct order
        X = np.array([[data.Age, bmi, menstrual, hirsutism, acne, family_history]])
        
        print(f"🔢 Encoded features: {X}")

        # Prediction
        pred = model.predict(X)[0]
        prob = model.predict_proba(X)[0][1] if hasattr(model, "predict_proba") else None

        result = {
            "pcos_prediction": int(pred),
            "risk_probability": float(prob) if prob is not None else 0.5
        }
        
        print(f"✅ Prediction result: {result}")

        return result

    except Exception as e:
        print(f"❌ Prediction error: {str(e)}")
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)