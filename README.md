# BayFlow

A vehicle detailing workshop app. Staff manage customers, vehicles, service packages, appointments, workshop progress, payments, and reports. The black sidebar stays in place, its menu scrolls independently, and the nearly black workspace scrolls under a sticky header.

## Requirements

Node.js 22+, npm, and MongoDB Community Server running on `127.0.0.1:27017`. MongoDB Compass is optional.

## Start locally (PowerShell)

From the extracted `BayFlow` folder:

```powershell
Copy-Item .\server\.env.example .\server\.env
Copy-Item .\client\.env.example .\client\.env
notepad .\server\.env
```

Set a unique `JWT_SECRET` (at least 32 characters) and `ADMIN_PASSWORD` (at least 10 characters). The MongoDB address is already set for local MongoDB. Do not commit the `.env` files.

```powershell
npm.cmd run setup
npm.cmd run seed
npm.cmd run test
npm.cmd run build
```

Use two terminals for the app:

```powershell
npm.cmd run server
```

```powershell
npm.cmd run client
```

Open `http://localhost:5173`. API health check: `http://localhost:5050/api/health`.

**Note:** MongoDB Compass is a viewer, not the MongoDB server. Photos are loaded from Unsplash and require internet access.

## Appearance

`client/src/styles.css` controls page layout and responsive spacing. `client/src/theme.css` controls the black, orange, and off-white color scheme. The same API and MongoDB database are used.
