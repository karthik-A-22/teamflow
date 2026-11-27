# TeamFlow Backend — Day 1 Foundation

NestJS + TypeScript + MongoDB Atlas starter for the TeamFlow employee leave and workforce management project.

## Included

- NestJS 11 application scaffold
- MongoDB Atlas connection through Mongoose
- Environment configuration and Joi validation
- Global request validation
- Helmet security headers and configurable CORS
- API prefix: `/api/v1`
- Swagger documentation: `/api/docs`
- Health endpoint: `/api/v1/health`
- Graceful shutdown hooks

> This ZIP contains the Day 1 foundation. Authentication, user/organization schemas, RBAC, leave workflows, and refresh-token handling are planned for subsequent milestones and are not represented as implemented.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB Atlas cluster

## Setup

1. Extract the ZIP.
2. Open a terminal in the extracted `teamflow-backend` directory.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env`.
5. Set `MONGODB_URI` and `MONGODB_DATABASE` in `.env`.
6. In MongoDB Atlas:
   - Create a database user with least-privilege read/write access for the app database.
   - Add your current public IP to Network Access.
   - Keep the connection string and password private.
7. Start the application:

   ```bash
   npm run start:dev
   ```

## Verify

- Health: `GET http://localhost:3000/api/v1/health`
- Swagger: `http://localhost:3000/api/docs`

A healthy response looks like:

```json
{
  "status": "ok",
  "application": "TeamFlow API",
  "database": "connected",
  "timestamp": "2026-11-13T00:00:00.000Z"
}
```

The timestamp is generated at request time.

## Useful commands

```bash
npm run start:dev
npm run build
npm run test
```

## Security notes

- Never commit `.env`.
- Do not use `0.0.0.0/0` as a permanent Atlas network rule.
- Use a unique database user and strong password.
- URL-encode reserved characters in the password portion of the Atlas URI.
- Configure `FRONTEND_URL` for your actual frontend origin before enabling browser access.
- This starter does not yet include authentication or authorization.
