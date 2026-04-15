const { test } = require('node:test');
const assert = require('node:assert');
const { app, pool } = require('./api');

test('GET /api/keluarga/:id fetching details and members concurrently', async (t) => {
    t.mock.method(pool, 'query', async (query, params) => {
        if (query.includes('FROM keluarga')) {
            return { rows: [{ id: params[0], no_kk: '123456789' }] };
        }
        if (query.includes('FROM anggota_keluarga')) {
            return { rows: [{ id: 1, nama_lengkap: 'John Doe', keluarga_id: params[0] }] };
        }
        return { rows: [] };
    });

    let port;
    const server = app.listen(0, () => {
        port = server.address().port;
    });

    // Wait for the server to be listening
    await new Promise(resolve => server.on('listening', resolve));

    const response = await fetch(`http://localhost:${port}/api/keluarga/123`);
    const data = await response.json();

    assert.strictEqual(response.status, 200, 'Expected status 200');
    assert.strictEqual(data.data.id, '123', 'Expected keluarga id to be 123');
    assert.strictEqual(data.data.no_kk, '123456789', 'Expected no_kk to be 123456789');
    assert.strictEqual(Array.isArray(data.data.anggota), true, 'Expected anggota to be an array');
    assert.strictEqual(data.data.anggota.length, 1, 'Expected 1 anggota');
    assert.strictEqual(data.data.anggota[0].nama_lengkap, 'John Doe', 'Expected nama_lengkap to be John Doe');

    server.close();
});

test('GET /api/keluarga/:id returns 404 if keluarga not found', async (t) => {
    t.mock.method(pool, 'query', async (query, params) => {
        if (query.includes('FROM keluarga')) {
            return { rows: [] };
        }
        if (query.includes('FROM anggota_keluarga')) {
            return { rows: [] };
        }
        return { rows: [] };
    });

    let port;
    const server = app.listen(0, () => {
        port = server.address().port;
    });

    // Wait for the server to be listening
    await new Promise(resolve => server.on('listening', resolve));

    const response = await fetch(`http://localhost:${port}/api/keluarga/999`);
    const data = await response.json();

    assert.strictEqual(response.status, 404, 'Expected status 404');
    assert.strictEqual(data.message, 'Keluarga tidak ditemukan', 'Expected error message for missing keluarga');

    server.close();
});