// 每袋 200 g，单价单位为人民币元。
const products = [
  { id: 'dawn', name: '晨光', origin: '埃塞俄比亚', roast: '浅烘焙', notes: '茉莉花 · 佛手柑 · 蜂蜜', price: 88, bag: '#f69253', bg: '#fae7d5' },
  { id: 'forest', name: '松林', origin: '哥伦比亚', roast: '中烘焙', notes: '榛果 · 红糖 · 牛奶巧克力', price: 78, bag: '#749d80', bg: '#e1ece1' },
  { id: 'tide', name: '深海', origin: '印度尼西亚', roast: '深烘焙', notes: '黑巧克力 · 雪松 · 焦糖', price: 82, bag: '#7299ba', bg: '#e0eaf2' },
  { id: 'berry', name: '红莓', origin: '肯尼亚', roast: '浅烘焙', notes: '黑醋栗 · 莓果 · 红茶', price: 98, bag: '#e38a88', bg: '#f8e3e1' },
  { id: 'amber', name: '琥珀', origin: '巴西', roast: '中烘焙', notes: '杏仁 · 可可 · 太妃糖', price: 68, bag: '#e1b353', bg: '#f6edce' },
  { id: 'dusk', name: '暮色', origin: '危地马拉', roast: '深烘焙', notes: '烤坚果 · 黑糖 · 烟熏', price: 76, bag: '#9d91b3', bg: '#ece6f4' }
];

const maxQuantity = 99;

function readCart(raw) {
  const cart = {};
  try {
    const parsed = JSON.parse(raw);
    for (const { id } of products) {
      const qty = parsed?.[id];
      if (Number.isInteger(qty) && qty > 0) cart[id] = Math.min(qty, maxQuantity);
    }
  } catch {
    // 损坏的本地记录按空购物车处理。
  }
  return cart;
}

function changeQuantity(cart, id, delta) {
  if (!products.some(product => product.id === id) || !Number.isInteger(delta)) return;
  const qty = (cart[id] || 0) + delta;
  if (qty <= 0) delete cart[id];
  else cart[id] = Math.min(qty, maxQuantity);
}

function totals(cart) {
  let amount = 0, count = 0;
  for (const { id, price } of products) {
    const qty = cart[id] || 0;
    count += qty;
    amount += qty * price;
  }
  return { amount, count };
}

function filterProducts(roast, query) {
  return products.filter(p => (roast === '全部' || roast === p.roast) &&
    [p.name, p.origin, p.notes].some(field => field.includes(query.trim())));
}

if (typeof module !== 'undefined') {
  module.exports = { readCart, changeQuantity, totals, filterProducts };
}
