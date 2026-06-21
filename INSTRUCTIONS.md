# Smart Soil AI - Platform User Guide

Welcome to the **Smart Soil AI Platform**! This document provides clear instructions on how to run, log into, and operate the platform's features, including telemetry simulations, AI recommendations, and gateway registration.

---

## 1. Startup Instructions

To run the application locally on your computer, open two separate terminal windows in the workspace root directory:

### Terminal 1: Launch FastAPI Backend Server
Run the following commands to initialize the backend and load the ML models:
```powershell
# Set path and encoding environment variables
$env:PYTHONPATH="."
$env:PYTHONIOENCODING="utf-8"

# Start the server
python backend/main.py
```
*   **Access URL:** `http://localhost:8000/` (docs at `http://localhost:8000/docs`)
*   **Database:** Generates the SQLite database `smartsoil.db` on initial startup and seeds the default grower account.

### Terminal 2: Launch React Frontend Client
Navigate to the frontend directory and start the Vite development server:
```powershell
cd frontend
npm run dev
```
*   **Access URL:** `http://localhost:3000/`

---

## 2. Authentication & Credentials

When the website opens, you will see the Sentry-inspired Login screen. Use the default grower credentials to sign in:

*   **Email:** `farmer@smartsoil.ai`
*   **Password:** `password123`

*(Note: You can also use the registration link at the bottom of the card to create a new user profile with different roles like Farmer or Agronomist).*

---

## 3. Core Feature Walkthrough

### 🚨 Dashboard & Real-Time Telemetry
Once logged in, you will land on the **Dashboard Command Center**.
1.  **Background Animation:** Observe the slow-drifting color spots and twinkling stars behind the panels.
2.  **Theme Toggle:** Click the **Sun / Moon** icon in the sidebar nav header. The interface instantly swaps polarities between:
    *   **Dark Mode:** Deep purple-violet canvas with high-contrast text and a white primary action button.
    *   **Light Mode:** Clean white canvas with dark-ink text and a black-violet primary action button.
3.  **Simulate Telemetry Pushes:** Click the **"Simulate Sensor Push"** button at the top-right. This triggers a mock IoT transmission that updates the gauges (moisture, temperature, pH) and scrolls the **Live Telemetry Timeline** Area chart in real-time.
4.  **Active Alarms Center:** If a simulated metric goes out of safe bounds (e.g. moisture drops below 35% or pH goes out of 6.0 - 7.2 range), a warning item is generated instantly in the **Active Alarms** drawer. Click **"Resolve"** to dismiss the alert and clear it from the database.

---

### 🌾 AI Crop & Fertilizer Engine
Navigate to **AI Advisory Engine** in the sidebar.
1.  Adjust the environmental soil sliders or numeric inputs in the left-hand panel:
    *   **N-P-K Levels:** Soil macronutrient concentrations (Nitrogen, Phosphorus, Potassium).
    *   **pH & Moisture:** Soil conditions.
    *   **Temperature, Humidity, & Rainfall:** Atmospheric trends.
    *   **Soil Type & Target Crop:** Agricultural constraints.
2.  Click **"Analyze Crop Profile"**.
3.  The ML models will process the inputs and render a detailed plan:
    *   **Crop recommendation** with matching confidence rating.
    *   **Soil Health Score** (computed out of 100) with diagnostic explanations.
    *   **Fertilizer Treatment Plan** showing exact quantity, application method, and reasoning.
    *   **Irrigation Schedule** detailing urgent water volumes (liters/hectare).
    *   **Remediation Steps** to balance soil nutrients.

---

### 🔌 IoT Gateways Registry
Navigate to **IoT Gateways** in the sidebar.
1.  This lists all registered gateway hardware nodes.
2.  Click **"Add New Node"** to open the registration overlay, type a name (e.g. "Greenhouse Section 4"), and submit.
3.  A secure, randomized API Key is generated. Click the **Eye icon** to reveal it, or the **Copy icon** to save it to your clipboard.
4.  You can use this token to authenticate physical devices (like ESP32/Arduino) sending telemetry packets to the backend `/api/telemetry/` endpoint.
