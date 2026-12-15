# SFit – AI Virtual Try-On for Clothes

**Live Demo:** [https://virtual-try-on-liard.vercel.app](https://virtual-try-on-liard.vercel.app)

**SFit – AI Virtual Try-On for Clothes** is an AI-powered 3D virtual clothing try-on platform that enables online shoppers to virtually "wear" apparel directly on their own posture photos before buying. It features exact centimeter (CM) body measurements, 4-angle posture try-on results, and an **AI-Powered Shopping Assistant Chatbot**.

---

## 🌟 Key Features

1. **AI 3D Body Fitting & Zero-Overlay Replacement**:
   - Automatically erases old clothing in user photos using neural inpainting.
   - Fits new garments onto body curves, shoulders (`46 cm`), and chest (`108 cm`).
   - Clips user head/neck inside the shirt collar for natural wearing.

2. **🤖 SFit AI Shopping Assistant Chatbot**:
   - **Floating Chat Widget**: Visible across every page with subtle glowing pulse animation.
   - **Product Discovery**: Queries like *"Show Levi's under ₹2500"* return interactive product cards directly in chat with **"Try It On"** CTAs.
   - **CM Size Help**: Calculates exact size (e.g. 108 cm ➔ Size L) and auto-fills user measurements.
   - **Live Bag & GST Support**: Calculates cart totals & 18% GST in real time.
   - **FAQs & Human Agent Fallback**: Shipping, 7-day returns, UPI/Card payments, and mock agent handoff.

3. **Exact Centimeter (CM) Size Calculator**:
   - Real-time chest cm matching (Size S, M, L, XL, XXL).
   - Verifies Size L (e.g., 108 cm chest = 96% Match).

4. **Multi-Angle Try-On Viewer (4 Angles)**:
   - Front View, Back View, Left Side, Right Side with 3D perspective rotation.

5. **Indian Rupee (₹) Checkout & GST Invoice**:
   - Itemized 18% GST (9% CGST + 9% SGST).
   - Indian UPI (GPay, PhonePe, Paytm) and Credit/Debit card payment flows.

---

## 📁 Repository & File Structure

```text
virtual tryon/
├── backend/
│   ├── data/
│   │   └── products.json          # Myntra Men's Shirts & Women's Tops catalog
│   ├── routes/
│   │   ├── checkout.js            # POST /api/checkout (GST calculation & receipts)
│   │   ├── products.js            # GET /api/products
│   │   ├── tryOn.js               # POST /api/try-on (Multi-part image fitting API)
│   │   └── chatbot.js             # POST /api/chatbot (AI Assistant intent engine)
│   └── server.js                  # Express backend entry point (Port 5000)
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── index.js           # REST API client
    │   │   └── chatbot.js         # Chatbot REST API client
    │   ├── components/
    │   │   ├── AngleViewer.jsx    # 3D Pose Mesh & Wearing Viewport
    │   │   ├── ChatbotWidget.jsx  # Floating chat button & slide-up panel
    │   │   ├── ChatMessage.jsx    # Message bubble with embedded cards & suggestion chips
    │   │   ├── CmMeasurementForm.jsx # Centimeter measurement input form
    │   │   ├── Navbar.jsx         # SFit Header navigation & logo
    │   │   └── ProductCard.jsx    # Catalog product card with ₹ prices & discounts
    │   ├── context/
    │   │   ├── ChatContext.jsx    # Chatbot session message history & open state
    │   │   └── TryOnContext.jsx   # Global application state (cart, images, measurements)
    │   ├── pages/
    │   │   ├── BodyCapture.jsx    # 4-angle posture capture page
    │   │   ├── Catalog.jsx        # Floating hero banner & garment catalog
    │   │   ├── Checkout.jsx       # INR Payment & GST receipt page
    │   │   ├── FitResult.jsx      # 3D fitting results & CM size metrics
    │   │   └── FittingProcess.jsx # Processing pipeline animation
    │   └── App.jsx                # Main React router entry point
    └── package.json
```

---

## 🚀 How to Run in VS Code

### 1. Start the Backend Server (Terminal 1)
```powershell
cd backend
npm install
npm start
```
*Backend runs on `http://localhost:5000`*

### 2. Start the Frontend App (Terminal 2)
```powershell
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173/`*

---

## ☁️ Production Deployment (Vercel + Render + Neon)

1. **Database — Neon (PostgreSQL):**
   - Create a Neon PostgreSQL database and copy the pooled connection string (`postgresql://user:password@ep-xxx.aws.neon.tech/neondb?sslmode=require`).
   - `backend-spring` includes PostgreSQL JDBC support and automatically converts `postgresql://` / `postgres://` `DATABASE_URL` values into `jdbc:postgresql://...` (`application-neon.properties`).

2. **Backend — Render (`backend-spring/` + `render.yaml`):**
   - Deploy via Blueprint (`render.yaml`) or create a Render **Web Service** (`Docker` runtime, Dockerfile `backend-spring/Dockerfile`, context `backend-spring`, Health Check Path `/api/health`).
   - Set environment variables on Render:
     - `SPRING_PROFILES_ACTIVE=neon`
     - `DATABASE_URL=<your-neon-postgresql-connection-string>`
     - `HF_TOKEN=<your-hugging-face-token>`
     - `TRYON_PROVIDER=huggingface`
     - `TRYON_MOCK_ENABLED=false`
     - `JWT_SECRET=<random-32+-char-secret>`
     - `CORS_ALLOWED_ORIGINS=https://virtual-try-on-liard.vercel.app,https://*.vercel.app,http://localhost:5173`

3. **Frontend — Vercel (`frontend/`):**
   - Root Directory: `frontend` (Build Command `npm run build`, Output Directory `dist`).
   - Set environment variable in Vercel: `VITE_API_BASE_URL=https://<your-render-service>.onrender.com` and redeploy.

---

## ✅ Coverage Across All 8 Quality & Architecture Areas

1. **Backend (Spring Boot / Java 17)**: `cd backend-spring && .\mvnw.cmd test` (97 tests covering controllers, services, garment extraction, DB repositories, security, and rate limiting).
2. **Frontend (React + Vite + Vitest)**: `cd frontend && npm test` (component, interaction, XSS-safety, and `axe-core` tests).
3. **Browser E2E & Live Accessibility (Playwright + Axe)**: `cd e2e && npm test` (runs end-to-end journey against the packaged Spring Boot JAR + Vite preview with live WCAG checks and navigation timing assertions).
4. **Database (H2 / MySQL + Spring Data JPA)**: Indexes, non-null & unique constraints, cascade persistence, JPQL search queries, and `@DataJpaTest` verification in `RepositoryDatabaseTest.java`.
5. **Build & Deployment**: Multi-stage Dockerfiles (`backend-spring/Dockerfile`, `frontend/Dockerfile` + `nginx.conf`), `docker-compose.yml` (MySQL + Spring Boot + Nginx), and `.github/workflows/ci.yml`.
6. **Accessibility (WCAG 2.2 AA)**: Skip-to-content link, `:focus-visible` outlines, reduced-motion CSS, `htmlFor` form labels, accessible modals (`role="dialog"`), `eslint-plugin-jsx-a11y` (`npm run lint`), and `@axe-core/playwright`.
7. **Security**: Spring Security stateless HMAC-SHA256 JWT auth, OTP attempt lockout + `SecureRandom`, IP rate limiting, catalog price verification, order ownership/role checks (`SecurityIntegrationTest.java`), security headers, and SSRF protection (`UrlSafety.java`).
8. **Performance**: `@Cacheable(sync = true)` + Hibernate `@BatchSize`, HTTP gzip compression, Vite route-level code splitting (`React.lazy`), lazy images, non-blocking fonts, concurrent HTTP load benchmark (`node performance/load-test.mjs --spawn`), and `performance/k6-load.js`.

