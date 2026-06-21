# Smart Soil AI - Production AgriTech SaaS Platform

Smart Soil AI is a production-ready, type-safe agricultural dashboard and advisory system. It utilizes Random Forest machine learning models to recommend suitable crops and prescribe fertilizer treatments while managing real-time IoT gateway node telemetry and alert levels.

---

## Folder Structure

```
.
├── backend/                  # FastAPI Python backend
│   ├── app/
│   │   ├── api/              # API controllers (auth, devices, telemetry, alerts)
│   │   ├── core/             # Configuration, Database connection, Security
│   │   ├── models/           # SQLAlchemy DB Models
│   │   ├── schemas/          # Pydantic Schemas
│   │   ├── repositories/     # Repository layer
│   │   ├── services/         # Business Logic, Inference wrappers, Rules
│   │   └── websocket/        # Real-time WebSocket connection manager
│   ├── tests/                # Unit and API integration tests
│   ├── Dockerfile            # Container build specification
│   ├── requirements.txt      # Python dependencies
│   └── main.py               # Server entrypoint
├── frontend/                 # React + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/       # UI Widgets, Gauges, Skeletons
│   │   ├── pages/            # Dashboard, Alerts, Recommendations, login, devices
│   │   ├── context/          # Auth context, WebSocket context
│   │   ├── hooks/            # Axios API wrappers
│   │   └── lib/              # Styling utils
│   ├── tailwind.config.js    # Tailwind configuration
│   ├── postcss.config.js     # PostCSS configuration
│   ├── nginx.conf            # Single-Page App static server config
│   ├── Dockerfile            # Multi-stage production container build
│   └── package.json          # Node dependencies
├── firmware/                 # ESP32 C++ Arduino Firmware Code
│   └── esp32_telemetry/
│       └── esp32_telemetry.ino
├── init.sql                  # PostgreSQL DB Schema setup and defaults seeding
├── docker-compose.yml        # Docker orchestration stack
├── .env.example              # Config template
└── README.md                 # Project guide (this file)
```

---

## Core Technologies
1. **Backend**: FastAPI, SQLAlchemy (PostgreSQL driver with asyncpg), PyJWT, Bcrypt, SlowAPI, Joblib, Scikit-Learn.
2. **Frontend**: React (Vite), Tailwind CSS, Recharts, Framer Motion, Axios, Lucide Icons.
3. **Database**: PostgreSQL (UUID identifier standard, soft-deletes, triggers).
4. **DevOps**: Docker Compose, multi-stage Node builds, Nginx routing reverse-proxy.

---

## Quick Start (Docker Compose)

The easiest way to run the entire system is through Docker Compose:

1. Copy `.env.example` to `.env` and configure appropriate secrets.
2. Run the compose build command:
   ```bash
   docker compose up --build
   ```
3. Open `http://localhost` (port 80) in your browser to view the frontend dashboard.
4. Open `http://localhost:8000/api/docs` to view the Swagger API documentation.

---

## Local Development Setup

To run services locally for hot-reload development:

### 1. Database
Launch PostgreSQL on port `5432` and execute `init.sql` to construct tables and seed default users.

### 2. Backend
1. Navigate to backend: `cd backend`
2. Create and activate a python virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the API server:
   ```bash
   python main.py
   ```
   The API will listen at `http://127.0.0.1:8000`.

### 3. Frontend
1. Navigate to frontend: `cd frontend`
2. Install npm modules:
   ```bash
   npm install
   ```
3. Run Vite server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` (proxies `/api` calls automatically to port 8000).

---

## API Documentation

### 1. Authentication (`/api/auth`)
*   `POST /auth/register`: Create a new User account.
*   `POST /auth/login`: Authenticate and receive JWT tokens.
*   `POST /auth/refresh`: Refresh access tokens.
*   `GET /auth/me`: Fetch authenticated user profile details.

### 2. IoT Telemetry (`/api/telemetry`)
*   `POST /telemetry/`: Post sensor data from gateway nodes (requires Header `Authorization: Bearer <deviceToken>`).

### 3. Gateway Nodes (`/api/devices`)
*   `GET /devices/`: List gateways.
*   `POST /devices/`: Register a new device and receive an API secret token.
*   `DELETE /devices/{id}`: Soft delete device.

### 4. Alert Notifications (`/api/alerts`)
*   `GET /alerts/`: View list of alerts (filters by status, severity, device_id).
*   `POST /alerts/{id}/resolve`: Resolve an active alert.

### 5. Recommendations (`/api/recommendations`)
*   `POST /recommendations/calculate`: Rundynamic recommendations (what-if scenarios).
*   `GET /recommendations/recent`: List historical database logs.

---

## ESP32 Telemetry Gateway Guide

### 1. Hardware Connections
- **Soil Moisture Sensor**: Signal -> `GPIO 34` (analog input).
- **pH Sensor**: Signal -> `GPIO 35` (analog input).
- **DHT22 (Temp/Humidity)**: Signal -> `GPIO 32` (or mapped simulation).

### 2. Compilation and Flashing
1. Install Arduino IDE.
2. In Board Manager, install `esp32` by Espressif Systems.
3. Install dependencies: `ArduinoJson` (by Benoit Blanchon).
4. Open `firmware/esp32_telemetry/esp32_telemetry.ino`.
5. Edit `ssid` and `password` variables to match your local WiFi network.
6. Compile and upload to your ESP32 board.
7. Monitor readings through the Serial Plotter on `115200` baud.
