# Smart Soil AI - Production AgriTech SaaS Platform

**Smart Soil AI** is a production-ready, type-safe agricultural advisory dashboard and telemetry system. Built on **Sentry's design system**, the platform utilizes Random Forest machine learning models to recommend suitable crops and prescribe fertilizer treatments while managing real-time IoT gateway node telemetry over WebSockets.

---

## Folder Structure

```
.
├── backend/                  # FastAPI Python backend
│   ├── app/
│   │   ├── api/              # API routes (auth, devices, telemetry, alerts)
│   │   ├── core/             # DB configuration, JWT security, middleware
│   │   ├── models/           # SQLAlchemy DB Models
│   │   ├── schemas/          # Pydantic validation schemas
│   │   ├── repositories/     # Database CRUD Repositories
│   │   ├── services/         # ML models inference, Agronomic rules
│   │   └── websocket/        # Real-time WebSocket handlers
│   ├── tests/                # Unit testing suite
│   ├── Dockerfile
│   ├── requirements.txt
│   └── main.py               # Uvicorn startup entrypoint
├── frontend/                 # React + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/       # BackgroundParticles, custom SVG stickers, divider
│   │   ├── pages/            # Dashboard, Recommendations, Devices, Login
│   │   ├── context/          # Auth context, WebSocket context
│   │   └── index.css         # Tailwind v4 class-based dark mode theme
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
├── firmware/                 # ESP32 Telemetry Firmware C++ Code
│   └── esp32_telemetry/
├── init.sql                  # PostgreSQL DB Schema setup (for Docker)
├── smartsoil.db              # SQLite Database (for zero-config local running)
├── INSTRUCTIONS.md           # Visual features & UI toggle instructions
├── SETUP_AND_RUN.md          # Zero-setup quick start guide for beginners
├── design.md                 # Sentry Design system specifications
├── docker-compose.yml        # Docker orchestration stack
└── README.md                 # Project guide (this file)
```

---

## Core Features & Tech Stack

1. **Sentry Developer-Tools Aesthetic:** Moody dark violet midnight canvas (`#1f1633`), night cards (`#150f23`), custom display typography, and popping **Electric Lime** (`#c2ef4e`) keyword accent chips.
2. **Ambient Particle Canvas:** Drifting soft ambient blurred spots (violet, pink, lime) and twinkling star pinpricks in the background, designed with color-balance scaling to render beautifully on both light and dark themes.
3. **Mascot Stickers:** Custom vector SVG stickers (`SoilMonsterSticker`, `SproutAstronautSticker`, `HydrationConeSticker`) and squiggle dividers integrated at container boundaries for an illustrative visual touch.
4. **Machine Learning Inference:**
   * **Crop recommendations:** Predicts matching crops with confidence scores using `crop_model.pkl`.
   * **Fertilizer plans:** Suggests exact treatment prescriptions and methods using `soil_model.pkl` with custom crop category mapping.
5. **Rules & Alarms Engine:** Calculates Soil Health Scores (0-100), checks thresholds to generate database alarms, and computes exact watering schedules.
6. **Authentication & WebSockets:** Bcrypt JWT authorization with Farmer/Agronomist roles and real-time WebSocket broadcasting for live dashboard charts.

---

## Running the Application Locally (Zero-Config)

You do not need to install Postgres or configure Docker. The platform runs locally using a portable SQLite database:

### 1. Prerequisites
Ensure you have **Python 3.10+** and **Node.js 18+** installed.

### 2. Set Up the Backend (Port 8000)
Navigate to the root directory, install dependencies, and start the Uvicorn server:
```powershell
pip install -r backend/requirements.txt

# Run server with path variables
$env:PYTHONPATH="."
$env:PYTHONIOENCODING="utf-8"
python backend/main.py
```
* The server will run at `http://127.0.0.1:8000`.
* The SQLite database generates and seeds automatically.

### 3. Set Up the Frontend (Port 3000)
Navigate to the `frontend/` directory, install packages, and start Vite:
```powershell
cd frontend
npm install
npm run dev
```
* Open your browser to `http://localhost:3000/`.
* Log in using default credentials:
  * **Email:** `farmer@smartsoil.ai`
  * **Password:** `password123`

---

## Running via Docker Compose
For containerized deployments using PostgreSQL:
1. Copy `.env.example` to `.env`.
2. Start the stack:
   ```bash
   docker compose up --build
   ```
3. Open `http://localhost` (port 80) in your browser.

---

## Documentation Guides

For more information, refer to:
*   [SETUP_AND_RUN.md](file:///SETUP_AND_RUN.md) - A step-by-step setup guide for beginners.
*   [INSTRUCTIONS.md](file:///INSTRUCTIONS.md) - Detailed guide on how to test the dashboard, toggles, crop simulations, and gateway key registrations.
