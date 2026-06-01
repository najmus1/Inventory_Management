# syntax=docker/dockerfile:1
FROM python:3.12-slim AS base

# System dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Create non-root user
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source
COPY . .

# Switch to non-root user
USER appuser

# Render injects $PORT — shell form CMD expands it at runtime
EXPOSE ${PORT:-8000}

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=5 \
    CMD curl -f http://localhost:${PORT:-8000}/health || exit 1

# Shell form (not exec form) so ${PORT:-8000} is substituted by the shell
CMD uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000} --workers 1
