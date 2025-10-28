import { Request, Response } from "express";
import { openDb } from "../db/database.js";

export const getMovies = async (req: Request, res: Response) => {
  const { genre, sort = "rating", page = 1, pageSize = 5 } = req.query;
  const db = await openDb();
  const pageNum = Number(page) || 1;
  const sizeNum = Number(pageSize) || 5;
  const offset = (pageNum - 1) * sizeNum;
  const where = genre ? "WHERE genre = ?" : "";
  // sanitize sort to avoid SQL injection - allow only known columns
  const allowedSort = ["rating", "year", "title"];
  const sortCol = allowedSort.includes(String(sort)) ? String(sort) : "rating";
  const sql = `SELECT * FROM movies ${where} ORDER BY ${sortCol} DESC LIMIT ? OFFSET ?`;
  const params = genre ? [genre, sizeNum, offset] : [sizeNum, offset];
  const movies = await db.all(sql, params as any[]);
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
