const { calculateTotal, applyDiscount } = require('../src/price');

describe('calculateTotal', () => {
  test('пустая корзина даёт 0', () => {
    expect(calculateTotal([])).toBe(0);
  });

  test('считает сумму и применяет скидку 10 %', () => {
    const total = calculateTotal([
      { price: '450.00', quantity: 2 },
      { price: 1200.5, quantity: 1 },
      { price: '899.99', quantity: 1 },
    ]);
    expect(total).toBe(2700.44);
  });

  test.each([
    ['450.00', 2, 810],
    [100, 1, 90],
    ['899.99', 1, 809.99],
    [0.5, 3, 1.35],
  ])('цена %s × %i даёт %s', (price, quantity, expected) => {
    expect(calculateTotal([{ price, quantity }])).toBe(expected);
  });

  test('пропускает позиции с нулевым и отрицательным количеством', () => {
    const total = calculateTotal([
      { price: 100, quantity: 0 },
      { price: 100, quantity: -2 },
      { price: 100, quantity: 2 },
    ]);
    expect(total).toBe(180);
  });

  test('принимает количество строкой', () => {
    expect(calculateTotal([{ price: '450.00', quantity: '2' }])).toBe(810);
  });

  test('пропускает позицию с нечисловым количеством', () => {
    expect(calculateTotal([{ price: 100, quantity: 'много' }])).toBe(0);
  });

  test('выбрасывает TypeError, если передан не массив', () => {
    expect(() => calculateTotal(null)).toThrow(TypeError);
    expect(() => calculateTotal('items')).toThrow('должен быть массивом');
  });

  test('выбрасывает TypeError для цены с запятой', () => {
    expect(() => calculateTotal([{ price: '1 200,50', quantity: 1 }])).toThrow(
      'Некорректная цена: 1 200,50',
    );
  });

  test('выбрасывает TypeError, если цены нет', () => {
    expect(() => calculateTotal([{ quantity: 1 }])).toThrow(TypeError);
  });

  test('округляет результат до копеек', () => {
    expect(calculateTotal([{ price: 0.333, quantity: 1 }])).toBe(0.3);
  });
});

describe('applyDiscount', () => {
  test('10 % от 1000 — это 900', () => {
    expect(applyDiscount(1000, 10)).toBe(900);
  });

  test('нулевая скидка не меняет сумму', () => {
    expect(applyDiscount(1000, 0)).toBe(1000);
  });

  test('отрицательная скидка не увеличивает сумму', () => {
    expect(applyDiscount(1000, -5)).toBe(1000);
  });

  test('нечисловая скидка не меняет сумму', () => {
    expect(applyDiscount(1000, 'abc')).toBe(1000);
  });

  test('скидка 100 % обнуляет сумму', () => {
    expect(applyDiscount(1000, 100)).toBe(0);
  });

  test('округляет до копеек', () => {
    expect(applyDiscount(999.99, 10)).toBe(899.99);
  });
});
