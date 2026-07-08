# CipherSafe Password Manager

A responsive full-stack password manager with account authentication, a vault API, password generation, search, and mobile-first alignment.

## Run locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `JWT_SECRET`.

3. Start the frontend and backend:

   ```bash
   npm run dev
   ```

The React app runs on `http://localhost:3001` and the API runs on `http://localhost:5000`.

## Notes

- Backend data is stored in `backend/data/store.json` for local development.
- Passwords are protected behind authenticated API routes. For a public deployment, replace the file store with a managed database and use HTTPS-only hosting.
