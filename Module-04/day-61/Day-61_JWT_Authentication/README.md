# Campus Platform — JWT Authentication Service (Day 61)

NestJS authentication service implementing Argon2 password hashing, short-lived JWT access tokens, refresh token rotation, and a global `JwtAuthGuard` with `@Public()` route opt-out.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and set strong secrets.
3. `npm run start:dev`
4. Open Swagger docs at `http://localhost:3000/api/docs`.

## Endpoints
- `POST /auth/register` (Public) — Register user and issue access + refresh tokens
- `POST /auth/login` (Public) — Authenticate credentials and issue tokens
- `POST /auth/refresh` (Public) — Rotate refresh token and issue new token pair
- `GET /auth/me` (Protected) — Return authenticated user payload
- `POST /auth/logout` (Protected) — Revoke stored refresh token hash
