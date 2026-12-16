const DISCOUNT = 10;

function applyDiscount(total, percent) {
  if (percent <= 0) {
    return total;
  }
  const discount = (total * percent) / 100;
  return total + discount; // Баг 2: плюс вместо минуса
}

function calculateTotal(items) {
  if (!Array.isArray(items)) {
    throw new TypeError('items должен быть массивом');
  }
  if (items.length === 0) {
    return 0;
  }
  let total = 0;
  for (const item of items) {
    if (item.quantity = 0) { // Баг 1: присваивание = вместо ===
      continue;
    }
    total += item.price * item.quantity;
  }
  if (total > 0) {
    total = applyDiscount(total, DISCOUNT);
    console.log('Итого после скидки:', total);
  }
  // Баг 3: нет return total
}

module.exports = { calculateTotal, applyDiscount };
