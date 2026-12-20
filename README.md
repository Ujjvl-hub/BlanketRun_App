# BlanketRun ❄️

### Turning piles of donated winter clothing into deliveries that reach the people who need them.

**Live demo:** https://blanketrun-app.amplify.app/

BlanketRun is a social-impact platform for AWS Winter Hacks. It helps a volunteer group turn donated blankets and jackets into useful deliveries. It shows what each collection point holds, what shelters have asked for, and which pickups have been claimed, with AI helping to read requests and suggest matches.

> **The hard part we focused on:** keeping stock accurate when two donors try to claim the same bundle, or when a shelter's needs change mid-route.

---

## 🌍 The Problem

In winter, many people lack warm clothing. Donors often don't know which shelters need what, and shelters can't see what is available nearby. Coordinating pickups by phone and spreadsheet leads to double-booked stock, unclaimed donations and unmet needs.

## 💡 Our Solution

One platform with two roles, a shared view of stock and demand, and a pickup workflow that keeps the numbers honest.

| Role | What they can do |
|---|---|
| **Donor** | Manage stock at their own collection point, browse shelter needs, claim open pickups and deliver them |
| **Shelter / NGO** | Describe needs in plain language, review AI-parsed items, get match suggestions, create pickup requests and confirm receipt |

### The workflow

1. A **shelter** types what it needs, for example "We urgently need 30 blankets and 10 jackets". The AI parser turns this into structured items (category, quantity, urgency). The shelter reviews and saves them.
2. The shelter asks for **match suggestions**. The platform recommends collection points that can cover the unmet need, with a score and a plain-language reason. The shelter creates a pickup from a suggestion.
3. A **donor** claims the open pickup. The claimed units are reserved, so nobody else can take them.
4. After delivery, the **shelter confirms receipt**. The pickup becomes Delivered, the collection point's stock goes down and the shelter's fulfilled count goes up.

---

## ⚙️ The Hard Part: Accurate Stock Under Concurrent Claims

Two donors can open the same open pickup at the same time. Only one should win, and the stock must stay correct either way.

- Every pickup and every stock row carries a **`version`**.
- A claim sends the version the donor saw. If the pickup has changed in the meantime, the API rejects it with **HTTP 409** and the UI explains what happened and refreshes the list.
- Claiming **reserves** stock (`reserved += quantity`) and is only allowed while `quantity - reserved` can cover it.
- Completing a pickup updates the pickup, the stock and the shelter's fulfilled count together.
- A donor can't set a stock total below what is already reserved by claimed pickups.

<!-- VERIFY BEFORE SUBMITTING: confirm the POST /claims Lambda uses a DynamoDB TransactWriteItems (or equivalent conditional writes) covering BOTH the pickup version check and the stock reservation. If it does not, rewrite this section to describe what the backend actually does and move the rest to "Known limitations". -->

In the demo you can see the conflict flow by opening a pickup to claim and clicking **"Demo: let another volunteer claim this first"**, then claiming.

---

## ✨ Key Features

- **Registration and login** with Donor or Shelter role selection, persistent sessions and protected routes
- **Role-based experience:** each role gets its own navigation labels, permissions and views
- **Donor stock management:** add and update stock at your own collection point, with reservation tracking
- **Shelter needs** with urgency levels and fulfilment progress
- **Pickup lifecycle:** open, claimed, delivered, with a confirmation step by the shelter
- **AI desk:** request parser, match suggestions with explanations, and inventory insights (shortages, surplus, stale pickups)
- **Dashboard** with live statistics, inventory distribution and recent activity
- **Resilient UI:** loading, error and empty states everywhere, and near-real-time updates by polling every 15 seconds

## 🤖 How the AI is used

All AI calls go through the backend. **No API keys are ever placed in the browser.**

| Feature | What it does |
|---|---|
| Request parser | Turns a shelter's plain-language message into items, quantities and urgency |
| Match suggestions | Ranks collection points that can cover a shelter's unmet needs |
| Match explanations | Explains in plain language why a pickup makes sense |
| Insights | Highlights shortages, surplus and pickups waiting too long |

**The AI suggests, the person decides.** Nothing is saved or scheduled until a user confirms it. The frontend also validates every AI response before showing it: categories and urgency must be on an allow-list, quantities must be positive whole numbers, and low-confidence results are flagged so a person double-checks them. Free text from users is treated as untrusted input.

<!-- VERIFY: state which model/service the deployed Lambda calls (e.g. Amazon Bedrock) and whether the live demo uses it or the built-in rules-based parser. -->

---

## 🧭 Try It

Open **https://blanketrun-app.amplify.app/** and follow this path. Use two browser profiles, or log out between steps.

1. Register a **Donor**, open **Stock**, and add some blankets.
2. Register a **Shelter**, open **AI desk**, type a request, review the parsed items and save.
3. Click **Find best matches**, then **Create pickup**.
4. Log in as the donor and **claim** the pickup on the **Pickups** page.
5. Log in as the shelter and click **Confirm received** under **My requests**.

### About the hosted demo

<!-- VERIFY WHICH APPLIES AND DELETE THE OTHER.
OPTION A (demo mode, VITE_USE_MOCK=true): keep the paragraph below.
OPTION B (real backend connected): replace it with "The hosted app talks to our AWS backend (API Gateway, Lambda, DynamoDB) with [Cognito/JWT] authentication." -->

The hosted version runs in **demo mode**: accounts, stock and pickups live in the visitor's own browser, data resets when the page is refreshed, and the AI uses a built-in rules-based parser. This lets anyone try the full workflow without a backend. The AWS backend is built to the same API contract (see below). Demo-mode login is for demonstration only and is not real security.

---

## 📸 Project Preview

### Dashboard Overview
<img width="1907" height="940" alt="BlanketRun dashboard overview" src="https://github.com/user-attachments/assets/5c98bb4f-b8d7-43db-b789-3aeda8f74a3d" />

### Dashboard Insights and Alerts
<img width="1911" height="957" alt="BlanketRun dashboard insights" src="https://github.com/user-attachments/assets/3d0e6a2b-6737-4531-9d12-416db5d91d2e" />

### Stock Management
<img width="1911" height="966" alt="BlanketRun stock management" src="https://github.com/user-attachments/assets/1f4f5f98-9167-418e-bed0-f47c30c40190" />

### AI Desk
<img width="1911" height="966" alt="BlanketRun AI desk" src="https://github.com/user-attachments/assets/6abac3e8-f0c6-4e81-805a-ddd30b65e87c" />

---

## 🛠️ Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS 4 |
| Routing and UI | React Router 7, Lucide React, Recharts |
| API integration | Fetch API with a small service layer (auth token injection, 401/403 handling, timeouts) |
| Backend | Node.js on AWS Lambda |
| API layer | Amazon API Gateway |
| Database | Amazon DynamoDB |
| Infrastructure | AWS SAM |
| Frontend hosting | AWS Amplify |
| Version control | Git and GitHub |

## 🏗️ Architecture

```text
Browser (React + Vite, hosted on AWS Amplify)
   |   Authorization: Bearer <token>
   v
Amazon API Gateway  ---- authorizer verifies the token
   |
   v
AWS Lambda (Node.js)  ----> AI service (called server-side only)
   |
   v
Amazon DynamoDB  (users, points, stock, shelters, pickups)
```

### Frontend design decisions

- **One service layer.** Components call `api.js` and never `fetch` directly. A single switch (`VITE_USE_MOCK`) chooses the in-browser demo backend or the real API, so no page changes when the backend changes.
- **Auth is isolated.** `authService.js` is the only file that knows how login works. `AuthContext` holds the session, and `ProtectedRoute` guards pages by login state and, optionally, by role.
- **Identity comes from the server.** The backend is expected to take the user from the verified token and ignore IDs sent in the request body.

### API contract

| Method and path | Role | Purpose |
|---|---|---|
| `GET /stock` | any | List stock |
| `PUT /stock/mine/{category}` | Donor | Set the total for one category at the caller's own point |
| `GET /shelters` | any | List shelters and needs |
| `PUT /shelters/{id}/needs` | Shelter | Replace the caller's own needs |
| `GET /pickups` | any | List pickups, scoped by role |
| `POST /pickups` | Shelter | Create a pickup for the caller's own shelter |
| `POST /claims` | Donor | Claim an open pickup, 409 on a stale version |
| `PUT /pickups/{id}/complete` | Shelter | Confirm receipt |
| `POST /ai/parse-request` | Shelter | Parse a plain-language request |
| `POST /ai/match` | any | Suggest collection points |
| `POST /ai/explain-match` | any | Explain a match |
| `GET /ai/insights` | any | Shortages, surplus and pending requests |

<!-- VERIFY: compare this table with backend/template.yaml. Remove or correct any route the backend does not implement yet. -->

---

## 📁 Repository Structure

```text
BlanketRun_App/
├── frontend/       # React application
├── backend/        # AWS SAM template and Lambda functions
├── genAi/          # AI components
├── deployment/     # Deployment documentation
├── docs/           # Project documentation and screenshots
└── .gitignore
```

<!-- VERIFY: if genAi/ is empty or unused, say so honestly or remove the line. -->

## 🚀 Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- AWS CLI and AWS SAM CLI (only for backend deployment)

### Run the frontend locally

```bash
cd frontend
npm install
cp .env.example .env     # on Windows: copy .env.example .env
npm run dev
```

Open `http://localhost:5173`.

### Environment variables

```dotenv
VITE_USE_MOCK=true
VITE_API_BASE_URL=https://YOUR-API-ID.execute-api.YOUR-REGION.amazonaws.com/prod
VITE_APP_NAME=Blanket Run
VITE_POLL_INTERVAL_MS=15000
VITE_AI_TIMEOUT_MS=30000
```

| Variable | Purpose |
|---|---|
| `VITE_USE_MOCK` | `true` runs the in-browser demo backend, `false` calls the real API |
| `VITE_API_BASE_URL` | API Gateway invoke URL, no trailing slash |
| `VITE_POLL_INTERVAL_MS` | How often lists refresh |
| `VITE_AI_TIMEOUT_MS` | Timeout for AI calls |

Vite reads these at build time, so restart the dev server (or redeploy) after changing them. Never commit your `.env` file.

### Deploy the backend

```bash
cd backend
npm install
sam validate
sam build
sam deploy --guided
```

### Deploy the frontend (AWS Amplify)

Connect the GitHub repository in Amplify, set the app root to `frontend`, and add the environment variables above. Add a rewrite rule (source `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>`, target `/index.html`, type `200`) so page refreshes work with React Router. Add the Amplify URL to the API's allowed CORS origins.

---

## 🔒 Security Notes

- No secrets or API keys in frontend code.
- The frontend hides actions a role shouldn't use, but **the backend is the real enforcement point**: it must check the role from the token on every request and return 403 for the wrong role.
- Demo-mode accounts are stored in the browser with salted hashes for demonstration only. Production should use a real identity provider such as Amazon Cognito.
- Session tokens kept in `localStorage` can be read by any cross-site scripting flaw, so token storage should be reviewed when real auth is connected.

## 🚧 Known Limitations and Next Steps

- Any donor can currently claim from any collection point. Limiting claims to a point's owner is next.
- If a shelter lowers its needs after a pickup is claimed, that pickup is not flagged or cancelled yet.
- There is no location or distance logic, so "nearby" matching is not implemented. A simple area field and filter would be the first step.
- Saving needs replaces the whole list instead of merging.
- Updates use polling every 15 seconds rather than websockets.
- No automated test suite yet. Testing so far was manual, end to end, for both roles.

---

## 👥 Team

<!-- Replace the roles below with names and specifics. Reviewers like concrete ownership. -->

- **[Ujjwal], Frontend and Data:** React application, authentication and role-based UI, API service layer, stock, pickup and AI desk interfaces, Amplify deployment.
- **[Priyanshi], Backend and AI:** Lambda functions, API Gateway, DynamoDB design, AI integration, SAM deployment.

## 🎯 Project Information

- **Event:** AWS Winter Hacks
- **Category:** Social Impact / Community Support
- **Live demo:** https://blanketrun-app.amplify.app/
- **Repository:** [BlanketRun_App](https://github.com/Ujjvl-hub/BlanketRun_App)

---

*Built to make winter donations more accessible, organized and impactful.*
