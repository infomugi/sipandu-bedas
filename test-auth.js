const crypto = require('node:crypto');
const util = require('node:util');

const pbkdf2Async = util.promisify(crypto.pbkdf2);

const HASH_CONFIG = {
    saltBytes: 32,
    iterations: 210000,
    hashBytes: 64,
    digest: 'sha512'
};

async function hashPassword(password) {
    const salt = crypto.randomBytes(HASH_CONFIG.saltBytes).toString('hex');
    const hash = await pbkdf2Async(password, salt, HASH_CONFIG.iterations, HASH_CONFIG.hashBytes, HASH_CONFIG.digest);
    return `${salt}:${HASH_CONFIG.iterations}:${hash.toString('hex')}`;
}

async function verifyPassword(password, storedHash) {
    const parts = storedHash.split(':');

    // Legacy plaintext upgrade check (if it doesn't have 3 parts, it's plaintext)
    if (parts.length !== 3) {
        return password === storedHash;
    }

    const [salt, iterationsStr, hash] = parts;
    const iterations = parseInt(iterationsStr, 10);
    const hashBuffer = Buffer.from(hash, 'hex');

    const derivedHash = await pbkdf2Async(password, salt, iterations, HASH_CONFIG.hashBytes, HASH_CONFIG.digest);

    if (derivedHash.length !== hashBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(hashBuffer, derivedHash);
}

async function runTests() {
    console.log("Running authentication tests...");

    // Test 1: Hashing and Verification
    const password = "mySecurePassword123!";
    const hash = await hashPassword(password);
    console.log(`Hash generated: ${hash.substring(0, 50)}...`);

    const isMatch1 = await verifyPassword(password, hash);
    console.log(`Test 1 (Valid Password): ${isMatch1 ? 'PASS' : 'FAIL'}`);

    const isMatch2 = await verifyPassword("wrongpassword", hash);
    console.log(`Test 2 (Invalid Password): ${!isMatch2 ? 'PASS' : 'FAIL'}`);

    // Test 3: Legacy Plaintext
    const legacyPlaintext = "oldPlaintextPassword";
    const isMatch3 = await verifyPassword("oldPlaintextPassword", legacyPlaintext);
    console.log(`Test 3 (Legacy Plaintext Valid): ${isMatch3 ? 'PASS' : 'FAIL'}`);

    const isMatch4 = await verifyPassword("wrong", legacyPlaintext);
    console.log(`Test 4 (Legacy Plaintext Invalid): ${!isMatch4 ? 'PASS' : 'FAIL'}`);

    if (isMatch1 && !isMatch2 && isMatch3 && !isMatch4) {
        console.log("All tests PASSED.");
    } else {
        console.log("Some tests FAILED.");
    }
}

runTests();
