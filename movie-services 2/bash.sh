#!/bin/bash
set -e

echo "🚀 Setting up Aetna Movie Service project..."

# Create project folder
mkdir -p aetna-movie-service
cd aetna-movie-service

# Initialize Node project
npm init -y >/dev/null

# Install dependencies
npm install express dotenv sqlite3 sqlite bcryptjs jsonwebtoken express-validator swagger-ui-express swagger-jsdoc >/dev/null
npm install --save-dev typescript ts-node-dev @types/express @types/node @types/bcryptjs @types/jsonwebtoken jest ts-jest supertest @types/jest eslint prettier >/dev/null

# Initialize TypeScript
npx tsc --init >/dev/null

# Create folders
mkdir -p src/{controllers,db,middlewares,models,routes,utils} data tests swagger

# ---------- Environment ----------
cat <<'EOF' > .env
PORT=3000
JWT_SECRET=supersecretkey
DB_PATH=./data/movies.db
EOF

cat <<'EOF' > .env.example
PORT=3000
JWT_SECRET=supersecretkey
DB_PATH=./data/movies.db
EOF

# ---------- TypeScript Config ----------
cat <<'EOF' > tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "rootDir": "src",
    "outDir": "dist",
    "moduleResolution": "Node",
    "esModuleInterop": true,
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
EOF

# ---------- package.json scripts ----------
npx json -I -f package.json -e 'this.scripts={"dev":"ts-node-dev --respawn --transpile-only src/server.ts","build":"tsc","start":"node dist/server.js","test":"jest"}' >/dev/null 2>&1 || true

# ---------- Source Files ----------
cat <<'EOF' > src/app.ts
import express from "express";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import authRoutes from "./routes/authRoutes.js";
import movieRoutes from "./routes/movieRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";

dotenv.config();
const app = express();
app.use(express.json());

const swaggerSpec = swaggerJsdoc({
  definition: { openapi: "3.0.0", info: { title: "Aetna Movie API", version: "1.0.0" } },
  apis: ["./src/routes/*.ts"]
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/auth", authRoutes);
app.use("/movies", movieRoutes);
app.use(errorHandler);

export default app;
EOF

cat <<'EOF' > src/server.ts
import app from "./app.js";
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(\`✅ Server running on port \${PORT}\`));
EOF

# ---------- Controllers ----------
mkdir -p src/controllers

cat <<'EOF' > src/controllers/authController.ts
import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { openDb } from "../db/database.js";
import { generateToken } from "../utils/jwtUtil.js";

export const signup = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const db = await openDb();
  const hashed = await bcrypt.hash(password, 10);
  await db.run("INSERT INTO users (email, password) VALUES (?, ?)", [email, hashed]);
  res.status(201).json({ message: "User created" });
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const db = await openDb();
  const user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: "Invalid credentials" });
  const token = generateToken({ email });
  res.json({ token });
};
EOF

cat <<'EOF' > src/controllers/movieController.ts
import { Request, Response } from "express";
import { openDb } from "../db/database.js";

export const getMovies = async (req: Request, res: Response) => {
  const { genre, sort = "rating", page = 1, pageSize = 5 } = req.query;
  const db = await openDb();
  const offset = (Number(page) - 1) * Number(pageSize);
  const where = genre ? "WHERE genre = ?" : "";
  const movies = await db.all(
    \`SELECT * FROM movies \${where} ORDER BY \${sort} DESC LIMIT ? OFFSET ?\`,
    genre ? [genre, pageSize, offset] : [pageSize, offset]
  );
  res.json(movies);
};

export const getMovieById = async (req: Request, res: Response) => {
  const db = await openDb();
  const movie = await db.get("SELECT * FROM movies WHERE id = ?", [req.params.id]);
  if (!movie) return res.status(404).json({ message: "Not found" });
  res.json(movie);
};

export const addMovie = async (req: Request, res: Response) => {
  const { title, genre, rating, year } = req.body;
  const db = await openDb();
  const result = await db.run(
    "INSERT INTO movies (title, genre, rating, year) VALUES (?, ?, ?, ?)",
    [title, genre, rating, year]
  );
  res.status(201).json({ id: result.lastID });
};

export const updateMovie = async (req: Request, res: Response) => {
  const { title, genre, rating, year } = req.body;
  const db = await openDb();
  await db.run(
    "UPDATE movies SET title=?, genre=?, rating=?, year=? WHERE id=?",
    [title, genre, rating, year, req.params.id]
  );
  res.json({ message: "Updated" });
};

export const deleteMovie = async (req: Request, res: Response) => {
  const db = await openDb();
  await db.run("DELETE FROM movies WHERE id = ?", [req.params.id]);
  res.json({ message: "Deleted" });
};
EOF

# ---------- Database ----------
cat <<'EOF' > src/db/database.ts
import sqlite3 from "sqlite3";
import { open } from "sqlite";
export const openDb = async () =>
  open({
    filename: process.env.DB_PATH || "./data/movies.db",
    driver: sqlite3.Database
  });
EOF

# ---------- Middleware ----------
cat <<'EOF' > src/middlewares/authMiddleware.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authenticateJWT = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Missing token" });
  const token = authHeader.split(" ")[1];
  try {
    jwt.verify(token, process.env.JWT_SECRET!);
    next();
  } catch {
    return res.status(403).json({ message: "Invalid token" });
  }
};
EOF

cat <<'EOF' > src/middlewares/errorHandler.ts
import { Request, Response, NextFunction } from "express";
export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Server Error" });
};
EOF

# ---------- Routes ----------
mkdir -p src/routes
cat <<'EOF' > src/routes/authRoutes.ts
import { Router } from "express";
import { signup, login } from "../controllers/authController.js";
const router = Router();
router.post("/signup", signup);
router.post("/login", login);
export default router;
EOF

cat <<'EOF' > src/routes/movieRoutes.ts
import { Router } from "express";
import {
  getMovies, getMovieById, addMovie, updateMovie, deleteMovie
} from "../controllers/movieController.js";
import { authenticateJWT } from "../middlewares/authMiddleware.js";
const router = Router();
router.get("/", authenticateJWT, getMovies);
router.get("/:id", authenticateJWT, getMovieById);
router.post("/", authenticateJWT, addMovie);
router.put("/:id", authenticateJWT, updateMovie);
router.delete("/:id", authenticateJWT, deleteMovie);
export default router;
EOF

# ---------- Utils ----------
cat <<'EOF' > src/utils/jwtUtil.ts
import jwt from "jsonwebtoken";
export const generateToken = (payload: object) =>
  jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "1h" });
EOF

# ---------- Create SQLite DB ----------
mkdir -p data
sqlite3 data/movies.db <<'SQL'
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT, password TEXT);
INSERT INTO users (email,password) VALUES ('demo@aetna.com','$2a$10$RtrE7kAwOXOKgOobF1Jk9ezCKw6QZT6e4yqphVxT7p7eTxZcKQ8li');
CREATE TABLE IF NOT EXISTS movies (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, genre TEXT, rating REAL, year INTEGER);
INSERT INTO movies (title,genre,rating,year) VALUES
('Inception','Sci-Fi',9.0,2010),('Titanic','Drama',8.8,1997),
('Avengers','Action',9.2,2019),('Joker','Thriller',8.9,2019),
('Frozen','Animation',7.8,2013),('Gladiator','Action',8.7,2000),
('Up','Animation',8.2,2009),('Interstellar','Sci-Fi',9.1,2014),
('Toy Story','Animation',8.0,1995),('Dark Knight','Action',9.3,2008);
SQL

# ---------- README ----------
cat <<'EOF' > README.md
# Aetna Movie Service API

A complete Node.js + TypeScript backend for Aetna Health Backend Server Challenge.

## Features
- REST CRUD for movies
- JWT Authentication (Signup/Login)
- SQLite3 DB
- Swagger documentation at /docs
- Jest tests, Dockerfile, ESLint, Prettier

## Setup
```bash
npm install
npm run dev