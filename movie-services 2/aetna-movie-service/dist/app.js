import express from "express";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import swaggerJsdoc from "swagger-jsdoc";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import movieRoutes from "./routes/movieRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";
dotenv.config();
const app = express();
app.use(express.json());
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const apis = [
    path.join(process.cwd(), "src", "routes", "*.ts"),
    path.join(__dirname, "routes", "*.js")
];
const swaggerSpec = swaggerJsdoc({
    definition: {
        openapi: "3.0.0",
        info: { title: "Aetna Movie API", version: "1.0.0" },
        components: {
            schemas: {
                UserSignup: {
                    type: "object",
                    required: ["email", "password"],
                    properties: {
                        email: { type: "string", format: "email" },
                        password: { type: "string" }
                    }
                },
                AuthResponse: {
                    type: "object",
                    properties: { token: { type: "string" } }
                },
                Movie: {
                    type: "object",
                    required: ["title", "genre", "rating", "year"],
                    properties: {
                        id: { type: "integer" },
                        title: { type: "string" },
                        genre: { type: "string" },
                        rating: { type: "number" },
                        year: { type: "integer" }
                    }
                },
                MovieCreate: {
                    type: "object",
                    required: ["title", "genre", "rating", "year"],
                    properties: {
                        title: { type: "string" },
                        genre: { type: "string" },
                        rating: { type: "number" },
                        year: { type: "integer" }
                    }
                }
            },
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },
    apis
});
swaggerSpec.components = swaggerSpec.components || {};
swaggerSpec.components.securitySchemes = swaggerSpec.components.securitySchemes || {
    bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
    }
};
if (swaggerSpec.paths) {
    Object.keys(swaggerSpec.paths).forEach((p) => {
        if (p.startsWith("/movies")) {
            const methods = swaggerSpec.paths[p];
            Object.keys(methods).forEach((m) => {
                if (!methods[m].security)
                    methods[m].security = [{ bearerAuth: [] }];
            });
        }
    });
}
app.get("/docs/swagger.json", (_req, res) => {
    // stringify+parse to get a plain object (in case swaggerSpec contains non-enumerable fields)
    const specObj = JSON.parse(JSON.stringify(swaggerSpec));
    specObj.components = specObj.components || {};
    specObj.components.securitySchemes = specObj.components.securitySchemes || {};
    specObj.components.securitySchemes.bearerAuth = {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
    };
    res.json(specObj);
});
app.use("/docs", swaggerUi.serve, swaggerUi.setup(undefined, { swaggerUrl: "/docs/swagger.json" }));
app.use("/auth", authRoutes);
app.use("/movies", movieRoutes);
app.use(errorHandler);
export default app;
