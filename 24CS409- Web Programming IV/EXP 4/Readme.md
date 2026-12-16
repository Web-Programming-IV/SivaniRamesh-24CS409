# Experiment 4 — User Authentication with JWT

**Aim:** Add MongoDB registration and login, bcrypt password hashing, JWT issuance, and a protected profile endpoint.

Copy `.env.example` to `server/.env`; set a private random `JWT_SECRET` and MongoDB URI. Install/run both npm projects. Register, then click “Load protected profile” to call `GET /api/auth/me` with a bearer token. Demo stores the token in localStorage; production applications should use a secure httpOnly cookie over HTTPS.
