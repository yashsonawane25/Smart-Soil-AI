# Build stage for python environment
FROM python:3.11-slim

# Set environment paths
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
WORKDIR /app

# Install build dependencies for PostgreSQL and compilers
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy ML model pickle files and encoders from workspace root
COPY crop_model.pkl /crop_model.pkl
COPY le_crop.pkl /le_crop.pkl
COPY soil_model.pkl /soil_model.pkl
COPY le_soil.pkl /le_soil.pkl
COPY le_fert.pkl /le_fert.pkl

# Copy application code
COPY . /app/backend

# Expose port
EXPOSE 8000

# Execute server
CMD ["uvicorn", "backend.main:app", "--host", "0.0.0.0", "--port", "8000"]
