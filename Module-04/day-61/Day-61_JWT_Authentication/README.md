# Campus Platform — JWT Authentication Service (Day 61)

NestJS authentication implementation for the Campus Platform API using Argon2 password hashing, short-lived JWT access tokens, refresh token rotation, a global `JwtAuthGuard` (`APP_GUARD`) with `@Public()` metadata opt-out, DTO validation via `ValidationPipe`, and Bearer authentication in Swagger (`/api/docs`).

## 1. Authentication & Token Flow

1. **Registration (`POST /auth/register`)**
   - Validates request input with DTO rules and global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`).
   - Rejects duplicate emails with `409 Conflict` and never trusts client-supplied roles (assigns `STUDENT` by default).
   - Hashes the password using **Argon2** before storing the user record and returns safe user details without `passwordHash` or `refreshTokenHash`.
   - Issues an initial access token and refresh token pair.

2. **Login (`POST /auth/login`)**
   - Looks up the user by email and verifies the password against `passwordHash` using **Argon2**.
   - Returns a generic `401 Unauthorized` response for both unknown emails and wrong passwords.
   - Issues a new access token and refresh token pair, storing only the Argon2 hash of the refresh token.

3. **Access Token & Protected Routes (`GET /auth/me`)**
   - **Access token** uses `JWT_ACCESS_SECRET`, short expiry (`15m`), `HS256`, and payload claims `sub`, `email`, and `roles`.
   - `JwtAuthGuard` is registered globally via `APP_GUARD` and checks `@Public()` metadata with `Reflector`.
   - Protected routes require a valid Bearer token (`401 Unauthorized` when missing, invalid, tampered, or expired) and populate `req.user`.

4. **Refresh Token Rotation (`POST /auth/refresh`)**
   - **Refresh token** uses a separate `JWT_REFRESH_SECRET`, longer expiry (`7d`), `HS256`, and `sub` (user ID).
   - Verifies the token signature/expiry and compares it against the stored Argon2 `refreshTokenHash`.
   - Issues a new access + refresh token pair and replaces the stored hash. Invalid, expired, or previously rotated/reused refresh tokens return `401 Unauthorized`.

5. **Logout (`POST /auth/logout`)**
   - Protected by access token authentication; clears the stored `refreshTokenHash` for `req.user.id` so no further token refreshes can occur.

## 2. Secrets & Environment Configuration

Configure separate secrets in `.env` (never commit `.env` to Git; use `.env.example` as a template):

```env
PORT=3000
JWT_ACCESS_SECRET=replace-with-a-strong-random-access-secret-key
JWT_REFRESH_SECRET=replace-with-a-strong-random-refresh-secret-key
```

- Keep `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` distinct and high-entropy.
- Do not place passwords, password hashes, or sensitive secrets inside JWT payloads (JWT payloads are encoded, not encrypted).

## 3. Logout Limitation

Clearing the stored refresh token hash on `POST /auth/logout` immediately blocks future refresh requests (`POST /auth/refresh` returns `401 Unauthorized`), **but it does not instantly revoke an already-issued access token**. Because stateless JWT access tokens remain valid until their `exp` timestamp (`15m`), an active access token may still be accepted until it expires unless additional server-side state (such as a token denylist/jti check or short TTL) is enforced.

## 4. Setup & Testing

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env` from `.env.example` and set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values.
3. Start the server:
   ```bash
   npm run start:dev
   ```
4. Open Swagger UI at `http://localhost:3000/api/docs` and test `register`, `login`, `me`, `refresh`, and `logout` (including `400`, `401`, `409`, and token rotation/reuse checks).

## 5. Endpoints Summary

- `POST /auth/register` (`@Public()`) — Register user and return safe user profile + tokens
- `POST /auth/login` (`@Public()`) — Authenticate credentials and issue access + refresh tokens
- `POST /auth/refresh` (`@Public()`) — Rotate refresh token and issue a new token pair
- `GET /auth/me` (Protected) — Return authenticated user from `req.user`
- `POST /auth/logout` (Protected) — Revoke stored refresh token hash for current session
