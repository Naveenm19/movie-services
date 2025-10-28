import { Router } from "express";
import { signup, login } from "../controllers/authController.js";
const router = Router();
/**
 * @openapi
 * /auth/signup:
 *   post:
 *     summary: Register a new user
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserSignup'
 *           examples:
 *             signupExample:
 *               summary: Sample signup body
 *               value:
 *                 email: "test@example.com"
 *                 password: "pass123"
 *     responses:
 *       201:
 *         description: User registered
 */
router.post("/signup", signup);
/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Authenticate a user
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserSignup'
 *           examples:
 *             loginExample:
 *               summary: Sample login body
 *               value:
 *                 email: "test@example.com"
 *                 password: "pass123"
 *     responses:
 *       200:
 *         description: User authenticated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 */
router.post("/login", login);
export default router;
