# CraftConnect AI

An AI-powered marketplace and digital studio connecting rural Indian artisans directly with retail consumers (B2C) and wholesale/boutique buyers (B2B).

---

## Key Features

- **AI Image Studio (`ai-service/`)**: FastAPI + `BiRefNet` segmentation service that removes cluttered backgrounds from product photos and enhances brightness, contrast, color, and sharpness (`POST /api/image/process`), with automatic GPU/CPU fallback and an interactive before/after comparison slider in the UI.
- **Multilingual Photo + Voice Cataloguing**: Artisans upload a product photo and speak or type their story in **Gujarati (`gu`)**, **Hindi (`hi`)**, or **English (`en`)**. Google Gemini multimodal AI analyzes both the image and spoken context to generate structured titles, categories, materials, craft techniques, and localized descriptions (`POST /api/ai/catalog`).
- **Fair-Trade AI Pricing Assistant**: Calculates suggested Retail (B2C), B2B Wholesale, Minimum Floor price, and 4 bulk quantity discount tiers backed by **Product Cost**, **Transport Cost**, **Packaging Cost**, and **Quantity** (`POST /api/ai/pricing`).
- **CraftMate AI Assistant**: Multilingual conversational helper for artisan onboarding, pricing, and photography guidance (`POST /api/ai/chat`).
- **Role-Based Dashboards & Marketplace**:
  - **Artisan**: 6-step Add Product AI Wizard, Drafts, Analytics, Orders, and Bulk Inquiry negotiation.
  - **Buyer**: Marketplace search & filters, Product Details, Cart & Checkout, Saved Crafts, and Bulk Order Inquiries.
  - **Admin**: Platform overview, user/product moderation, and AI activity metrics.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** (`frontend/`) | React 19, TypeScript, Vite, Tailwind CSS, React Router, Lucide Icons |
| **Backend** (`backend/`) | Node.js, Express 5, TypeScript (`tsx`), MySQL (`mysql2`), JWT, Bcrypt, Multer, `@google/genai` |
| **AI Service** (`ai-service/`) | Python 3.11, FastAPI, Uvicorn, PyTorch, Torchvision, Transformers (`BiRefNet`), Pillow, OpenCV |
| **Database** | MySQL (`craftconnect`) |

---

## Project Structure

```text
craft/
├── frontend/                   # React + Vite + Tailwind frontend (port 5173)
│   ├── src/
│   │   ├── components/         # AI studio, voice recorder, pricing, marketplace & common UI
│   │   ├── context/            # AppContext (auth role, language, cart, notifications)
│   │   ├── pages/              # Landing, Marketplace, Add Product Wizard, Dashboards
│   │   └── services/           # API client, AI, auth, products, inquiries
│   └── package.json
├── backend/                    # Express + TypeScript API server (port 5000)
│   ├── database/               # schema.sql & seed.sql
│   ├── src/
│   │   ├── config/             # env.ts (live .env reload) & MySQL pool (db.ts)
│   │   ├── controllers/        # Auth, products, AI, pricing, cart, orders, inquiries, admin
│   │   ├── middleware/         # JWT auth, role guard, error handler
│   │   ├── routes/             # /api/* Express routers
│   │   ├── services/           # ai.service.ts, image.service.ts, pricing.service.ts
│   │   └── utils/              # keyRotator.ts, uuid.ts
│   ├── API_DOCUMENTATION.md
│   └── package.json
└── ai-service/                 # Python FastAPI BiRefNet background removal & enhancement (port 8000)
    ├── models/BiRefNet/        # Local BiRefNet model config & weights
    ├── main.py                 # FastAPI server (/health, /api/image/process)
    ├── remove_background.py    # Standalone background removal script
    └── enhance_image.py        # Standalone image enhancement script
```

---

## Setup & Running Locally

### 1. Database Setup (MySQL)

Create and seed the `craftconnect` MySQL database using the scripts in `backend/database/`:

```sql
SOURCE backend/database/schema.sql;
SOURCE backend/database/seed.sql;
```

### 2. Backend (`http://localhost:5000`)

Create `backend/.env` (see `backend/.env.example`):

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=craftconnect
JWT_SECRET=your_jwt_secret
FRONTEND_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_KEYS=optional_comma_separated_backup_keys
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_IMAGE_MODEL=gemini-2.5-flash-image
AI_SERVICE_URL=http://127.0.0.1:8000
```

Install dependencies and start the server:

```bash
cd backend
npm install
npm run dev
```

Health check: `http://localhost:5000/api/health`

### 3. AI Image Service (`http://127.0.0.1:8000`)

Ensure Python 3.11+ has `torch`, `torchvision`, `transformers`, `fastapi`, `uvicorn`, `pillow`, `python-multipart`, `timm`, `kornia`, and `einops` installed, then start FastAPI:

```bash
cd ai-service
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Health check: `http://127.0.0.1:8000/health`

### 4. Frontend (`http://localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

---

## API Overview

See [backend/API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md) for endpoint details. Primary route groups:

- `/api/health` — Backend & MySQL status
- `/api/auth/*` — Register, login, profile
- `/api/products/*` — Marketplace listings, drafts, publishing, analytics
- `/api/ai/*` — Image enhancement (`/image-enhance`), catalogue generation (`/catalog`), descriptions (`/descriptions`), fair-trade pricing (`/pricing`), CraftMate chat (`/chat`)
- `/api/inquiries/*`, `/api/cart/*`, `/api/orders/*`, `/api/admin/*`, `/api/buyers/*`, `/api/artisans/*`
