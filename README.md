# AgriPulse AI (`Smart-Soil-AI`) — Agricultural Advisory & IoT Telemetry Prototype

> **Status:** `Application Prototype` — FastAPI backend, scikit-learn ML inference/rules engine, React + Vite dashboard, ESP32 firmware sketch, Docker Compose stack, and backend `pytest` files are implemented; automated CI test execution, real ESP32 hardware telemetry, and agronomic accuracy have **not** been independently verified (inspected commit `b268e01ea4`, `2026-06-21`).

AgriPulse AI (`Smart-Soil-AI`) is a containerized agricultural analytics and IoT telemetry prototype. It combines a FastAPI backend, serialized Random Forest models for crop and fertilizer recommendations, an agronomic rules/alerting engine, WebSocket live updates, an ESP32 telemetry sketch, and a React + Tailwind dashboard.

---

## Problem Statement

Small and mid-scale growers often lack a unified interface that turns raw soil NPK, pH, moisture, and weather inputs into interpretable crop suitability checks, soil health diagnostics, irrigation schedules, and threshold alerts from field sensor gateways. AgriPulse AI explores combining local ML inference, deterministic agronomic rules, and WebSocket gateway telemetry in a single web workspace.

---

## Implemented Features vs. Planned / Unverified

| Area | Implemented in Repository | Unverified / Prototype Constraints |
| :--- | :--- | :--- |
| **FastAPI Backend & WebSockets** | `backend/main.py`, `backend/app/api/{auth,devices,telemetry,recommendations,alerts}.py`, `backend/app/websocket/websocket_manager.py`, `slowapi` rate limiting | Live runtime and WebSocket load behavior not verified in CI |
| **ML Inference & Rules Engine** | `backend/app/services/inference.py` (`crop_model.pkl`, `soil_model.pkl`, label encoders), `backend/app/services/rules.py` (Soil Health Score 0–100, irrigation schedule, anomaly alerts) | Agronomic validity of model outputs not independently validated; `soil_model.pkl` is a 69 MB binary pickle tracked in Git |
| **Frontend Dashboard** | `frontend/src/pages/{Dashboard,Recommendations,Devices,Login}.jsx`, `BackgroundParticles.jsx`, `Stickers.jsx`, dark/light theme toggle | UI behavior and WebSocket charts not verified in automated browser tests |
| **IoT Firmware** | `firmware/esp32_telemetry/esp32_telemetry.ino` | Hardware-in-the-loop testing with physical ESP32 sensors not verified |
| **Database & Compose** | SQLite mode and `docker-compose.yml` + `init.sql` (PostgreSQL 15 mode) | Local environment configuration and Compose network hardening required before shared use |
| **Backend Tests** | `backend/tests/test_inference.py`, `backend/tests/test_rules.py` | No GitHub Actions CI workflow exists; test pass status is not yet verified |

---

## Architecture

The following diagram reflects the code in `backend/`, `frontend/`, `firmware/`, and `docker-compose.yml`. Dashed lines represent external hardware telemetry not verified in this review.

```mermaid
flowchart LR
  ESP["ESP32 Firmware (firmware/esp32_telemetry/)"] -.->|"HTTP Telemetry + Device API Key"| API["FastAPI Backend (backend/main.py)"]
  UI["React + Vite Dashboard (frontend/)"] -->|"REST + JWT"| API
  API -->|"WebSockets"| UI
  API --> ML["ML Inference (crop_model.pkl / soil_model.pkl)"]
  API --> Rules["Agronomic Rules & Alarms (rules.py)"]
  API --> DB["SQLite (smartsoil.db) or PostgreSQL (docker-compose.yml)"]
```

---

## Technology Stack

- **Backend & ML:** Python `3.10+`, FastAPI, Uvicorn, SQLAlchemy `2.0`, Pydantic Settings, `scikit-learn`, `joblib`, `pandas`, `numpy`, `pyjwt`, `bcrypt`, `slowapi`, `aiosqlite`, `asyncpg`
- **Frontend:** React `19`, Vite `8`, Tailwind CSS v4, Recharts `3`, Framer Motion, Axios, Lucide icons
- **Firmware & Infrastructure:** ESP32 Arduino C++ (`firmware/esp32_telemetry/esp32_telemetry.ino`), PostgreSQL 15 (`postgres:15-alpine`), Docker & Docker Compose, Nginx (`frontend/nginx.conf`)

---

## Repository Structure

```text
Smart-Soil-AI/
├── backend/
│   ├── app/
│   │   ├── api/                 # auth, devices, telemetry, recommendations, alerts
│   │   ├── core/                # config.py, database.py, security.py
│   │   ├── models/              # SQLAlchemy ORM models
│   │   ├── repositories/        # DB CRUD layer
│   │   ├── schemas/             # Pydantic validation schemas
│   │   ├── services/            # inference.py, rules.py
│   │   └── websocket/           # WebSocket connection manager
│   ├── tests/
│   │   ├── test_inference.py
│   │   └── test_rules.py
│   ├── Dockerfile
│   ├── main.py
│   └── requirements.txt
├── firmware/esp32_telemetry/
│   └── esp32_telemetry.ino
├── frontend/                    # React + Vite + Tailwind frontend + Nginx Dockerfile
├── .env.example                 # Environment variable template
├── docker-compose.yml           # Postgres 15 + FastAPI + Nginx frontend
├── init.sql                     # PostgreSQL schema
├── crop_model.pkl / soil_model.pkl / le_*.pkl   # Serialized ML models (69 MB soil_model.pkl)
├── SETUP_AND_RUN.md             # Beginner zero-config local setup guide
└── INSTRUCTIONS.md              # Feature walkthrough & UI guide
```

---

## Installation & Configuration

### Option 1: Local Zero-Config Mode (SQLite)

**Prerequisites:** Python `3.10+` and Node.js `18+`.

1. **Start the FastAPI Backend (`http://127.0.0.1:8000`):**
   ```powershell
   git clone https://github.com/yashsonawane25/Smart-Soil-AI.git
   cd Smart-Soil-AI
   pip install -r backend/requirements.txt

   $env:PYTHONPATH="."
   $env:PYTHONIOENCODING="utf-8"
   python backend/main.py
   ```
   *(On Linux/macOS: `PYTHONPATH=. python backend/main.py`.)*

2. **Start the React Frontend (`http://localhost:3000`):**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

3. **Default Demo Login (Local Dev Only):**
   Open `http://localhost:3000/` and sign in with the seeded demo account:
   - **Email:** `farmer@smartsoil.ai`
   - **Password:** `password123`

### Option 2: Docker Compose Mode (PostgreSQL)

1. Copy `.env.example` to `.env` and **replace all default values** (`POSTGRES_PASSWORD`, `JWT_SECRET`) with strong, unique test credentials outside Git.
2. Start the stack locally:
   ```bash
   docker compose up --build
   ```
3. Open `http://localhost` (port `80`).

For additional walkthroughs, see [SETUP_AND_RUN.md](./SETUP_AND_RUN.md) and [INSTRUCTIONS.md](./INSTRUCTIONS.md).

---

## Testing & Validation

Backend test files exist in `backend/tests/test_inference.py` and `backend/tests/test_rules.py`, though execution has not been verified in CI:

```bash
# From repository root with PYTHONPATH=.
PYTHONPATH=. pytest backend/tests -v
```

Frontend lint check:
```bash
cd frontend && npm run lint
```

---

## Screenshots & Demos

The repository contains `frontend/src/assets/hero.png`, but no verified runtime dashboard screenshots are committed. Capture genuine redacted screenshots after running local verification.

---

## Security Considerations

- **Environment & Secret Hygiene:** Never commit `.env` or local SQLite database files to version control; generate strong, unique `JWT_SECRET` and `POSTGRES_PASSWORD` values in untracked environment files before running Docker Compose.
- **Database Network Binding:** Bind PostgreSQL ports to `127.0.0.1` (or keep internal to the Compose network) rather than exposing `5432` on all host interfaces.
- **Pickle Deserialization:** `crop_model.pkl` and `soil_model.pkl` use Python pickle serialization; load only trusted, self-generated model artifacts.
- **Demo Account:** Remove or disable any seeded demo credentials before any shared or non-local deployment.

---

## Troubleshooting

- **`ModuleNotFoundError: No module named 'backend'`:** Run `python backend/main.py` or `pytest` from the repository root with `PYTHONPATH=.` set.
- **Model Pickle Loading Errors:** Ensure `crop_model.pkl`, `soil_model.pkl`, and `le_*.pkl` are in the repository root (or mounted in Docker Compose) and match the installed `scikit-learn` / `numpy` versions.
- **Port Conflicts:** Default ports are `8000` (FastAPI), `3000` (Vite dev), `80` (Docker Nginx frontend), and `5432` (Docker Postgres).

---

## Known Limitations

- Large serialized ML artifacts (`soil_model.pkl`, 69 MB) and build caches are present in the repository.
- Duplicate design documentation exists at both `design.md` and `sentry/DESIGN.md`.
- Agronomic recommendations, IoT sensor ingestion on physical ESP32 hardware, and frontend rendering have not been verified in an automated CI pipeline.
- This prototype must **not** be treated as production-hardened or clinically/agronomically certified advice.

---

## Future Improvements

1. Standardize `.gitignore` for environment/database/cache artifacts and consolidate `design.md` / `sentry/DESIGN.md`.
2. Enforce non-default `JWT_SECRET` / `POSTGRES_PASSWORD` validation and remove public `5432` port exposure in `docker-compose.yml`.
3. Add a GitHub Actions workflow to run `pytest backend/tests` and `frontend` lint/build checks automatically.
4. Move large model artifacts (`soil_model.pkl`, 69 MB) to Git LFS or artifact storage, or export to ONNX to avoid pickle deserialization risks.

---

## Original Contributions & Attribution / License

- **Author:** Yash Sonawane ([yashsonawane25](https://github.com/yashsonawane25))
- **Design System Inspiration:** UI styling references Sentry's visual design language (`design.md`).
- **License:** No root `LICENSE` file is currently committed in the repository. Confirm licensing for code, datasets (`Crop_recommendation.csv`, `data_core.csv`), and model artifacts before redistribution.
