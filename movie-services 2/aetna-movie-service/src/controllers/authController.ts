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
