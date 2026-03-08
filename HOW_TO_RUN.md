# 🚀 CivicConnect — How to Run

## Prerequisites
- Node.js v16+  →  https://nodejs.org
- MongoDB       →  https://www.mongodb.com/try/download/community

---

## Step-by-Step Setup

### 1. Extract / Open the project folder
```
civicconnect/
├── server.js              ← Main entry point
├── package.json
├── .env                   ← Config (MongoDB URI, JWT Secret)
├── backend/
│   ├── models/            ← MongoDB schemas
│   ├── routes/            ← API route definitions
│   ├── controllers/       ← Business logic
│   ├── middleware/        ← Auth + upload middleware
│   └── config/
├── frontend/
│   └── public/
│       └── index.html     ← The full UI
└── uploads/               ← Auto-created for uploaded images
```

### 2. Install dependencies
```bash
cd civicconnect
npm install
```

### 3. Start MongoDB
**Option A — Local MongoDB:**
```bash
# Windows: MongoDB runs as a service automatically after install
# Mac/Linux:
mongod --dbpath /data/db
```

**Option B — MongoDB Atlas (Cloud, Free Tier):**
1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Copy the connection string into `.env`:
```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/civicconnect
```

### 4. Run the server
```bash
node server.js
```

Or for auto-restart during development:
```bash
npm run dev
```

### 5. Open in browser
```
http://localhost:5000
```

---

## 🔑 Demo Login Credentials
| Role  | Email              | Password  |
|-------|--------------------|-----------|
| Admin | admin@civic.com    | admin123  |
| User  | user@civic.com     | user123   |

---

## API Endpoints
| Method | Route                       | Description              | Auth |
|--------|-----------------------------|--------------------------|------|
| POST   | /api/auth/signup            | Register new user        | No   |
| POST   | /api/auth/login             | Login, get JWT token     | No   |
| GET    | /api/auth/me                | Get current user         | Yes  |
| GET    | /api/issues                 | Get all issues           | No   |
| GET    | /api/issues/mine            | Get my issues            | Yes  |
| GET    | /api/issues/:id             | Get issue by ID          | No   |
| POST   | /api/issues                 | Create new issue         | Yes  |
| PATCH  | /api/issues/:id/status      | Update issue status      | Admin|
| DELETE | /api/issues/:id             | Delete issue             | Admin|
| GET    | /api/stats                  | Get platform statistics  | No   |

---

## Troubleshooting

**MongoDB connection failed?**
- Make sure MongoDB is running: `mongod`
- Check your MONGO_URI in `.env`

**Port 5000 already in use?**
- Change PORT in `.env` to 3000 or 8000

**npm install fails?**
- Try: `npm install --legacy-peer-deps`
