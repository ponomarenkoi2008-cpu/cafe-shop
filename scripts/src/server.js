const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../notpasvord.env') });

const app = require('./app');

const port = Number(process.env.PORT || process.env.APP_PORT) || 3000;

app.listen(port, () => {
  console.log('☕ Сервер автоматизации кофейни успешно запущен.');
  console.log(`📡 URL-адрес локального шлюза API: http://localhost:${port}`);
});
