const $ = selector => document.querySelector(selector);
const storageKey = 'daily-roast.cart.v1';
let cart = {};
let roast = '全部';
let noticeTimer;
try {
  cart = readCart(localStorage.getItem(storageKey));
} catch {
  // 浏览器禁用存储时，购物车仍可在本页使用。
}

function bag(p) {
  return `<svg class="bag" viewBox="0 0 180 220" aria-hidden="true">
    <path fill="${p.bag}" d="M24 8h132l-3 33 10 148-8 23H22l-6-22 11-149z"/>
    <path fill="#142f2630" d="m153 41 10 148-8 23-11-12zM16 190l6 22h133l-11-12H33z"/>
    <path d="M25 19h130M26 34h128M26 38h128" stroke="#112e243d" stroke-width="2"/>
    <path d="M27 41 16 190l17 10z" fill="#ffffff30"/>
    <rect x="42" y="63" width="94" height="112" rx="2" fill="#fff9e9"/>
    <g text-anchor="middle" fill="#173c32" font-family="Arial, sans-serif" font-weight="bold">
      <text x="89" y="82" font-size="10" letter-spacing="1">DAILY ROAST</text>
      <circle cx="89" cy="111" r="19" fill="${p.bag}"/>
      <path d="M49 124q17-26 40-9t40-7v22H49z" fill="#557764"/>
      <path d="M49 111q16 15 42 6t38 6v10H49z"/>
      <text x="89" y="153" font-size="14" letter-spacing="2">${p.name}</text>
      <text x="89" y="166" font-size="7" letter-spacing="1">${p.id.toUpperCase()} / 200g</text>
    </g>
  </svg>`;
}

function renderProducts() {
  const list = filterProducts(roast, $('#search').value);
  $('#products').innerHTML = list.map(p => `
    <article>
      <div class="photo" style="background:${p.bg}">${bag(p)}<span>${p.roast}</span></div>
      <h3>${p.name} · ${p.origin}</h3>
      <p>${p.notes}</p>
      <div class="bar">
        <strong>¥${p.price} <small>/ 200g</small></strong>
        <button class="add" data-id="${p.id}" aria-label="将${p.name}加入购物车">＋ 加购</button>
      </div>
    </article>`).join('') || '<p>没有匹配的咖啡豆，试试其他关键词或烘焙程度。</p>';
}

function save() {
  $('#count').textContent = totals(cart).count;
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch {
    // 本地存储不可用时保留内存中的变更。
  }
}

function renderCart() {
  const { amount, count } = totals(cart);
  $('#title').textContent = '购物车';
  $('#items').innerHTML = products.filter(p => cart[p.id]).map(p => `
    <div class="row">
      ${bag(p)}
      <div>
        <b>${p.name} · ${p.origin}</b>
        <div class="quantity">
          <button data-id="${p.id}" data-step="-1" aria-label="减少一袋${p.name}">−</button>
          ${cart[p.id]}
          <button data-id="${p.id}" data-step="1" aria-label="增加一袋${p.name}" ${cart[p.id] >= maxQuantity ? 'disabled' : ''}>+</button>
          <button data-id="${p.id}" data-step="-${cart[p.id]}" aria-label="移除${p.name}">移除</button>
        </div>
      </div>
      <b>¥${cart[p.id] * p.price}</b>
    </div>`).join('') || '<p>购物车还是空的，去挑一包咖啡豆吧。</p>';
  $('#summary').innerHTML = count ? `
    <div class="bar">共 ${count} 袋 <strong>合计 ¥${amount}</strong></div>
    <p>仅模拟下单，不收款、不发货。</p>
    <button class="primary" id="checkout">提交模拟订单</button>` : '';
}

$('#feature').innerHTML = bag(products[0]);
$('#count').textContent = totals(cart).count;
for (const label of ['全部', '浅烘焙', '中烘焙', '深烘焙']) {
  const button = document.createElement('button');
  button.textContent = label;
  button.setAttribute('aria-pressed', label === roast);
  button.onclick = () => {
    $('#filters [aria-pressed=true]').setAttribute('aria-pressed', false);
    roast = label;
    button.setAttribute('aria-pressed', true);
    renderProducts();
  };
  $('#filters').append(button);
}
$('#search').oninput = renderProducts;
$('#products').onclick = event => {
  const id = event.target.dataset.id;
  if (!id) return;
  const product = products.find(p => p.id === id);
  $('#notice').textContent = cart[id] === maxQuantity
    ? `每款限购 ${maxQuantity} 袋` : `${product.name} 已加入购物车`;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => $('#notice').textContent = '', 1800);
  changeQuantity(cart, id, 1);
  save();
};
$('#open-cart').onclick = () => {
  renderCart();
  $('dialog').showModal();
};
$('#close').onclick = () => $('dialog').close();
$('#items').onclick = event => {
  const { id, step } = event.target.dataset;
  if (!id) return;
  changeQuantity(cart, id, Number(step));
  save();
  renderCart();
  const next = document.querySelector(`#items [data-id="${id}"][data-step="${step}"]:enabled`);
  (next || $('#close')).focus();
};
$('#summary').onclick = event => {
  if (event.target.id !== 'checkout') return;
  const { amount, count } = totals(cart);
  if (!count) return;
  $('#title').textContent = '模拟下单成功';
  $('#items').innerHTML = `<p>共 ${count} 袋，合计 ¥${amount}。本次体验未产生实际交易。</p>`;
  $('#summary').replaceChildren();
  cart = {};
  save();
  $('#close').focus();
};
renderProducts();
