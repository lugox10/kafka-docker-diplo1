# Automatización E2E con Kafka y Playwright

## Descripción
Proyecto para el diplomado de QA – Automatización Front-End.  
Valida el flujo asíncrono de registro de usuario en Lite Bank, utilizando Kafka y Docker.

## Requisitos previos
- Docker Desktop
- Node.js 18+
- Git

## Instalación y ejecución local

### 1. Levantar el entorno con Docker
```bash
cd tests
docker-compose up -d

# Backend
cd ../backend
npm install
npm run start-server

# Worker (otra terminal)
cd backend
npm run start-worker

# Frontend (otra terminal)
cd ../frontend
npm install
npm run dev

cd ../tests
npm install
npx playwright install
npx playwright test registro-async.spec.ts --repeat-each=3 --workers=1