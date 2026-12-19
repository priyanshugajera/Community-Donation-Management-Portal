# Kindred — Community Donation Management Portal

A responsive MERN application for a social-service group. Coordinators can record donations, view all records, mark items as distributed, and delete records.

## Features
- React + Vite light-theme dashboard with responsive layout.
- Donation form: donor name, item, quantity, and donation date.
- Express REST API: create, list, update status, and delete donations.
- MongoDB persistence through Mongoose.
- Server-side validation (required values, positive whole-number quantity, valid status).
- Search and status filtering, summary cards, success/error feedback.
- Windows one-click installer (`install.bat`) with npm proxy awareness and automatic retries.
- `start.bat` automatically installs missing frontend/backend dependencies.
- `npm run dev` works from the project root and automatically installs missing subproject packages. No `concurrently` dependency is required.

## Requirements
- Node.js LTS (includes npm)
- MongoDB local Community Server **or** MongoDB Atlas account
- Working internet/DNS access while npm downloads packages

## Windows quick start
1. Extract the ZIP to a normal writable folder (for example, `C:\CommunityDonationPortal`).
2. Double-click `install.bat`.
3. The installer checks Node.js and npm, then installs dependencies directly in the `server` and `client` folders. npm's configured proxy and built-in retry settings are used.
4. Open `server/.env` and set `MONGODB_URI`.
   - Local MongoDB: `mongodb://127.0.0.1:27017/community_donation_portal`
   - Atlas: paste your Atlas connection string, including database name.
5. Run `check-database.bat` to test the MongoDB connection before starting the app.
6. Double-click `start.bat`, or run `npm run dev` from the project root.
7. Open `http://localhost:5173`.

### About the ENOTFOUND error
`ENOTFOUND registry.npmjs.org` means Windows/npm could not resolve the npm registry hostname using DNS. This happens before the package is downloaded. The installer avoids batch subroutine labels and installs backend and frontend dependencies in separate commands. It respects the npm proxy already configured on your PC. It cannot download packages if the PC has no internet access or the proxy is unreachable.

If the installer reports a DNS/network error:
- Check internet access and restart the router or Wi-Fi connection.
- In Windows network adapter IPv4 DNS settings, you can test `1.1.1.1` as preferred DNS and `8.8.8.8` as alternate DNS.
- Run `nslookup registry.npmjs.org` in Command Prompt.
- On a managed network, ask the network administrator for the correct proxy details. Do not guess proxy credentials.

## MongoDB Compass connection
For a local MongoDB server, open MongoDB Compass and connect with:

`mongodb://127.0.0.1:27017`

The app creates the `community_donation_portal` database and `donations` collection automatically after the first successful donation insert. For Atlas, use the same Atlas URI in `server/.env` and in Compass. Never commit `.env` or share its credentials.


## Fixing records that do not save

The React frontend and Express API are separate in development. Vite now proxies `/api` requests from port `5173` to Express at port `5000`. **Stop both running terminal processes and restart `start.bat` after updating this version**, because Vite must reload `vite.config.js`.

Check the API in a browser:
- `http://localhost:5000/api/health`
- When MongoDB is working, the response reports `database: "connected"`.
- When it reports `database: "disconnected"`, the API is running but MongoDB is not reachable.

Run `check-database.bat` from the project root to test the exact connection string stored in `server/.env`.

For local MongoDB, install and start **MongoDB Community Server** (the database service) and use:
`MONGODB_URI=mongodb://127.0.0.1:27017/community_donation_portal`

MongoDB Compass is only the graphical client; opening Compass does not itself start the MongoDB database server. In Windows, check `services.msc` for a MongoDB Server service and start it if installed.

For MongoDB Atlas, put the Atlas connection string in `server/.env`, replace the username/password placeholders, and add the current computer's public IP address under Atlas **Network Access**. Do not put the database URI in React/Vite environment variables or commit `server/.env` to GitHub.

## API
Base URL: `/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/donations` | List donations |
| POST | `/donations` | Create donation |
| PATCH | `/donations/:id/status` | Set status to `Pending` or `Distributed` |
| DELETE | `/donations/:id` | Delete donation |
| GET | `/health` | Health check |

Example POST body:
```json
{
  "donorName": "Ayesha Patel",
  "item": "Grocery kits",
  "quantity": 5,
  "donationDate": "2026-12-19"
}
```

## Deploy on Render
The included `render.yaml` configures one Render Node web service that builds the React client and serves it from Express.

1. Push the project to a GitHub repository.
2. In Render, choose **New → Blueprint** and connect that repository.
3. Render detects `render.yaml`. Create the service.
4. Set `MONGODB_URI` to your MongoDB Atlas connection string in Render environment settings.
5. Deploy. Open the generated `https://...onrender.com` URL. `/api/health` should return a success response.

GitHub Pages hosts static files only; it cannot run the Express API or connect securely to MongoDB. Use GitHub as the source-code repository and Render to host the complete MERN application.

## Project structure
```text
community-donation-portal/
├── client/                 # React + Vite frontend
│   ├── src/App.jsx
│   └── src/styles.css
├── server/                 # Express + Mongoose backend
│   ├── config/db.js
│   ├── models/Donation.js
│   ├── routes/donations.js
│   ├── src.js
│   └── .env.example
├── install.bat
├── start.bat
├── render.yaml
└── README.md
```

## Important
- `install.bat` installs npm dependencies; it does not install Node.js or MongoDB itself.
- Use MongoDB Atlas or install/start MongoDB Community Server locally.
- No database credentials are included.
- Add authentication and role-based access before using this coordinator dashboard for sensitive or public production operations.


## Fixing local API 404 and MongoDB connection problems

The React development server runs on port `5173`; the Express API runs on port `5000`.
The Vite configuration forwards every `/api` request to `http://127.0.0.1:5000`.
After replacing/updating the project, stop both old terminals with `Ctrl+C` and restart using `start.bat`.
Do not run the frontend alone if you want to save donation records.

Check these URLs:
- Frontend: `http://localhost:5173`
- API health: `http://localhost:5000/api/health`
- Through the Vite proxy: `http://localhost:5173/api/health`

The health response should report `"database": "connected"`.
If it reports `503` or `"database": "disconnected"`, check `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/community_donation_portal
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**MongoDB Compass is not the database server.** For the local URI above, install MongoDB Community Server and make sure its Windows service is running. You can then open Compass and connect to `mongodb://127.0.0.1:27017`. Alternatively, use a MongoDB Atlas connection string as `MONGODB_URI` and ensure the Atlas database user and Network Access allowlist are configured.

If `http://localhost:5173/api/health` returns 404, the updated Vite proxy configuration has not loaded: stop and restart the Vite process after updating `client/vite.config.js`.
# Community-Donation-Management-Portal 
