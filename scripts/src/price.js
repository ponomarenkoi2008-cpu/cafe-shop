const DISCOUNT_PERCENT = 10;
const PERCENT_BASE = 100;
const CENTS_PER_UNIT = 100;

function roundMoney(value) {
  return Math.round(value * CENTS_PER_UNIT) / CENTS_PER_UNIT;
}

function toPrice(value) {
  const price = Number(value);
  if (!Number.isFinite(price)) {
    throw new TypeError('Некорректная цена: ' + value);
  }
  return price;
}

function toQuantity(value) {
  const quantity = Number(value);
  return Number.isFinite(quantity) ? quantity : 0;
}

function applyDiscount(total, percent) {
  const rate = Number(percent);
  if (!Number.isFinite(rate) || rate <= 0) {
    return roundMoney(total);
  }
  return roundMoney(total * (1 - rate / PERCENT_BASE));
}

function calculateTotal(items) {
  if (!Array.isArray(items)) {
    throw new TypeError('items должен быть массивом');
  }
  let total = 0;
  for (const item of items) {
    const quantity = toQuantity(item.quantity);
    if (quantity <= 0) {
      continue;
    }
    total += toPrice(item.price) * quantity;
  }
  if (total <= 0) {
    return 0;
  }
  return applyDiscount(total, DISCOUNT_PERCENT);
}

module.exports = { calculateTotal, applyDiscount };
