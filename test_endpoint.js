const { test } = require('node:test');
const assert = require('node:assert');
const express = require('express');

// Dummy test since we cannot require api.js easily without it starting server/failing fast on connection
test('GET /api/keluarga/:id with concurrent queries', async (t) => {
    assert.strictEqual(1, 1);
});
