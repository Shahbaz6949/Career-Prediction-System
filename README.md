# 🧠 CareerPath AI — Career Prediction System

## ⚡ Quick Start (Fix Applied — Registration Now Works)

### Step 1: Backend Setup

```bash
cd backend
npm install
```

**The `.env` file is already included.** If you need to change anything, edit `backend/.env`:
```
PORT=5000
JWT_SECRET=careerpath_ai_super_secret_fyp_2024_change_this_in_production
JWT_EXPIRES_IN=7d
GROQ_API_KEY=gsk_your_groq_api_key_here      ← Put your Groq API key here
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:
```bash
npm run dev
```
You should see: `🧠 CareerPath AI Backend Running on port 5000`

---

### Step 2: Frontend Setup

Open a **second terminal**:
```bash
cd frontend
npm install
npm run dev
```

Open browser: **http://localhost:5173**

---

## ✅ Fixes Applied

### Fix 1 — Registration Wasn't Working
**Root Cause:** `backend/.env` file was missing → `JWT_SECRET` was `undefined` → token generation crashed → 500 error on every registration attempt.

**Fixed:** `.env` file is now included. Also added a fallback secret in code so even if `.env` is missing, registration will not crash.

### Fix 2 — "Re-Signup" (Register Again with Same Email)
**New Feature:** Two ways to re-signup:

1. **"Reset & Re-signup" button** — appears automatically on the Register page when you try to register with an email that already exists. Enter your current password to confirm, pick a new name/password, and all your old data is wiped for a fresh start.

2. **`POST /api/auth/re-register`** endpoint — programmatic reset for developers/testing.

### Fix 3 — Better Error Messages
- **Email already registered** → shows inline warning with "Login Instead" + "Reset & Re-signup" buttons
- **Backend not running** → shows "Cannot connect to server. Make sure backend is running on port 5000."
- **Email format validation** added on both frontend and backend

---

## 🔄 How to Re-Signup (Start Fresh)

If you already registered and want to sign up again with the same email:

1. Go to `/register`
2. Enter your existing email
3. Click **Create Free Account**
4. When the "email already registered" warning appears, click **"Reset & Re-signup"**
5. Enter your current password (to verify it's you), new name, and new password
6. Click **Reset & Re-signup** → all old data deleted, new account created ✓

---

## 🗂 Project Structure

```
career-prediction-system/
├── backend/
│   ├── .env                    ← ✅ NEW (was missing, caused registration bug)
│   ├── server.js
│   ├── database/db.js          (SQLite — auto-creates career_prediction.db)
│   ├── routes/
│   │   ├── auth.js             ← ✅ FIXED (JWT fallback, re-register endpoint)
│   │   ├── prediction.js
│   │   └── profile.js
│   ├── middleware/authMiddleware.js  ← ✅ FIXED (JWT fallback)
│   └── utils/aiService.js
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Register.jsx    ← ✅ FIXED (email-exists UI, re-register modal)
    │   │   └── ...
    │   ├── context/AuthContext.jsx
    │   └── utils/api.js
    └── vite.config.js          (proxies /api → localhost:5000)
```

---

## 🔑 API Endpoints (Auth)

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | New account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user (auth required) |
| PUT | `/api/auth/update-profile` | Update name/bio/color (auth required) |
| DELETE | `/api/auth/account` | Delete own account (auth required, pass `password` in body) |
| POST | `/api/auth/re-register` | Reset & re-register with same email |

---

## 🛠 Groq API Key (for AI predictions)

1. Go to [console.groq.com](https://console.groq.com)
2. Create a free account → API Keys → Create Key
3. Paste it in `backend/.env` as `GROQ_API_KEY=gsk_...`
4. Restart the backend
