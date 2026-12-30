# Experiment 6 — Connecting Frontend with Backend (Full-Stack Application)

## Title
ReWear — Clothing Intelligence

## Aim
Build a full-stack clothing resale application that connects a React frontend to an Express and MongoDB backend. Users can browse, search, sort, add, and remove secondhand clothing listings.

## Software required
- Node.js and npm
- MongoDB running locally, or a MongoDB connection string
- A web browser

## Application flow
1. React requests `GET /api/items` when the collection page opens.
2. Vite forwards `/api` requests from the frontend to the Express server on port 5000.
3. Express validates listing data and uses Mongoose to read and write MongoDB documents.
4. The API returns JSON. React updates the collection and shows connection, validation, and save feedback.
5. When the database has no listings, the server inserts four sample ReWear pieces on startup.

## Run the application
Open two terminals from the `EXP 6` folder.

### 1. Configure and start the backend
```powershell
cd server
npm install
Copy-Item .env.example .env
npm run dev
```

Set `MONGODB_URI` in `server/.env` if MongoDB is not running at the local default. The API listens on `http://localhost:5000`. If MongoDB is unavailable, the API starts in temporary in-memory mode so the frontend can still be demonstrated; those changes are cleared when the server restarts.

### 2. Start the frontend
```powershell
cd client
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check API and database status |
| GET | `/api/items` | Read all clothing listings |
| GET | `/api/items/:id` | Read one listing |
| POST | `/api/items` | Create a validated listing |
| PUT | `/api/items/:id` | Update a validated listing |
| DELETE | `/api/items/:id` | Remove a listing |

Listing fields: `title`, `category`, `size`, `condition`, `price`, `description`, and `imageUrl`.

## Result
The ReWear React application communicates with the Express REST API through Vite’s development proxy. Listing data is persisted in MongoDB and can be created, read, updated, or deleted through the API.
