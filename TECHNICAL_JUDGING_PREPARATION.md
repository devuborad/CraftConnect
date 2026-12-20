# 🏆 CraftConnect AI — Master Technical Architecture & Judging Defense Guide

> **Official Technical Documentation & Judging Round Q&A Masterfile**  
> **Project Name:** CraftConnect AI (Empowering Rural Indian Artisans via Multimodal AI & Fair-Trade Marketplace)  
> **Target Audience:** Hackathon Judges, Technical Architects, Viva Examiners & Senior Engineers

---

## 📑 Table of Contents
1. [Executive Summary & Problem Statement](#1-executive-summary--problem-statement)
2. [End-to-End System Architecture](#2-end-to-end-system-architecture)
3. [Frontend Architecture & Technology Stack](#3-frontend-architecture--technology-stack)
4. [Backend Architecture & Technology Stack](#4-backend-architecture--technology-stack)
5. [Multimodal AI Pipeline & Prompt Engineering](#5-multimodal-ai-pipeline--prompt-engineering)
6. [Complete REST API Reference Matrix (All Endpoints, Payloads & Responses)](#6-complete-rest-api-reference-matrix)
7. [Database Schema & Entity-Relationship Design](#7-database-schema--entity-relationship-design)
8. [Real-Time Bi-Directional Negotiation & Inventory Sync Engine](#8-real-time-bi-directional-negotiation--inventory-sync-engine)
9. [Top 35+ Technical Judging Questions & Model Answers](#9-top-35-technical-judging-questions--model-answers)
10. [Step-by-Step Live Judging Demo Script](#10-step-by-step-live-judging-demo-script)

---

## 1. Executive Summary & Problem Statement

### 🎯 The Core Problem
- **The Middleman Trap:** Rural Indian artisans (weavers, potters, painters) receive only **15–25%** of the retail value of their authentic crafts due to exploitative intermediaries.
- **Digital & Language Barriers:** Most master artisans speak regional languages (Gujarati, Hindi, Tamil) and lack the digital literacy to write English product catalogues, SEO tags, or professional product descriptions.
- **Poor E-Commerce Photography:** Product photos taken with basic smartphones in dimly lit village workshops fail to attract premium urban or international buyers.
- **Opaque Pricing & Under-Valuation:** Artisans undervalue their intricate manual labour, often pricing crafts below living wage costs.

### 💡 The CraftConnect Solution
**CraftConnect AI** is a full-stack, AI-powered artisan enablement platform and direct B2B/B2C marketplace that bridges rural craftsmanship and urban demand:
1. **AI Multimodal Product Studio:** An artisan simply snaps a photo and speaks their craft story in **Gujarati or Hindi**. Google Gemini AI analyzes the photo and voice to generate a professional multilingual catalogue (English, Hindi, Gujarati).
2. **AI Image Enhancement Studio:** Client-side & AI-driven lighting balance, contrast correction, and studio-grade background cleanup.
3. **Gemini Fair-Trade Pricing Engine:** Calculates living wage benchmarks, raw material margins, B2B wholesale discount brackets, and minimum floor prices.
4. **Bi-Directional Sourcing & Negotiation Engine:** Enables retail boutique buyers and artisans to propose, counter-offer, accept, or decline bulk custom orders in real time.
5. **Live Inventory Valuation & Analytics:** Dynamic stock deduction on purchase, real-time inventory valuation updates, and one-click PDF audit generation.

---

## 2. End-to-End System Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend Client (React 18 + Vite + TypeScript)"]
        UI["Tailwind CSS UI / Responsive iOS Glassmorphism"]
        Speech["Web Speech API (Gujarati / Hindi / English)"]
        Canvas["Canvas Studio Image Engine"]
        Context["AppContext (Global State & Role Management)"]
        Events["Custom Window Event Bus & Storage Sync"]
    end

    subgraph Server ["Backend API (Node.js + Express + TypeScript)"]
        Router["Express REST API Router (/api/*)"]
        AuthMiddleware["JWT & RBAC Middleware (Artisan / Buyer / Admin)"]
        Controllers["Controllers (Product, Order, Inquiry, AI, Pricing)"]
        Services["Services & Business Logic Layer"]
        DBPool["MySQL Connection Pool (mysql2/promise)"]
    end

    subgraph AI ["Multimodal AI Layer (Google Gemini)"]
        GeminiFlash["Gemini 2.5 Flash (Voice Story to Multilingual Catalogue)"]
        GeminiImage["Gemini 2.5 Flash-Image (Studio Lighting & Feature Extraction)"]
        PricingEngine["Fair-Trade Cost & Margin Estimator"]
    end

    subgraph Database ["Persistence Layer (MySQL Database)"]
        MySQL[("craftconnect (12 Relational Tables, Foreign Keys & Cascades)")]
    end

    UI --> Context
    Speech --> Canvas
    Canvas --> UI
    Context <--> Events
    UI <==>|"REST API / JSON / JWT"| Router
    Router --> AuthMiddleware --> Controllers --> Services
    Services <--> DBPool <--> MySQL
    Services <-->|"Multimodal Prompts & JSON Schemas"| AI
```

---

## 3. Frontend Architecture & Technology Stack

| Layer / Concern | Technology / Library | Purpose & Implementation Details |
| :--- | :--- | :--- |
| **Core Framework** | `React 18.3+` | Single Page Application (SPA) with functional components, custom hooks, and concurrent rendering. |
| **Language** | `TypeScript 5.5+` | Strict static typing across all components, API models, props, and custom events (`noEmit` verification). |
| **Build Tool & Bundler**| `Vite 5.4+` | Lightning-fast HMR (Hot Module Replacement) and optimized tree-shaken production bundles. |
| **Styling & Design System**| `Tailwind CSS 3.4` + Vanilla CSS | Curated earthy artisan palette (Terracotta `#C85A32`, Deep Wood `#4A2E1B`, Warm Amber, Emerald Green), glassmorphism, iOS spring micro-animations. |
| **Icons** | `Lucide React` | Lightweight, scalable vector iconography across all dashboards. |
| **Routing** | `React Router DOM v6` | Client-side routing with protected routes, dynamic parameter matching (`/product/:id`), and state persistence. |
| **Speech-to-Text** | `Web Speech API (webkitSpeechRecognition)` | Native in-browser continuous speech recognition supporting `gu-IN` (Gujarati), `hi-IN` (Hindi), and `en-IN` (English). |
| **State Management** | React `Context API` + `useReducer` + Custom Hooks | Centralized `AppContext` managing `currentUser`, `role` (ARTISAN, BUYER, ADMIN, GUEST), `cartItems`, `savedProducts`, `notifications`, and toast dispatches. |
| **Cross-Tab & Component Sync**| Custom Window Event Bus (`craft_inquiries_updated`, `craft_products_updated`, `storage`) | Instant reactive re-rendering of product valuation tables, order badges, and counters across tabs without polling. |
| **PDF Reporting** | `jsPDF` + `jspdf-autotable` | Client-side dynamic generation of certified artisan catalogue audit reports with valuation statistics. |
| **Modal Management** | React Portals (`createPortal` to `#modal-root`) + `useBodyScrollLock` | Zero layout shift, full accessibility backdrop click dismissal, and background scroll locking. |

---

## 4. Backend Architecture & Technology Stack

| Layer / Concern | Technology | Implementation Details |
| :--- | :--- | :--- |
| **Runtime & Framework** | `Node.js 20+` / `Express.js 4.19+` | Lightweight, scalable asynchronous event loop handling RESTful HTTP requests. |
| **Language** | `TypeScript 5.x` | Strongly typed controllers, middleware, and request/response payloads. |
| **Database** | `MySQL 8.0+` | Normalized relational database with foreign key cascades, unique constraints, and indexes. |
| **DB Driver & Pooling** | `mysql2/promise` | Connection pooling (max 10 connections, auto-reconnect, keepalive, parameterized SQL queries preventing SQL injection). |
| **Authentication & Security** | `JWT (jsonwebtoken)` + `bcryptjs` | Stateless token authentication (7-day expiry), password hashing with 10 salt rounds, CORS configuration. |
| **AI Integration** | `@google/genai` (Google Gen AI SDK) | Direct integration with `gemini-2.5-flash` for reasoning/translations and `gemini-2.5-flash-image` for visual craft analysis. |
| **Transactions** | MySQL `START TRANSACTION` / `COMMIT` / `ROLLBACK` | Atomic checkout execution ensuring stock deduction and order item creation happen safely without race conditions. |
| **Resilience & Fallbacks** | Hybrid Cloud-Local Dual Architecture | If MySQL or remote APIs are unreachable in disconnected environments, the frontend gracefully falls back to structured local persistence so the demo never crashes. |

---

## 5. Multimodal AI Pipeline & Prompt Engineering

### 🤖 1. Voice-to-Multilingual Catalogue AI Pipeline
1. **Input:** The artisan speaks in Gujarati (e.g., *"આ સાડી અમે ૧૦૦% ઓર્ગેનિક સુતરાઉ દોરા અને કુદરતી ગળી રંગથી વણી છે..."*) or Hindi.
2. **Audio Transcription:** The browser captures real-time speech using the Web Speech API (`gu-IN` or `hi-IN`).
3. **Gemini AI Multimodal Analysis:** The photo (base64) and raw transcript are sent to `gemini-2.5-flash` with a system prompt instructing:
   - Extract primary craft type (e.g., Patola, Handloom, Terracotta, Blue Pottery).
   - Identify raw materials (e.g., Organic Cotton, Indigo Vat Dye, Clay).
   - Determine geographical origin.
   - Generate SEO-optimized titles in English, Hindi, and Gujarati.
   - Craft compelling storytelling descriptions highlighting heritage authenticity.
4. **Output:** Structured JSON schema validated and returned directly to the UI for artisan review.

### 🎨 2. AI Image Enhancement & Studio Staging
- **Dual Pipeline:**
  1. **Client-Side Canvas Filter Engine:** Real-time brightness boost, contrast normalization, saturation enrichment, and warm highlight recovery.
  2. **Gemini Vision Processing:** Gemini analyzes visual features (texture, weave pattern, symmetry, glaze quality) and verifies craft authenticity badge eligibility.

### 💰 3. Fair-Trade Living Wage Pricing Engine
- **Formula:**
  $$\text{Production Cost} = \text{Raw Materials} + \text{Packaging} + \text{Tools \& Freight}$$
  $$\text{Floor Minimum Price} = \text{Production Cost} \times 1.35 \quad (\text{Protects against loss})$$
  $$\text{B2B Wholesale Price} = \text{Production Cost} \times 1.60 \quad (\text{For 10+ bulk unit lots})$$
  $$\text{Suggested Retail (B2C) Price} = \text{Production Cost} \times 2.10 \quad (\text{40–50\% living wage margin})$$
- **Multilingual Reasoning:** Generates plain-language reasoning in English, Hindi, and Gujarati explaining *why* the product is valued at that price based on manual labor intensity.

---

## 6. Complete REST API Reference Matrix

The backend provides **12 modular route controllers** exposing complete REST endpoints:

### 1. Authentication Endpoints (`/api/auth`)
| Method | Endpoint | Auth Required | Request Body | Success Response | Purpose |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | None | `{ name, email, phone, password, role, language, businessName, location }` | `{ success: true, data: { token, user } }` | Creates user + artisan/buyer profile record |
| `POST` | `/api/auth/login` | None | `{ emailOrPhone, password }` | `{ success: true, data: { token, user } }` | Authenticates credentials and issues JWT token |
| `GET` | `/api/auth/me` | Bearer JWT | None | `{ success: true, data: { user } }` | Returns authenticated user session details |

### 2. Products Endpoints (`/api/products`)
| Method | Endpoint | Auth Required | Request Body / Query Params | Success Response | Purpose |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET` | `/api/products` | None | Query: `search, category, craftType, page, limit` | `{ success: true, data: Product[], total: number }` | Search & filter marketplace products |
| `GET` | `/api/products/:id` | None | Path param: `id` | `{ success: true, data: Product }` | Retrieves single product details |
| `GET` | `/api/products/artisan/my-products` | Bearer (Artisan) | None | `{ success: true, data: Product[] }` | Retrieves products owned by logged-in artisan |
| `POST` | `/api/products` | Bearer (Artisan) | `{ name, categoryName, material, craftType, origin, price, stockQuantity, descriptionEn, costs, ... }` | `{ success: true, data: { id, name, ... } }` | Publishes new product from AI Studio |
| `POST` | `/api/products/draft` | Bearer (Artisan) | `{ name, categoryName, price, stockQuantity, ... }` | `{ success: true, data: { id, status: 'draft' } }` | Saves incomplete product draft |
| `PUT` | `/api/products/:id` | Bearer (Artisan) | `{ price, stockQuantity, status, ... }` | `{ success: true, data: Product }` | Updates product details or stock |
| `DELETE`| `/api/products/:id` | Bearer (Artisan) | Path param: `id` | `{ success: true, message: 'Deleted' }` | Unlists/removes product from marketplace |

### 3. Inquiries & Negotiation Endpoints (`/api/inquiries`)
| Method | Endpoint | Auth Required | Request Body | Success Response | Purpose |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET` | `/api/inquiries` | Bearer | None | `{ success: true, data: BulkInquiry[] }` | Fetches user's inquiries (Artisan/Buyer) |
| `POST` | `/api/inquiries` | Bearer (Buyer) | `{ productId, quantity, targetPrice, message, deliveryLocation }` | `{ success: true, data: BulkInquiry }` | Submits wholesale bulk quote request |
| `PATCH`| `/api/inquiries/:id/status` | Bearer | `{ status: 'ACCEPTED' \| 'COUNTERED' \| 'DECLINED' \| 'DISPATCHED', counterPrice, message }` | `{ success: true, data: BulkInquiry }` | Updates multi-turn negotiation counter offer |

### 4. Direct B2C Orders & Checkout (`/api/orders`)
| Method | Endpoint | Auth Required | Request Body | Success Response | Purpose |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET` | `/api/orders` | Bearer | None | `{ success: true, data: Order[] }` | Returns user's order history |
| `GET` | `/api/orders/:id` | Bearer | Path param: `id` | `{ success: true, data: Order }` | Order tracking details & dispatch timeline |
| `POST` | `/api/orders` | Bearer (Buyer) | `{ items: [{ productId, quantity }], shippingAddress, paymentMethod }` | `{ success: true, data: { orderId, totalAmount, status } }` | **Atomic transaction**: validates stock, creates order & decrements units |

### 5. AI Studio & Fair-Trade Pricing Endpoints (`/api/ai` & `/api/pricing`)
| Method | Endpoint | Auth Required | Request Body | Success Response | Purpose |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `POST` | `/api/ai/catalog` | None / Bearer | `{ rawStoryText, language, imageBase64, category }` | `{ success: true, data: CatalogueResult }` | Gemini multimodal translation & catalog generator |
| `POST` | `/api/ai/image-enhance`| None / Bearer | `{ imageBase64, preset }` | `{ success: true, data: { enhancedImageUrl, features } }` | Visual craft enhancement & background cleanup |
| `POST` | `/api/pricing/recommend`| None / Bearer | `{ craftType, material, productionCost, productSize, quantity }` | `{ success: true, data: PricingResult }` | Generates retail, B2B wholesale, floor prices & reasoning |

### 6. Admin, Artisans & Platform Analytics (`/api/admin`, `/api/artisans`, `/api/categories`, `/api/health`)
| Method | Endpoint | Auth Required | Request Body | Success Response | Purpose |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard`| Bearer (Admin)| None | `{ success: true, data: { totalUsers, totalProducts, totalSales, aiMetrics } }` | Global platform analytics & charts |
| `GET` | `/api/artisans` | None | None | `{ success: true, data: Artisan[] }` | Public directory of verified master artisans |
| `GET` | `/api/artisans/:id` | None | Path param: `id` | `{ success: true, data: Artisan }` | Artisan profile, heritage bio & reviews |
| `GET` | `/api/categories` | None | None | `{ success: true, data: Category[] }` | List of active craft categories |
| `GET` | `/api/health` | None | None | `{ status: 'UP', timestamp, database: 'CONNECTED' }` | Liveness and health check endpoint |

---

## 7. Database Schema & Entity-Relationship Design

```mermaid
erDiagram
    USERS ||--o| ARTISANS : "has profile"
    USERS ||--o| BUYERS : "has profile"
    CATEGORIES ||--o{ PRODUCTS : "contains"
    ARTISANS ||--o{ PRODUCTS : "crafts & publishes"
    PRODUCTS ||--o| PRODUCT_COSTS : "has breakdown"
    PRODUCTS ||--o| PRICING_ANALYSIS : "has fair-trade estimate"
    BUYERS ||--o{ INQUIRIES : "initiates"
    ARTISANS ||--o{ INQUIRIES : "negotiates & fulfills"
    PRODUCTS ||--o{ INQUIRIES : "targeted in"
    BUYERS ||--o{ ORDERS : "places"
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    PRODUCTS ||--o{ ORDER_ITEMS : "ordered"
    BUYERS ||--o| CARTS : "owns"
    CARTS ||--o{ CART_ITEMS : "holds"
    PRODUCTS ||--o{ CART_ITEMS : "added"
```

### Table Definitions & Key Schema Attributes

1. **`users`**: Central authentication table (`id`, `name`, `email`, `phone`, `password_hash`, `role` [artisan/buyer/admin], `language`, `status`).
2. **`artisans`**: Artisan profile (`id`, `user_id` [FK to users], `business_name`, `location`, `state`, `craft_type`, `experience_years`, `bio`, `profile_image`, `is_verified`).
3. **`buyers`**: Buyer profile (`id`, `user_id` [FK to users], `company_name`, `location`, `buyer_type` [individual/business]).
4. **`categories`**: Craft categorization (`id`, `name`, `slug`, `description`, `image`, `status`).
5. **`products`**: Craft catalogue (`id`, `artisan_id` [FK], `category_id` [FK], `name`, `name_gujarati`, `name_hindi`, `description_en`, `description_hi`, `description_gu`, `material`, `craft_type`, `origin`, `original_image_url`, `enhanced_image_url`, `price`, `stock_quantity`, `status`, `views_count`).
6. **`product_costs`**: Detailed cost accounting (`product_id` [FK], `raw_material_cost`, `labour_cost`, `packaging_cost`, `other_cost`, `total_cost`).
7. **`pricing_analysis`**: AI pricing history (`product_id` [FK], `market_min`, `market_max`, `recommended_price`, `confidence`, `reasoning`).
8. **`inquiries`**: B2B bulk wholesale & negotiation quotes (`id`, `type`, `buyer_id` [FK], `artisan_id` [FK], `product_id` [FK], `quantity`, `target_price`, `total_amount`, `counter_price`, `status` [NEW, ACCEPTED, COUNTERED, DECLINED, DISPATCHED, COMPLETED]).
9. **`orders`**: B2C checkout orders (`id`, `buyer_id` [FK], `total_amount`, `status`, `shipping_name`, `shipping_address`, `shipping_city`, `shipping_pincode`).
10. **`order_items`**: Order line items (`id`, `order_id` [FK], `product_id` [FK], `artisan_id` [FK], `quantity`, `unit_price`, `subtotal`).
11. **`carts`** & **`cart_items`**: Persistent multi-item buyer shopping basket (`cart_id`, `product_id`, `quantity`, `unit_price`).
12. **`ai_activity`**: Audit trail of AI usage (`user_id`, `feature`, `status`, `processing_time_ms`).

---

## 8. Real-Time Bi-Directional Negotiation & Inventory Sync Engine

### 🔄 Multi-Turn Negotiation Cycle
```
Buyer: Submits Wholesale Quote (e.g., 25 units @ ₹2,100 / unit)
   │
   ▼
Artisan Orders/Inquiries Portal: Displays "New Wholesale Inquiry" with Action Needed Badge
   │
   ▼
Artisan: Clicks "Counter Again" → Sends ₹2,350 / unit
   │
   ▼
Buyer Dashboard: Instantly updates badge to "💬 Artisan Counter Offer: ₹2,350 / unit"
   │
   ├─► Option A: Buyer clicks "Accept Counter Offer" → Order status changes to "ACCEPTED"
   ├─► Option B: Buyer clicks "Propose Revised Price" → Sends ₹2,250 / unit (Counter continues)
   └─► Option C: Artisan / Buyer clicks "Decline / Cancel" → Prominent Cancellation Banner rendered + Notification
```

### 📦 Dynamic Inventory Deduction & Valuation Math
When a buyer completes **Instant Buy Now** or **Cart Checkout**:
1. `productService.decrementStock(productId, quantity)` executes.
2. `Available Stock` updates from $S_{\text{old}}$ to $S_{\text{new}} = \max(0, S_{\text{old}} - Q)$.
3. **Total Inventory Value** automatically recalculates:
   $$\text{Total Inventory Value} = S_{\text{new}} \times \text{Unit Price}$$
4. Custom events `craft_products_updated` and `storage` are dispatched to immediately update all open Artisan Dashboard cards, Catalogue Analytics tables, and Marketplace cards without a manual reload.
5. If an artisan cancels a direct order, `productService.restoreStock(productId, quantity)` refunds the reserved stock back to the artisan.

---

## 9. Top 35+ Technical Judging Questions & Model Answers

### 🌐 Category A: Architecture & System Design

#### Q1: What is the core architecture of CraftConnect AI?
> **Answer:** CraftConnect follows a modern client-server Single Page Application (SPA) architecture. The frontend is built in React 18 with TypeScript and Vite, utilizing a centralized Context API state management system with a reactive cross-tab event bus. The backend is a Node.js + Express + TypeScript REST API communicating with a normalized MySQL database via connection pooling (`mysql2/promise`). The AI pipeline leverages Google Gemini 2.5 Flash for multimodal voice-to-catalogue generation, fair-trade pricing, and image feature extraction.

#### Q2: Why did you choose React + TypeScript + Vite over Next.js for this project?
> **Answer:** Vite with React provides instant HMR and optimized builds without the server-side rendering (SSR) overhead, which is ideal for high-interactivity client dashboards (like the AI Image Canvas Studio and Web Speech API). TypeScript guarantees strict type safety across our complex domain models (`Product`, `BulkInquiry`, `PricingResult`), eliminating runtime `undefined` errors during real-time order negotiation.

#### Q3: How does the system handle high concurrency during wholesale flash inquiries?
> **Answer:** 
> 1. **Database Pooling:** MySQL connection pooling manages a maximum of 10 concurrent connections with automatic queueing and keepalive.
> 2. **Database Transactions:** Order creation and inventory deduction run within `START TRANSACTION` / `COMMIT` blocks with row-level locks, preventing overselling or race conditions.
> 3. **Stateless JWTs:** Eliminates session database bottlenecks on the API layer.

#### Q4: How is data synchronized in real time between the Buyer Dashboard and the Artisan Dashboard?
> **Answer:** We implemented a dual synchronization strategy:
> 1. **Backend REST APIs:** State changes are persisted to the database.
> 2. **Client-Side Event Bus:** The frontend dispatches custom window events (`craft_inquiries_updated`, `craft_products_updated`, `storage`) alongside standard `window.addEventListener('focus')` listeners. When an artisan counters or cancels an order, the buyer's open tab immediately re-renders the new status badge without polling or reloading.

---

### 🤖 Category B: Artificial Intelligence & Gemini Integration

#### Q5: Which AI models are you using and why?
> **Answer:** We use the official Google Gen AI SDK (`@google/genai`) targeting **Gemini 2.5 Flash** (`gemini-2.5-flash`) for natural language understanding, multilingual translations, and fair pricing logic, and **Gemini 2.5 Flash-Image** for visual craft feature analysis. Flash offers sub-second response times and high cost-efficiency, making it ideal for real-time mobile studio interactions.

#### Q6: How does the Voice-to-Catalogue feature work for regional Indian languages?
> **Answer:** 
> 1. The browser's native `webkitSpeechRecognition` captures the artisan's spoken dialect in Gujarati (`gu-IN`) or Hindi (`hi-IN`).
> 2. The raw transcript is passed alongside the product image to Gemini with structured prompt instructions.
> 3. Gemini identifies domain-specific handicraft jargon (e.g., *Bandhani*, *Patola*, *Ajrakh*, *Ikkat*, *Chanderi*), extracts materials and heritage context, and outputs a structured JSON object containing three localized descriptions and SEO tags.

#### Q7: How does your Fair-Trade Pricing Engine protect artisans from exploitation?
> **Answer:** Artisans often only factor in raw material costs and neglect their hours of manual labour. Our algorithm requires their direct production cost and craft complexity. Gemini benchmarks regional Indian artisan standards to calculate a **Floor Price** (loss prevention), **B2B Bulk Price** (sustainable wholesale margins for 10+ unit lots), and **Suggested B2C Price** (incorporating a 40–50% living wage margin), delivering transparent explanations in Gujarati, Hindi, and English.

#### Q8: How do you handle AI hallucination or API quota failures?
> **Answer:** 
> 1. **Structured JSON Output:** Prompts enforce strict JSON schemas.
> 2. **Resilient Mathematical Fallback Engine:** If Gemini encounters network dropouts or quota limits, a built-in mathematical Fair-Trade Estimator calculates cost-backed living wage pricing automatically, ensuring zero UI disruption during live presentations.

---

### 💻 Category C: Frontend & State Management

#### Q9: How is authentication and Role-Based Access Control (RBAC) handled in the frontend?
> **Answer:** `AppContext` stores `currentUser` and `role` (`ARTISAN`, `BUYER`, `ADMIN`, `GUEST`). Routes and buttons check authorization dynamically. For example, if a guest clicks "Buy Now", the UI displays a role-switch modal allowing seamless switching to "Buyer Mode" without losing their selected cart state.

#### Q10: How do you prevent UI lagging and memory leaks?
> **Answer:** 
> 1. Replaced continuous polling timers with reactive event listeners (`craft_inquiries_updated`, `storage`).
> 2. Memoized complex financial aggregations (`totalInventoryValue`, `avgProductPrice`) using `useMemo`.
> 3. Used cleanup functions in `useEffect` to remove event listeners on unmount.
> 4. Implemented body scroll locking on modal portals to prevent background layout shifting.

#### Q11: How does the PDF Export functionality work?
> **Answer:** Built using `jsPDF` and `jspdf-autotable`. When an artisan clicks "Download Catalogue PDF" in the Catalogue Studio, the client extracts current inventory analytics, formats an official audit header with timestamp and artisan name, generates a tabular listing of all products with stock and unit valuation, and triggers an instant browser download.

---

### 🗄️ Category D: Backend & Database

#### Q12: Explain the database relationship between Products, Costs, Inquiries, and Orders.
> **Answer:** 
> - `users` has a 1-to-1 relationship with `artisans` and `buyers`.
> - `artisans` has a 1-to-many relationship with `products`.
> - `products` has a 1-to-1 relationship with `product_costs` (cascade delete) and a 1-to-many relationship with `inquiries` and `order_items`.
> - `orders` has a 1-to-many relationship with `order_items`.
> - `buyers` has a 1-to-many relationship with `orders` and `inquiries`.

#### Q13: How do you secure database queries against SQL Injection?
> **Answer:** Every query in our backend services utilizes parameterized prepared statements via `mysql2/promise` (e.g., `pool.query('SELECT * FROM products WHERE id = ?', [id])`). Input values are never concatenated into raw SQL strings.

#### Q14: What happens to inventory when an order is cancelled by an artisan?
> **Answer:** When an artisan clicks "Cancel Order" on `ArtisanOrdersPage.tsx`, the server sets inquiry status to `DECLINED`, sets `cancelledBy = 'ARTISAN'`, records the cancellation reason, notifies the buyer in real time, and executes `productService.restoreStock(productId, quantity)` to restore the reserved units back into the artisan's available inventory.

---

### 🛡️ Category E: Security, Performance & Scalability

#### Q15: How are passwords stored and authenticated?
> **Answer:** Passwords are never stored in plaintext. They are hashed using `bcryptjs` with 10 salt rounds during registration. During login, `bcrypt.compare()` verifies the candidate password against the database hash.

#### Q16: How do you secure JWT tokens?
> **Answer:** Tokens are signed using a server-side `JWT_SECRET` with an expiration timestamp (`7d`). The `requireAuth` middleware verifies token signatures, decodes user payloads, and attaches `req.user` to the request pipeline.

#### Q17: How would you scale CraftConnect to 100,000+ active artisans?
> **Answer:** 
> 1. **Read-Replicas & Caching:** Introduce Redis caching for read-heavy public marketplace listings (`/api/products`) and artisan profiles.
> 2. **CDN S3 Storage:** Offload high-resolution product photography to AWS S3 / Cloudflare R2 with CloudFront CDN distribution.
> 3. **Message Queue (RabbitMQ / BullMQ):** Decouple heavy Gemini AI batch processing and automated PDF exports into asynchronous background worker queues.

---

## 10. Step-by-Step Live Judging Demo Script

| Step | Screen / Feature | Key Talking Points for Judges | Expected Outcome |
| :---: | :--- | :--- | :--- |
| **1** | **Homepage & Live Marketplace** (`/marketplace`) | *"CraftConnect directly connects rural artisans with retail buyers without middlemen."* | Showcase search, filter by craft (Patola, Blue Pottery, Madhubani), and instant currency formatting in ₹ INR. |
| **2** | **AI Product Assist Studio** (`/artisan/products/new`) | *"Artisans don't need to type English descriptions. They snap a photo and speak in Gujarati or Hindi."* | **Step 1:** Upload/take photo.<br>**Step 2:** Voice story recorder (`gu-IN`/`hi-IN`).<br>**Step 3:** Gemini AI generates English, Hindi, and Gujarati catalogues.<br>**Step 4:** Gemini Fair-Trade Pricing recommends cost-backed living wages.<br>**Step 5:** Final preview & publish live. |
| **3** | **Artisan Catalogue Studio** (`/artisan/catalogue-analytics`) | *"Real-time inventory audit and valuation tracking."* | Table displays Available Stock (e.g., 5 units), Unit Price, and Total Inventory Value (₹3,000). Download Catalogue PDF audit report. |
| **4** | **Instant Buy Now & Stock Deduction** | *"Watch how purchasing instantly reduces artisan stock in real time."* | Open product card → Click **Buy Now** → Enter test address → Complete checkout → Return to Artisan Dashboard → Stock decrements by purchased quantity and Total Valuation recalculates. |
| **5** | **Bi-Directional Negotiation** | *"Boutique buyers can negotiate custom lot sizes directly with rural artisans."* | Buyer submits bulk inquiry (25 units @ ₹2,100) → Artisan opens `/artisan/inquiries` and sends counter (₹2,350) → Buyer Dashboard instantly updates badge to "💬 Artisan Counter Offer: ₹2,350". |
| **6** | **Artisan Order Cancellation & Stock Refund** | *"Artisan can cancel direct orders, notifying buyer with a full refund badge and restoring stock."* | Artisan clicks "Cancel Order" on Direct Orders page → Buyer Dashboard immediately shows `❌ Order Cancelled by Artisan` notice → Product stock restored. |

---

> 💡 **Tip for Demo Day:** Keep the backend (`npm run dev` in `backend/`) and frontend (`npm run dev` in `frontend/`) running in terminal tabs. If the judges ask to inspect code, open [products.ts](file:///c:/Users/Devu/OneDrive/Desktop/craft/frontend/src/services/products.ts), [inquiries.ts](file:///c:/Users/Devu/OneDrive/Desktop/craft/frontend/src/services/inquiries.ts), or [schema.sql](file:///c:/Users/Devu/OneDrive/Desktop/craft/backend/database/schema.sql).

**Best of luck in your judging round! 🚀**
