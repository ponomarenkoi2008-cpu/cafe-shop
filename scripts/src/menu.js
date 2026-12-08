const pool = require('./db');

/**
 * Возвращает актуальное меню кофейни из представления v_menu_client.
 * @returns {Promise<Array<Object>>} Массив позиций меню.
 */
async function getMenu() {
  const [rows] = await pool.query('SELECT * FROM v_menu_client');
  return rows;
}

/**
 * Регистрирует новый заказ через хранимую процедуру sp_create_order.
 * @param {string} orderType Тип обслуживания ("В зале" или "На вынос").
 * @returns {Promise<number>} Идентификатор созданного заказа.
 */
async function createOrder(orderType) {
  await pool.query('SET @new_id = 0');
  await pool.query('CALL sp_create_order(?, @new_id)', [orderType]);
  const [result] = await pool.query('SELECT @new_id AS new_order_id');
  return result[0].new_order_id;
}

/**
 * Возвращает аналитический отчёт по продажам из представления v_category_sales_stats.
 * @returns {Promise<Array<Object>>} Статистика продаж по категориям.
 */
async function getSalesStats() {
  const [rows] = await pool.query('SELECT * FROM v_category_sales_stats');
  return rows;
}

module.exports = { getMenu, createOrder, getSalesStats };
