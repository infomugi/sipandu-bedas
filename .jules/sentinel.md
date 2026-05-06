## 2024-05-18 - [Authentication Bypass in Login]
**Vulnerability:** The `/api/auth/login` endpoint retrieved user data using only the NIK, completely skipping password validation (`if (password !== rows[0].password)` was missing). It also returned the entire user row, leaking the password hash.
**Learning:** An endpoint might exist that asks for a password but fails to check it against the database record, leading to an easy authentication bypass. The codebase also returned `SELECT *` essentially (fetching password too) and returning it to the user.
**Prevention:** Always verify passwords explicitly. Destructure or `delete` sensitive fields from response objects to avoid unintentional data leaks.

## 2024-05-18 - Privilege Escalation via Mass Assignment
**Vulnerability:** The `/api/auth/register` endpoint allowed mass assignment by accepting the `role` field directly from the user request payload. A malicious actor could easily provide `"role": "admin"` during registration and grant themselves immediate administrative access.
**Learning:** Destructuring request bodies without explicit field picking/omitting can lead to privilege escalation if sensitive columns (like role, permissions, status) are included in the SQL `INSERT` or `UPDATE` statements.
**Prevention:** Never blindly pass user-controlled input into database models. Always filter or strictly define which fields can be updated by the client. For roles and status, hardcode defaults during initial insertion.

## 2024-05-06 - Insecure Plaintext Password Storage and Authentication Bypass Risk
**Vulnerability:** User passwords were stored in plaintext and compared using basic string equality (`password !== rows[0].password`), posing a critical risk of complete data compromise if the database is breached. Additionally, no timing attack protection was in place.
**Learning:** Legacy authentication systems sometimes rely on plaintext storage because they lack a clear migration path. Upgrading requires not just adding hashing, but also implementing a transparent migration mechanism for existing users without disrupting their login experience.
**Prevention:** Always hash passwords securely (e.g., using `pbkdf2` with at least 210,000 iterations, bcrypt, or Argon2). When migrating legacy plaintext systems, implement a fallback mechanism that hashes the plaintext on successful login and updates the database, seamlessly transitioning users to secure storage over time. Use `crypto.timingSafeEqual` for all hash or token comparisons.
