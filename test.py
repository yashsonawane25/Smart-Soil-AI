import joblib
import pandas as pd

# Load trained model and label encoder
model = joblib.load("crop_model.pkl")
le_crop = joblib.load("le_crop.pkl")

print("🌾 Crop Recommendation System")

# Take user inputs
N = float(input("🟢 Enter Nitrogen (N) value: "))
P = float(input("🟡 Enter Phosphorus (P) value: "))
K = float(input("🔴 Enter Potassium (K) value: "))
temperature = float(input("🌡️ Enter Temperature: "))
humidity = float(input("💧 Enter Humidity: "))
ph = float(input("🧪 Enter Soil pH: "))
rainfall = float(input("🌧️ Enter Rainfall (mm): "))

# Build dataframe for the model
sample = pd.DataFrame([[N, P, K, temperature, humidity, ph, rainfall]],
                      columns=['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'])

# Predict crop
pred_encoded = model.predict(sample)
pred_crop = le_crop.inverse_transform(pred_encoded)[0]

print("\n✅ Recommended Crop:", pred_crop)
