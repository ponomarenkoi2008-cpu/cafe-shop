const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/db');

beforeAll(async () => {
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  const [tables] = await pool.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
  const tableKey = Object.keys(tables[0])[0];
  for (const row of tables) {
    await pool.query(`DELETE FROM \`${row[tableKey]}\``);
  }
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');

  await pool.query("INSERT INTO categories (id, name) VALUES (1, 'Кофе'), (2, 'Выпечка')");
  await pool.query(
    'INSERT INTO menu_items (id, name, price, category_id) VALUES ' +
      "(1, 'Капучино', 180.00, 1), " +
      "(2, 'Латте', 210.00, 1), " +
      "(3, 'Круассан', 140.50, 2)",
  );
});

afterAll(async () => {
  await pool.end();
});

describe('GET /health', () => {
  it('returns 200, JSON and status ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.type).toBe('application/json');
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /api/menu', () => {
  it('returns a JSON array of three menu items', async () => {
    const res = await request(app).get('/api/menu');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/application\/json/);
    expect(res.body.success).toBe(true);
    expect(res.body.menu).toHaveLength(3);
  });
});

describe('GET /api/menu/:id', () => {
  it('returns the menu item by id', async () => {
    const res = await request(app).get('/api/menu/1');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Капучино');
    expect(String(res.body.price)).toBe('180.00');
  });

  it('returns 404 for a missing item', async () => {
    const res = await request(app).get('/api/menu/999');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });

  it('returns 400 for a non-numeric id', async () => {
    const res = await request(app).get('/api/menu/abc');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: 'Invalid id' });
  });

  it('returns 400 for a fractional id', async () => {
    const res = await request(app).get('/api/menu/1.5');
    expect(res.status).toBe(400);
  });
});
