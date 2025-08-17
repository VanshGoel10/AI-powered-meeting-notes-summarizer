# Meeting Notes AI — Summarizer & Sharer

Minimal full‑stack app to upload a transcript, generate an AI summary from a custom prompt, edit it, and share via email.

## Stack
- **Frontend:** React + Vite (basic UI)
- **Backend:** Node.js + Express
- **AI:** OpenAI (`gpt-4o-mini`) or Groq (`llama-3.1-70b-versatile` via OpenAI-compatible endpoint)
- **Email:** Nodemailer (Gmail SMTP)
- **Deploy:** Frontend (Vercel/Netlify), Backend (Render/Railway)

---

## Local Setup

### 1) Backend
```bash
cd backend
cp .env.example .env
# Fill in OPENAI_API_KEY or GROQ_API_KEY, EMAIL_USER, EMAIL_PASS
npm install
npm run dev
# runs on http://localhost:8000
```

### 2) Frontend
```bash
cd ../frontend
cp .env.example .env
# optionally set VITE_API_BASE=http://localhost:8000
npm install
npm run dev
# open http://localhost:5173
```

---

## Deployment (Quick)

### Backend (Render)
1. Push `/backend` folder to GitHub repo.
2. Create a new **Web Service** on Render: `Node 18+` → build `npm install` → start `npm start`.
3. Add environment variables from `.env.example`.
4. Once deployed, note the base URL like `https://yourapp.onrender.com`.

### Frontend (Vercel)
1. Push `/frontend` folder to GitHub.
2. Import the project into Vercel.
3. Add env var `VITE_API_BASE=https://yourapp.onrender.com`.
4. Deploy. Test the live link.

---

## API Endpoints

- `POST /api/upload` — multipart/form-data (`file`), returns `{ transcript }`.
- `POST /api/summarize` — JSON `{ transcript, prompt }`, returns `{ summary }`.
- `POST /api/send-email` — JSON `{ recipients, subject?, summary }`, returns `{ ok: true }`.

---

## Notes
- For Gmail, create an **App Password** and use that as `EMAIL_PASS` (2FA required).
- Switch providers with `MODEL_PROVIDER=openai|groq`.
- Keep UI minimal; focus is functionality.
