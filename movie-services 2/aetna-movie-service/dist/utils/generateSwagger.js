import fs from "fs";
import swaggerJsdoc from "swagger-jsdoc";
const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Aetna Movie API",
            version: "1.0.0",
            description: "Swagger documentation for Aetna Health Backend Challenge"
        }
    },
    apis: ["./src/routes/*.ts"]
};
const swaggerSpec = swaggerJsdoc(options);
fs.writeFileSync("./swagger/swagger.json", JSON.stringify(swaggerSpec, null, 2));
console.log("Swagger JSON generated at ./swagger/swagger.json");
