const test = require('node:test');
const assert = require('node:assert');
const { app, pool } = require('./api/api.js');

test('Test login hash handling', async (t) => {
    let queryMock = t.mock.method(pool, 'query', async (q, params) => {
        if (q.includes('SELECT id, nama_lengkap')) {
            return { rows: [{ id: 1, is_active: 1, password: 'abc' }] };
        }
        if (q.includes('UPDATE users SET password')) {
            return { rowCount: 1 };
        }
        return { rows: [] };
    });

    const server = app.listen(0);
    const port = server.address().port;

    try {
        const res = await fetch(`http://localhost:${port}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nik: '123', password: 'abc' })
        });
        const json = await res.json();
        assert.strictEqual(json.success, true);
    } finally {
        server.close();
    }
});
