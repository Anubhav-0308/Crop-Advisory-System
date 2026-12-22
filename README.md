# AA Farmer (Cropvise)

Full-stack smart agriculture platform built with **React + TypeScript (Vite)**, **Node.js + Express**, and **PostgreSQL 18**.

## Project Structure

- `backend/` — Express REST API (`pg` connection pool, `bcrypt`, `jsonwebtoken`, `multer`)
- `frontend/` — React + TypeScript UI (`@tanstack/react-query`, `axios`, `react-router-dom`)
- `database/` — PostgreSQL schema ([schema.sql](database/schema.sql)), setup guide ([README.md](database/README.md)), and exported legacy records ([agriwise_export.json](database/agriwise_export.json))
- `backups/` — Pre-migration project backup (`backups/pre-postgres-migration/`)

## Quick Setup

1. **Create Database & User in pgAdmin 4 / `psql`**:
   ```sql
   CREATE USER website_user WITH PASSWORD 'your_password';
   CREATE DATABASE aa_farmer_db OWNER website_user;
   ```
   Then run `database/schema.sql` against `aa_farmer_db`.

2. **Configure `backend/.env`**:
   Copy `backend/.env.example` to `backend/.env` and set `DB_PASSWORD` and `JWT_SECRET`.

3. **Migrate Legacy Data (from `backend/agriwise.db`)**:
   ```bash
   cd backend
   npm install
   npm run migrate
   ```

4. **Run Backend & Frontend**:
   ```bash
   # Terminal 1 (Backend on http://localhost:5000)
   cd backend
   npm start

   # Terminal 2 (Frontend on http://localhost:5173)
   cd frontend
   npm install
   npm run dev
   ```
