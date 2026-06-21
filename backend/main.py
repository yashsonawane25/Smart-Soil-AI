from fastapi import FastAPI, Depends, WebSocket, WebSocketDisconnect, Request, Response, status
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from backend.app.core.config import settings
from backend.app.api import auth, devices, telemetry, alerts, recommendations
from backend.app.websocket.websocket_manager import ws_manager
from backend.app.services.inference import inference_engine
import time

# Rate limiting setup
limiter = Limiter(key_func=get_remote_address, default_limits=[f"{settings.API_RATE_LIMIT}/minute"])

app = FastAPI(
    title="Smart Soil AI - Backend Engine",
    description="Production-grade AgriTech SaaS platform API powering AI Crop & Fertilizer recommendations",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# SlowAPI configuration
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, lock down to domains
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security headers middleware
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    start_time = time.time()
    response: Response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Response-Time"] = f"{process_time:.4f}s"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Content-Security-Policy"] = "default-src 'self'; frame-ancestors 'none';"
    return response

# Event Handlers
@app.on_event("startup")
async def startup_event():
    # Warmup models
    assert inference_engine.crop_model is not None, "Crop model failed to load!"
    assert inference_engine.soil_model is not None, "Soil model failed to load!"
    
    # Auto-create tables (SQLite/PostgreSQL)
    from backend.app.core.database import async_engine, Base
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        
    # Seed default user accounts and devices
    from backend.app.core.database import AsyncSessionLocal
    from backend.app.models.models import User, Device
    from backend.app.core.security import hash_password
    from sqlalchemy import select
    import uuid

    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User).limit(1))
        if not result.scalars().first():
            print("🌱 Seeding default user accounts and device...")
            hashed_pw = hash_password("password123")
            
            admin = User(
                id=uuid.UUID('a0000000-0000-0000-0000-000000000001'),
                email="admin@smartsoil.ai",
                hashed_password=hashed_pw,
                role="admin",
                name="System Administrator"
            )
            farmer = User(
                id=uuid.UUID('b0000000-0000-0000-0000-000000000002'),
                email="farmer@smartsoil.ai",
                hashed_password=hashed_pw,
                role="farmer",
                name="John Farmer"
            )
            agronomist = User(
                id=uuid.UUID('c0000000-0000-0000-0000-000000000003'),
                email="agronomist@smartsoil.ai",
                hashed_password=hashed_pw,
                role="agronomist",
                name="Dr. Soil Agronomist"
            )
            session.add_all([admin, farmer, agronomist])
            await session.commit()
            
            device = Device(
                id=uuid.UUID('d0000000-0000-0000-0000-000000000001'),
                name="Greenhouse Gateway Alpha",
                token="dev-token-secret-xyz-123",
                farmer_id=farmer.id,
                status="online"
            )
            session.add(device)
            await session.commit()
            print("✅ Seeding complete!")
            
    print("🚀 Smart Soil AI Backend successfully initialized and models loaded!")

# Routers integration
app.include_router(auth.router, prefix="/api")
app.include_router(devices.router, prefix="/api")
app.include_router(telemetry.router, prefix="/api")
app.include_router(alerts.router, prefix="/api")
app.include_router(recommendations.router, prefix="/api")

# System Health Check
@app.get("/api/health", status_code=status.HTTP_200_OK)
async def health_check():
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "crop_model_loaded": inference_engine.crop_model is not None,
        "soil_model_loaded": inference_engine.soil_model is not None
    }

# WebSocket Endpoint
@app.websocket("/api/ws/telemetry")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            # We listen for messages, but primarily broadcast out
            data = await websocket.receive_text()
            # Simple Echo ping/pong for keepalive checks
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception as e:
        print(f"⚠️ WebSocket connection error: {e}")
        ws_manager.disconnect(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
