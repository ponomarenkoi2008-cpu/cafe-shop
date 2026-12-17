const express = require('express');
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const swaggerUi = require('swagger-ui-express');

const { getMenu, createOrder, getSalesStats } = require('./menu');
const { calculateTotal } = require('./price');
const { version } = require('../package.json');

const HTTP_CREATED = 201;
const HTTP_BAD_REQUEST = 400;
const HTTP_NOT_FOUND = 404;
const HTTP_SERVER_ERROR = 500;

const app = express();
app.use(express.json());

const spec = yaml.load(
  fs.readFileSync(path.join(__dirname, '../docs/openapi.yaml'), 'utf8'),
);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

function sendApiError(res, status, message) {
  return res.status(status).json({ success: false, error: message });
}

function sendCartError(res, status, message) {
  return res.status(status).json({ error: message });
}

app.get('/', (req, res) => {
  res.json({
    shop: 'Кубанский Гос. Университет (филиал)',
    message: 'Добро пожаловать в API управления кофейней!',
    categories: ['Кофе', 'Чай', 'Выпечка', 'Десерты'],
  });
});

app.get('/api/menu', async (req, res) => {
  try {
    const menu = await getMenu();
    return res.json({ success: true, menu });
  } catch (error) {
    console.error('[api] GET /api/menu:', error.message);
    return sendApiError(
      res,
      HTTP_SERVER_ERROR,
      'Ошибка СУБД при чтении прейскуранта: ' + error.message,
    );
  }
});

app.get('/api/menu/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(HTTP_BAD_REQUEST).json({ error: 'Invalid id' });
  }
  try {
    const menu = await getMenu();
    const item = menu.find((entry) => Number(entry.id || entry.item_id) === id);
    if (!item) {
      return res.status(HTTP_NOT_FOUND).json({ error: 'Not found' });
    }
    return res.json(item);
  } catch (error) {
    console.error('[api] GET /api/menu/:id:', error.message);
    return sendApiError(res, HTTP_SERVER_ERROR, error.message);
  }
});

app.post('/api/orders', async (req, res) => {
  const { order_type } = req.body;

  if (!order_type) {
    return sendApiError(
      res,
      HTTP_BAD_REQUEST,
      'Ошибка интерфейса: Укажите тип обслуживания ("В зале" или "На вынос")',
    );
  }

  try {
    const newId = await createOrder(order_type);
    return res.status(HTTP_CREATED).json({
      success: true,
      message: '✅ Новая продажа успешно зарегистрирована в СУБД.',
      order_id: newId,
    });
  } catch (error) {
    console.error('[api] POST /api/orders:', error.message);
    return sendApiError(
      res,
      HTTP_BAD_REQUEST,
      'Бизнес-логика СУБД отклонила операцию: ' + error.message,
    );
  }
});

app.post('/cart/total', (req, res) => {
  const items = req.body && req.body.items;
  if (!Array.isArray(items)) {
    return sendCartError(res, HTTP_BAD_REQUEST, 'items должен быть массивом');
  }
  try {
    return res.json({ total: calculateTotal(items) });
  } catch (err) {
    console.error('[api] POST /cart/total:', err.message);
    return sendCartError(res, HTTP_BAD_REQUEST, err.message);
  }
});

app.get('/api/stats', async (req, res) => {
  try {
    const stats = await getSalesStats();
    return res.json({
      success: true,
      report_date: new Date().toISOString().split('T')[0],
      stats,
    });
  } catch (error) {
    console.error('[api] GET /api/stats:', error.message);
    return sendApiError(res, HTTP_SERVER_ERROR, error.message);
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.get('/about', (req, res) => {
  res.send('About Cafe API');
});

app.get('/version', (req, res) => {
  res.json({
    service: 'cafe-automation',
    version,
  });
});

module.exports = app;
