const test = require('node:test');
const assert = require('node:assert/strict');
const { readCart, changeQuantity, totals, filterProducts } = require('./shop');

test('烘焙程度与风味可组合筛选', () => {
  assert.equal(filterProducts('全部', '').length, 6);
  assert.deepEqual(filterProducts('浅烘焙', ' 蜂蜜 ').map(p => p.id), ['dawn']);
  assert.equal(filterProducts('深烘焙', '肯尼亚').length, 0);
});

test('数量增减、移除和按商品价格汇总', () => {
  const cart = {};
  changeQuantity(cart, 'forest', 2);
  changeQuantity(cart, 'dawn', 1);
  assert.deepEqual(totals(cart), { count: 3, amount: 244 });
  changeQuantity(cart, 'forest', -1);
  changeQuantity(cart, 'dawn', -1);
  assert.deepEqual(cart, { forest: 1 });
  assert.deepEqual(totals(cart), { count: 1, amount: 78 });
});

test('恢复购物车并忽略无效数据', () => {
  assert.deepEqual(readCart('{'), {});
  assert.deepEqual(readCart(null), {});
  assert.deepEqual(readCart('{"dawn":1,"tide":500,"other":2,"amber":-3,"forest":1.5}'), { dawn: 1, tide: 99 });
});

test('数量限制在 0 至 99 之间', () => {
  const cart = {};
  changeQuantity(cart, 'dawn', 100);
  assert.equal(cart.dawn, 99);
  changeQuantity(cart, 'dawn', -100);
  assert.deepEqual(cart, {});
});
