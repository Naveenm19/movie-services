Name : Naveen

I have implemented below things :

- REST CRUD for movies
- JWT Authentication (Signup/Login)
- SQLite3 DB
- Swagger documentation at /docs
- Jest tests, Dockerfile, ESLint, Prettier


How to run
-----------

Install dependencies and build:

```bash
npm install
npm run build
npm start
```

During development you can run the TypeScript sources (may require ts-node/ts-node-dev configuration for ESM):

```bash
# quick (compiled) run
npm run build
npm start

# dev with ts-node-dev (might need --esm depending on your environment)
npm run dev
```

Swagger
-------

The API documentation is available at:

- Swagger UI: http://localhost:3000/docs/
- Raw spec:  http://localhost:3000/docs/swagger.json

Notes about Swagger/UI in this assessment:

- I added OpenAPI components (schemas) for User and Movie models so the UI shows request bodies.
- I exposed the generated spec at `/docs/swagger.json` and configured the UI to load it — this prevents the UI from loading a stale spec.
- I added requestBody examples for signup/login and create/update movie endpoints so the "Try it out" editor is pre-filled.
- I added a bearerAuth security scheme and ensured protected endpoints (the `/movies` routes) include a `security` requirement. Use the "Authorize" button in Swagger UI to supply `Bearer <token>` so protected operations include the Authorization header.

Here are my Quick endpoints to test
----------------------

- POST /auth/signup  — body: { "email": "you@example.com", "password": "pass" }
- POST /auth/login   — body: { "email": "you@example.com", "password": "pass" }  (returns { token })
- GET  /movies       — requires Authorization: Bearer <token>
- POST /movies       — requires Authorization: Bearer <token>, body: { title, genre, rating, year }

just to add......What I fixed as part of the assessment
--------------------------------------

- Resolved ESM import issues by adding `.js` extensions in source imports where needed so Node can resolve compiled ESM files.
- Added TypeScript declaration stubs for third-party swagger packages to avoid tsc errors when @types are not installed.
- Fixed SQL template interpolation and sanitized the `sort` parameter in `movieController` to avoid injection and runtime errors.
- Made Swagger generation robust across dev (ts) and build (dist) environments by configuring `swagger-jsdoc` to look for both `src/*.ts` and built `dist/*.js` route files, and programmatically ensured `components.securitySchemes` and `security` entries are present in the served JSON.

