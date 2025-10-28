import sqlite3 from "sqlite3";
import { open } from "sqlite";
export const openDb = async () =>
  open({
    filename: process.env.DB_PATH || "./data/movies.db",
    driver: sqlite3.Database
  });
