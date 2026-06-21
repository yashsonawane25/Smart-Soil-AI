-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum types for Roles and Alert Statuses
CREATE TYPE user_role AS ENUM ('admin', 'farmer', 'agronomist');
CREATE TYPE alert_severity AS ENUM ('info', 'warning', 'critical');
CREATE TYPE alert_status AS ENUM ('unread', 'read', 'resolved');

-- Table: Users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'farmer',
    name VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_users_email ON users(email) WHERE deleted_at IS NULL;

-- Table: Devices
CREATE TABLE IF NOT EXISTS devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'offline',
    farmer_id UUID REFERENCES users(id) ON DELETE SET NULL,
    last_seen_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_devices_token ON devices(token) WHERE deleted_at IS NULL;
CREATE INDEX idx_devices_farmer_id ON devices(farmer_id) WHERE deleted_at IS NULL;

-- Table: Sensor Readings (Time-series data)
CREATE TABLE IF NOT EXISTS sensor_readings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    temperature DOUBLE PRECISION NOT NULL,
    humidity DOUBLE PRECISION NOT NULL,
    moisture DOUBLE PRECISION NOT NULL,
    soil_type VARCHAR(100) NOT NULL,
    crop_type VARCHAR(100) NOT NULL,
    n DOUBLE PRECISION NOT NULL,
    p DOUBLE PRECISION NOT NULL,
    k DOUBLE PRECISION NOT NULL,
    ph DOUBLE PRECISION NOT NULL,
    rainfall DOUBLE PRECISION NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sensor_readings_device_id_created ON sensor_readings(device_id, created_at DESC);

-- Table: Alerts
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    severity alert_severity NOT NULL DEFAULT 'warning',
    status alert_status NOT NULL DEFAULT 'unread',
    resolved_at TIMESTAMP WITH TIME ZONE,
    resolved_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_alerts_device_status ON alerts(device_id, status) WHERE deleted_at IS NULL;
CREATE INDEX idx_alerts_created_at ON alerts(created_at DESC) WHERE deleted_at IS NULL;

-- Table: Recommendations
CREATE TABLE IF NOT EXISTS recommendations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
    farmer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    crop_recommended VARCHAR(100) NOT NULL,
    crop_confidence DOUBLE PRECISION NOT NULL,
    fertilizer_recommended VARCHAR(100) NOT NULL,
    soil_score DOUBLE PRECISION NOT NULL,
    soil_health_category VARCHAR(100) NOT NULL,
    water_requirement VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_recommendations_farmer_device ON recommendations(farmer_id, device_id);

-- Trigger to auto-update updated_at fields
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_modtime BEFORE UPDATE ON users FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_devices_modtime BEFORE UPDATE ON devices FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_alerts_modtime BEFORE UPDATE ON alerts FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- Seed an Admin, Farmer, and Agronomist for default development
-- Passwords are hashed versions of 'password123'
-- Hashed using standard bcrypt (rounds=12) -> '$2b$12$Kk0o4G9k78i4929Qk6Gf1OS4Hq8VqGeqc1kX5j585h9kG9G9G9G9G'
-- We will seed them in backend startup or SQL. Let's do it in SQL.
INSERT INTO users (id, email, hashed_password, role, name)
VALUES 
('a0000000-0000-0000-0000-000000000001', 'admin@smartsoil.ai', '$2b$12$Kk0o4G9k78i4929Qk6Gf1OS4Hq8VqGeqc1kX5j585h9kG9G9G9G9G', 'admin', 'System Administrator'),
('b0000000-0000-0000-0000-000000000002', 'farmer@smartsoil.ai', '$2b$12$Kk0o4G9k78i4929Qk6Gf1OS4Hq8VqGeqc1kX5j585h9kG9G9G9G9G', 'farmer', 'John Farmer'),
('c0000000-0000-0000-0000-000000000003', 'agronomist@smartsoil.ai', '$2b$12$Kk0o4G9k78i4929Qk6Gf1OS4Hq8VqGeqc1kX5j585h9kG9G9G9G9G', 'agronomist', 'Dr. Soil Agronomist')
ON CONFLICT (email) DO NOTHING;

-- Seed a test device
INSERT INTO devices (id, name, token, farmer_id, status)
VALUES
('d0000000-0000-0000-0000-000000000001', 'Greenhouse Gateway Alpha', 'dev-token-secret-xyz-123', 'b0000000-0000-0000-0000-000000000002', 'online')
ON CONFLICT (token) DO NOTHING;
