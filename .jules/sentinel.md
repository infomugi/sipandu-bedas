## 2024-05-18 - [Authentication Bypass in Login]
**Vulnerability:** The `/api/auth/login` endpoint retrieved user data using only the NIK, completely skipping password validation (`if (password !== rows[0].password)` was missing). It also returned the entire user row, leaking the password hash.
**Learning:** An endpoint might exist that asks for a password but fails to check it against the database record, leading to an easy authentication bypass. The codebase also returned `SELECT *` essentially (fetching password too) and returning it to the user.
**Prevention:** Always verify passwords explicitly. Destructure or `delete` sensitive fields from response objects to avoid unintentional data leaks.

## 2024-05-18 - Privilege Escalation via Mass Assignment
**Vulnerability:** The `/api/auth/register` endpoint allowed mass assignment by accepting the `role` field directly from the user request payload. A malicious actor could easily provide `"role": "admin"` during registration and grant themselves immediate administrative access.
**Learning:** Destructuring request bodies without explicit field picking/omitting can lead to privilege escalation if sensitive columns (like role, permissions, status) are included in the SQL `INSERT` or `UPDATE` statements.
**Prevention:** Never blindly pass user-controlled input into database models. Always filter or strictly define which fields can be updated by the client. For roles and status, hardcode defaults during initial insertion.

## 2024-05-18 - Plaintext Password Storage
**Vulnerability:** User passwords were stored and verified entirely in plaintext across registration, login, and profile updates. This allowed any database exposure to compromise all user accounts immediately.
**Learning:** Legacy systems often implement plaintext passwords with comments like "NOTE: in production use bcrypt". When implementing a fix without bringing in new dependencies, `crypto.pbkdf2` offers robust security. A fallback authentication mechanism allows existing users to log in with plaintext, after which the system can transparently auto-upgrade their database record to the secure hash format, ensuring smooth transition.
**Prevention:** Never store passwords in plaintext under any circumstance. Always use a strong, salted hashing algorithm like PBKDF2, bcrypt, or Argon2 before saving credentials.
