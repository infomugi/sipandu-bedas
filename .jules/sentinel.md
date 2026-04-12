## 2024-05-18 - [Authentication Bypass in Login]
**Vulnerability:** The `/api/auth/login` endpoint retrieved user data using only the NIK, completely skipping password validation (`if (password !== rows[0].password)` was missing). It also returned the entire user row, leaking the password hash.
**Learning:** An endpoint might exist that asks for a password but fails to check it against the database record, leading to an easy authentication bypass. The codebase also returned `SELECT *` essentially (fetching password too) and returning it to the user.
**Prevention:** Always verify passwords explicitly. Destructure or `delete` sensitive fields from response objects to avoid unintentional data leaks.

## 2024-05-18 - Privilege Escalation via Mass Assignment
**Vulnerability:** The `/api/auth/register` endpoint allowed mass assignment by accepting the `role` field directly from the user request payload. A malicious actor could easily provide `"role": "admin"` during registration and grant themselves immediate administrative access.
**Learning:** Destructuring request bodies without explicit field picking/omitting can lead to privilege escalation if sensitive columns (like role, permissions, status) are included in the SQL `INSERT` or `UPDATE` statements.
**Prevention:** Never blindly pass user-controlled input into database models. Always filter or strictly define which fields can be updated by the client. For roles and status, hardcode defaults during initial insertion.

## 2024-05-18 - Insecure Plaintext Password Storage
**Vulnerability:** The application was storing and transmitting passwords in plaintext. The `/api/auth/register`, `/api/auth/login`, and `/api/profil/:id/password` endpoints did not utilize any password hashing mechanism, exposing user credentials if the database were compromised.
**Learning:** Legacy or quickly prototyped codebases often omit password hashing. When retrofitting a secure hash (like PBKDF2), be extremely careful to implement a robust `comparePassword` fallback that doesn't inadvertently create authentication bypasses for legacy plaintext passwords. For example, relying solely on `.includes(':')` is dangerous because a plaintext password might literally contain a colon. Check structure precisely (e.g. length checking).
**Prevention:** Always implement strong, asynchronous password hashing (e.g. bcrypt, Argon2, PBKDF2) at the outset of the project. If adding it later, validate the strict format of the hash structure before assuming a password is secure vs legacy plaintext.
