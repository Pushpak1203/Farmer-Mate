# Farmer Mate MVP (Expo + Node/Express + SQLite)

A lightweight rental platform connecting farmers with equipment owners. Testable on Android via Expo Go.

## Stack
- Frontend: Expo (React Native), React Navigation v6, React Native Paper, Expo ImagePicker
- Backend: Node.js + Express
- DB: SQLite (file-based)
- Auth: JWT (7d expiry)

## Project Structure
- `backend/` Node/Express API, SQLite DB file `farmer_mate.db`
- `frontend/` Expo app

## Setup
1) Start the backend
```
cd backend
npm install
# (optional) PowerShell env vars
# $env:JWT_SECRET = "your_secret"; $env:PORT = "3000"
npm start
```
- Default admin: `admin@example.com` / `admin123`
- API base: `http://<YOUR_LAN_IP>:3000`

2) Configure frontend API URL
- Edit `frontend/src/api/client.js`
- Replace `YOUR_LAN_IP` with your computer’s LAN IP (e.g. `192.168.1.50`)

3) Run the Expo app (Android Expo Go)
```
cd frontend
npm install
npm start
```
- If LAN is flaky, use tunnel. Scan the QR with Expo Go on Android.

## Roles
- Admin: approve/reject owners; view users/orders
- Owner: register (needs approval), add/delete equipment (base64 image), view and update order status
- Farmer: register/login, browse equipment, rent, track orders

## Key Endpoints
- Auth: `POST /auth/register`, `POST /auth/login`
- Equipment: `GET /equipment`, `GET /equipment/mine`, `POST /equipment`, `DELETE /equipment/:id`
- Orders: `POST /orders`, `GET /orders`, `PATCH /orders/:id`
- Admin: `GET /admin/pending-owners`, `POST /admin/approve/:id`, `GET /admin/users`, `GET /admin/orders`

## Notes
- Images stored as base64 for MVP. For production, use object storage.
- Ensure phone and PC are on the same network (or use tunnel).
