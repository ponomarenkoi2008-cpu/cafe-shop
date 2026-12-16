const cart = require('./cart.json');
const { calculateTotal } = require('../src/price');

const total = calculateTotal(cart.items);
console.log('Итого:', total);
