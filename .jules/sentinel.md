## 2024-05-18 - [Authentication Bypass in Login]
**Vulnerability:** The `/api/auth/login` endpoint retrieved user data using only the NIK, completely skipping password validation (`if (password !== rows[0].password)` was missing). It also returned the entire user row, leaking the password hash.
**Learning:** An endpoint might exist that asks for a password but fails to check it against the database record, leading to an easy authentication bypass. The codebase also returned `SELECT *` essentially (fetching password too) and returning it to the user.
**Prevention:** Always verify passwords explicitly. Destructure or `delete` sensitive fields from response objects to avoid unintentional data leaks.

## 2024-05-18 - Privilege Escalation via Mass Assignment
**Vulnerability:** The `/api/auth/register` endpoint allowed mass assignment by accepting the `role` field directly from the user request payload. A malicious actor could easily provide `"role": "admin"` during registration and grant themselves immediate administrative access.
**Learning:** Destructuring request bodies without explicit field picking/omitting can lead to privilege escalation if sensitive columns (like role, permissions, status) are included in the SQL `INSERT` or `UPDATE` statements.
**Prevention:** Never blindly pass user-controlled input into database models. Always filter or strictly define which fields can be updated by the client. For roles and status, hardcode defaults during initial insertion.

## 2024-05-18 - Plaintext Password Storage
**Vulnerability:** The application was storing and transmitting passwords in plaintext, and using insecure string comparison (`password !== rows[0].password`) which allows timing attacks and severely impacts database compromise severity.
**Learning:** When migrating a legacy system, you might encounter plaintext passwords. Implementing secure hashing (like PBKDF2) is crucial, but you must accommodate existing users. A hybrid check where legacy plaintext passwords are automatically upgraded upon their next successful login is an effective migration strategy.
**Prevention:** Always hash passwords upon registration using robust, computationally expensive algorithms (e.g., PBKDF2, bcrypt, Argon2). Use `crypto.timingSafeEqual` for comparisons to prevent timing attacks. Provide a transparent upgrade path for legacy insecure authentication data.
