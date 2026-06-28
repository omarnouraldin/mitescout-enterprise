# MiteScout Enterprise

AI-powered spider mite detection and management platform for commercial greenhouses.

## Structure

```
/api      — Node.js/Express backend
/web      — React manager dashboard
/mobile   — React Native (Expo) scout app
/ml       — TFLite model + training scripts
```

## Quick Start

### Prerequisites
- Node.js 18+
- npm 9+
- Expo Go app on your phone

### 1. Install dependencies
```bash
cd api && npm install
cd ../web && npm install
cd ../mobile && npm install
```

### 2. Configure environment
```bash
cp api/.env.example api/.env
cp web/.env.example web/.env
```

### 3. Start the backend
```bash
cd api && npm run dev
```

### 4. Start the web dashboard
```bash
cd web && npm run dev
```
Visit http://localhost:5173

### 5. Start the mobile app
```bash
cd mobile && npx expo start
```
Scan the QR code with Expo Go on your phone.

## Demo Login
- **Manager:** manager@demo.com / demo1234
- **Scout:** scout@demo.com / demo1234

## Architecture
- **Mobile:** React Native + Expo (offline-first, TFLite on-device)
- **Web:** React + TypeScript + Leaflet heatmap
- **API:** Node.js + Express + JWT auth + WebSockets
- **DB:** PostgreSQL (SQLite for local dev)
