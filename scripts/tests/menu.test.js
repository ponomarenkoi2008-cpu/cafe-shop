jest.mock('../src/db', () => ({ query: jest.fn() }));

const pool = require('../src/db');
const { getMenu, createOrder, getSalesStats } = require('../src/menu');

describe('menu', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('getMenu возвращает позиции меню из базы', async () => {
    const rows = [{ id: 1, name: 'Капучино', price: '180.00', category: 'Кофе' }];
    pool.query.mockResolvedValue([rows]);

    await expect(getMenu()).resolves.toEqual(rows);
    expect(pool.query).toHaveBeenCalledTimes(1);
    expect(pool.query).toHaveBeenCalledWith('SELECT * FROM v_menu_client');
  });

  test('createOrder передаёт тип заказа параметром и возвращает id', async () => {
    pool.query
      .mockResolvedValueOnce([{}])
      .mockResolvedValueOnce([{}])
      .mockResolvedValueOnce([[{ new_order_id: 15 }]]);

    const orderId = await createOrder('В зале');
    expect(orderId).toBe(15);
    expect(pool.query).toHaveBeenNthCalledWith(2, 'CALL sp_create_order(?, @new_id)', ['В зале']);
  });

  test('getSalesStats возвращает статистику продаж', async () => {
    const stats = [{ category: 'Кофе', total_sales: '5400.00' }];
    pool.query.mockResolvedValue([stats]);

    await expect(getSalesStats()).resolves.toEqual(stats);
  });

  test('getMenu пробрасывает ошибку базы данных', async () => {
    pool.query.mockRejectedValue(new Error('ER_NO_SUCH_TABLE'));

    await expect(getMenu()).rejects.toThrow('ER_NO_SUCH_TABLE');
  });
});
