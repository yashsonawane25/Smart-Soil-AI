import os
import joblib
import pandas as pd
import numpy as np
import warnings
from typing import Dict, Any, List

# Suppress Version Mismatch warnings from scikit-learn unpickling
warnings.filterwarnings("ignore", category=UserWarning)

class InferenceEngine:
    def __init__(self):
        # Resolve pickle files path relative to this script
        self.base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
        
        self.crop_model_path = os.path.join(self.base_dir, "crop_model.pkl")
        self.le_crop_path = os.path.join(self.base_dir, "le_crop.pkl")
        self.soil_model_path = os.path.join(self.base_dir, "soil_model.pkl")
        self.le_soil_path = os.path.join(self.base_dir, "le_soil.pkl")
        self.le_fert_path = os.path.join(self.base_dir, "le_fert.pkl")

        # Load models
        print("🌱 Loading ML models and label encoders...")
        self.crop_model = joblib.load(self.crop_model_path)
        self.le_crop = joblib.load(self.le_crop_path)
        self.soil_model = joblib.load(self.soil_model_path)
        self.le_soil = joblib.load(self.le_soil_path)
        self.le_fert = joblib.load(self.le_fert_path)

        # Alphabetical mapping for Crop Type used in fertilizer model
        self.fertilizer_crop_classes = [
            'Barley', 'Cotton', 'Ground Nuts', 'Maize', 'Millets', 
            'Oil seeds', 'Paddy', 'Pulses', 'Sugarcane', 'Tobacco', 'Wheat'
        ]

    def predict_crop(self, n: float, p: float, k: float, ph: float, temp: float, humidity: float, rainfall: float) -> Dict[str, Any]:
        """
        Crop Recommendation Model
        Inputs: N, P, K, pH, temperature, humidity, rainfall
        Returns: crop, confidence, explanation
        """
        # Create DataFrame matching feature names seen at fit time
        sample = pd.DataFrame(
            [[n, p, k, temp, humidity, ph, rainfall]],
            columns=['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
        )
        
        # Run prediction
        pred_encoded = self.crop_model.predict(sample)[0]
        crop_name = self.le_crop.inverse_transform([pred_encoded])[0]

        # Calculate confidence
        probabilities = self.crop_model.predict_proba(sample)[0]
        confidence = float(probabilities[pred_encoded])

        # Generate custom reasoning explanation
        reason = self._generate_crop_reasoning(crop_name, n, p, k, ph, temp, humidity, rainfall)

        return {
            "crop": crop_name,
            "confidence": confidence,
            "explanation": reason
        }

    def predict_fertilizer(self, temp: float, humidity: float, moisture: float, soil_type: str, crop_type: str, n: float, k: float, p: float) -> Dict[str, Any]:
        """
        Fertilizer Recommendation Model (soil_model.pkl)
        Inputs: Temperature, Humidity, Moisture, Soil Type, Crop Type, Nitrogen, Potassium, Phosphorous
        Returns: fertilizer, quantity, method, reasoning
        """
        # 1. Map Soil Type using le_soil
        try:
            # Match case-insensitively or exact match
            soil_idx = self.le_soil.transform([soil_type.strip().capitalize()])[0]
        except Exception:
            # Fallback to Loamy if not recognized
            soil_idx = self.le_soil.transform(["Loamy"])[0]

        # 2. Map Crop Type using alphabetical index
        crop_clean = crop_type.strip().title()
        if crop_clean in self.fertilizer_crop_classes:
            crop_idx = self.fertilizer_crop_classes.index(crop_clean)
        else:
            # Check matches or default to Maize (index 3)
            matching = [i for i, c in enumerate(self.fertilizer_crop_classes) if crop_clean in c]
            crop_idx = matching[0] if matching else 3

        # Create DataFrame with exact column names seen at fit time in soil_model.pkl
        sample = pd.DataFrame(
            [[temp, humidity, moisture, float(soil_idx), float(crop_idx), n, k, p]],
            columns=['Temparature', 'Humidity', 'Moisture', 'Soil Type', 'Crop Type', 'Nitrogen', 'Potassium', 'Phosphorous']
        )

        # Predict fertilizer encoded ID
        pred_encoded = self.soil_model.predict(sample)[0]
        fertilizer_name = self.le_fert.inverse_transform([pred_encoded])[0]

        # Details
        quantity = self._get_fertilizer_quantity(fertilizer_name, n, p, k)
        method = self._get_fertilizer_method(fertilizer_name)
        reasoning = self._get_fertilizer_reasoning(fertilizer_name, n, p, k, crop_type)

        return {
            "fertilizer": fertilizer_name,
            "quantity": quantity,
            "method": method,
            "reasoning": reasoning
        }

    def _generate_crop_reasoning(self, crop: str, n: float, p: float, k: float, ph: float, temp: float, hum: float, rain: float) -> str:
        # Custom agronomic feedback based on crops and parameters
        if crop == "rice":
            return f"Rice requires warm temperatures ({temp:.1f}°C), high humidity ({hum:.1f}%), and high rainfall ({rain:.1f}mm). Your parameters show excellent water availability and suitable moisture levels for optimal paddy field flooding."
        elif crop == "maize":
            return f"Maize thrives in well-drained loamy soils. Your soil pH of {ph:.1f} and moderate rainfall ({rain:.1f}mm) provide the optimal balance for root structure and seedling establishment."
        elif crop == "cotton":
            return f"Cotton requires high temperatures ({temp:.1f}°C) and low to moderate rainfall ({rain:.1f}mm). The current dry/warm climate matches the cotton vegetative phase requirements."
        elif crop in ["watermelon", "muskmelon"]:
            return f"Melons require low rainfall, high temperature ({temp:.1f}°C) and warm sandy/loamy soil. Your nitrogen levels ({n:.0f}) and dry climate support high sugar accumulation."
        elif crop == "coffee":
            return f"Coffee requires moderate rainfall ({rain:.1f}mm), rich nitrogen levels ({n:.0f}), and acidic/neutral pH ({ph:.1f}). This provides the proper environment for coffee cherry growth."
        else:
            return f"Selected '{crop}' because it matches your current soil profile (N-P-K: {n:.0f}-{p:.0f}-{k:.0f}, pH: {ph:.1f}) and current atmospheric conditions (Temp: {temp:.1f}°C, Humidity: {hum:.1f}%, Rainfall: {rain:.1f}mm)."

    def _get_fertilizer_quantity(self, fert: str, n: float, p: float, k: float) -> str:
        if fert == "Urea":
            return "150-200 kg/hectare" if n < 50 else "100-120 kg/hectare"
        elif fert == "DAP":
            return "100-150 kg/hectare" if p < 40 else "75-100 kg/hectare"
        elif fert == "10-26-26":
            return "200-250 kg/hectare" if k < 30 else "150-180 kg/hectare"
        else:
            return "150-200 kg/hectare"

    def _get_fertilizer_method(self, fert: str) -> str:
        if fert in ["Urea", "DAP"]:
            return "Broadcasting (spread evenly across soil surface) or Band Placement (applied in rows alongside crop seeds)."
        elif fert in ["17-17-17", "20-20", "28-28"]:
            return "Top Dressing (applied to soil surface after crop emerges) or fertigation if using drip irrigation."
        else:
            return "Side dressing or incorporation into the top 5-10 cm of soil during bed preparation."

    def _get_fertilizer_reasoning(self, fert: str, n: float, p: float, k: float, crop: str) -> str:
        if fert == "Urea":
            return f"Urea is recommended due to the low Nitrogen level ({n:.0f} mg/kg) in your soil. Nitrogen is the building block of vegetative growth, leaf production, and overall crop vigor for {crop}."
        elif fert == "DAP":
            return f"DAP (Diammonium Phosphate) is recommended to address Phosphorous deficits ({p:.0f} mg/kg). Phosphorous is vital for root development, early cell division, and flowering."
        elif fert == "10-26-26":
            return f"10-26-26 is selected because your soil shows strong Potassium requirement ({k:.0f} mg/kg) but needs a balance of other nutrients for robust water regulation, disease resistance, and stem strength."
        else:
            return f"NPK complex fertilizer '{fert}' is recommended to maintain balanced soil nutrition based on current values: N={n:.0f}, P={p:.0f}, K={k:.0f} for cultivating {crop}."

# Instantiate global inference engine
inference_engine = InferenceEngine()
