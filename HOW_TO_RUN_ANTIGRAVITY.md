# How to Run psycBridge (For Antigravity)

> **For the non-technical user:** Open this folder (`psycBridge`) in **Antigravity** and say:
> **"Read `HOW_TO_RUN_ANTIGRAVITY.md` and set up and run everything for me."**
> Antigravity will check what is missing, install dependencies, set up the database, and start the website automatically.

---

## Instructions for Antigravity

When asked to set up and run this project, follow these steps in order and only ask the user for information you cannot generate yourself (such as their local PostgreSQL password or Gmail App Password):

### 1. Check Prerequisites
Check if these are installed and running on the machine:
- **Node.js** (`node --version`, v20+ recommended)
- **PostgreSQL** (`psql --version`, v15/16+) — verify the PostgreSQL service is running.
- **Redis** (`redis-cli ping` or port `6379` listening) — required for OTP rate-limiting and BullMQ KYC worker.

If any prerequisite is missing, tell the user clearly what to install (or install it if possible) before continuing.

### 2. Install Dependencies
Run:
- `cd backend && npm install`
- `cd web && npm install`

### 3. Configure Environment (`backend/src/config/.env`)
If `backend/src/config/.env` does not exist:
1. Copy `backend/src/config/.env.example` to `backend/src/config/.env`.
2. Auto-generate random 64-character hex strings for:
   - `JWT_SECRET`
   - `OTP_HMAC_SECRET`
   - `PII_ENCRYPTION_KEY`
3. Set:
   - `PG_DATABASE=psycbridge`
   - `REDIS_URL=redis://localhost:6379`
   - `CORS_ALLOWED_ORIGINS=http://localhost:3001,http://localhost:3000`
   - `API_PUBLIC_URL=http://localhost:3000`
   - `APP_PUBLIC_URL=http://localhost:3001`
   - `OTP_DEV_ECHO=false`
4. Ask the user for:
   - Their **PostgreSQL password** (`PG_PASSWORD`, default user `postgres`).
   - Their **Gmail address & App Password** (`SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`) if they want real OTP & Admin emails sent (otherwise set `OTP_DEV_ECHO=true` for local console testing).

### 4. Initialize PostgreSQL Database & Admin Account
1. Create the `psycbridge` database if it does not exist:
   ```sql
   CREATE DATABASE psycbridge;
   ```
2. Apply the single canonical schema:
   ```bash
   psql -U postgres -d psycbridge -f backend/psycbridge-schema.sql
   ```
3. Seed the default admin account:
   ```bash
   cd backend && npm run create-admin
   ```

### 5. Start All 3 Services
Start these 3 background processes:
1. **Backend API (`http://localhost:3000`):** `cd backend && npm start`
2. **KYC & Email Worker:** `cd backend && npm run worker`
3. **Frontend & Admin UI (`http://localhost:3001`):** `cd web && npx next dev --port 3001`

### 6. Verify & Hand Off to User
- Confirm `http://localhost:3000/health` returns `200 OK` and `http://localhost:3001/admin` returns `200 OK`.
- Share these links with the user:
  - **Professional Registration:** `http://localhost:3001/professional/register`
  - **Professional Login:** `http://localhost:3001/professional/login`
  - **Admin Panel:** `http://localhost:3001/admin` (default seeded admin: `admin@psycbridge.in` / `AdminPsycBridge#2026`)
