import { Router } from "express";
import {
  getMovies, getMovieById, addMovie, updateMovie, deleteMovie
} from "../controllers/movieController.js";
import { authenticateJWT } from "../middlewares/authMiddleware.js";
const router = Router();
/**
 * @openapi
 * /movies:
 *   get:
 *     summary: Get list of movies
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Movies
 *     parameters:
 *       - in: query
 *         name: genre
 *         schema:
 *           type: string
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: A list of movies
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Movie'
 */
router.get("/", authenticateJWT, getMovies);
/**
 * @openapi
 * /movies/{id}:
 *   get:
 *     summary: Get a movie by ID
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Movies
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A movie object
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Movie'
 */
router.get("/:id", authenticateJWT, getMovieById);
/**
 * @openapi
 * /movies:
 *   post:
 *     summary: Add a new movie
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Movies
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MovieCreate'
 *           examples:
 *             createMovieExample:
 *               summary: Sample create movie body
 *               value:
 *                 title: "Inception"
 *                 genre: "Sci-Fi"
 *                 rating: 8.8
 *                 year: 2010
 *     responses:
 *       201:
 *         description: Movie created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 */
router.post("/", authenticateJWT, addMovie);
/**
 * @openapi
 * /movies/{id}:
 *   put:
 *     summary: Update a movie
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Movies
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MovieCreate'
 *           examples:
 *             updateMovieExample:
 *               summary: Sample update movie body
 *               value:
 *                 title: "Inception (Updated)"
 *                 genre: "Sci-Fi"
 *                 rating: 9.0
 *                 year: 2010
 *     responses:
 *       200:
 *         description: Movie updated
 */
router.put("/:id", authenticateJWT, updateMovie);
/**
 * @openapi
 * /movies/{id}:
 *   delete:
 *     summary: Delete a movie
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Movies
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Movie deleted
 */
router.delete("/:id", authenticateJWT, deleteMovie);
export default router;
