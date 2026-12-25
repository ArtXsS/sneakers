let products = [];

const load = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};

let cart = load('cart');

const $ = (selector) => document.querySelector(selector);
const formatMoney = (value) => `${Number(value).toLocaleString('ru-RU')} ₽`;

function save() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function renderCard(product) {
  const inCart = cart.some((item) => item.id === product.id);

  return `
    <article class="product-card relative rounded-3xl border border-slate-100 bg-white p-6">
      <img class="aspect-square w-full rounded-2xl object-contain" src="${product.imageUrl}" alt="${product.title}" loading="lazy">
      <p class="mt-3 min-h-12 text-sm">${product.title}</p>
      <div class="mt-4 flex items-end justify-between">
        <div><span class="block text-xs text-slate-400">Цена:</span><b>${formatMoney(product.price)}</b></div>
        <button data-cart="${product.id}" class="rounded-xl p-1 transition hover:bg-slate-100" aria-label="Переключить корзину">
          <img class="h-8 w-8" src="public/${inCart ? 'checked.svg' : 'plus.svg'}" alt="">
        </button>
      </div>
    </article>
  `;
}

function renderProducts() {
  const query = $('#search').value.trim().toLocaleLowerCase('ru');
  const sort = $('#sort').value;
  let visible = products.filter((product) =>
    product.title.toLocaleLowerCase('ru').includes(query),
  );

  visible.sort((a, b) =>
    sort === 'price' ? a.price - b.price
      : sort === '-price' ? b.price - a.price
        : a.title.localeCompare(b.title, 'ru'),
  );

  $('#page-title').textContent = 'Все кроссовки';
  $('#products').innerHTML = visible.map(renderCard).join('');
  $('#empty-state').classList.toggle('hidden', visible.length > 0);
  $('#empty-state').textContent = 'Ничего не найдено.';
}

function renderCart() {
  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);
  $('#header-total').textContent = formatMoney(total);

  if (!cart.length) {
    $('#cart-content').innerHTML = `
      <div class="m-auto text-center">
        <img class="mx-auto h-20 w-20 object-contain" src="public/package-icon.png" alt="">
        <h3 class="mt-4 text-xl font-semibold">Корзина пустая</h3>
        <p class="mt-2 text-sm text-slate-400">Добавьте хотя бы одну пару кроссовок, чтобы сделать заказ</p>
      </div>`;
    return;
  }

  $('#cart-content').innerHTML = `
    <div class="flex-1 space-y-3 overflow-y-auto">
      ${cart.map((item) => `
        <div class="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
          <img class="h-16 w-16 object-contain" src="${item.imageUrl}" alt="">
          <div class="min-w-0 flex-1"><p class="text-sm">${item.title}</p><b>${formatMoney(item.price)}</b></div>
          <button data-remove="${item.id}" class="px-2 text-2xl text-slate-300 hover:text-black" aria-label="Удалить">×</button>
        </div>`).join('')}
    </div>
    <div class="mt-6 space-y-3">
      <div class="flex gap-2"><span>Итого:</span><span class="flex-1 border-b border-dashed"></span><b>${formatMoney(total)}</b></div>
      <div class="flex gap-2"><span>Налог 5%:</span><span class="flex-1 border-b border-dashed"></span><b>${formatMoney(Math.round(total * 0.05))}</b></div>
      <button id="checkout" class="w-full rounded-xl bg-lime-500 py-3 font-semibold text-white transition hover:bg-lime-600">Оформить заказ</button>
    </div>`;
}

function toggleCart(id) {
  const added = cart.some((item) => item.id === id);
  cart = added ? cart.filter((item) => item.id !== id) : [...cart, products[id - 1]];
  save();
  renderCart();
  renderProducts();
}

function setDrawerOpen(open) {
  $('#drawer').classList.toggle('hidden', !open);
  $('#drawer').setAttribute('aria-hidden', String(!open));
  document.body.classList.toggle('overflow-hidden', open);
}

$('#products').addEventListener('click', (event) => {
  const cartButton = event.target.closest('[data-cart]');
  if (cartButton) toggleCart(Number(cartButton.dataset.cart));
});

$('#cart-content').addEventListener('click', (event) => {
  const removeButton = event.target.closest('[data-remove]');
  if (removeButton) toggleCart(Number(removeButton.dataset.remove));

  if (event.target.closest('#checkout')) createOrder();
});

$('#open-cart').addEventListener('click', () => setDrawerOpen(true));
$('#close-cart').addEventListener('click', () => setDrawerOpen(false));
$('#backdrop').addEventListener('click', () => setDrawerOpen(false));
$('#search').addEventListener('input', renderProducts);
$('#sort').addEventListener('change', renderProducts);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setDrawerOpen(false);
});

async function createOrder() {
  const checkoutButton = $('#checkout');
  checkoutButton.disabled = true;
  checkoutButton.textContent = 'Отправляем заказ...';

  try {
    const response = await fetch('sneakers_api.php?action=create_order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart.map((item) => ({ id: item.id, quantity: 1 })),
      }),
    });
    const result = await response.json();

    if (!response.ok) throw new Error(result.error || 'Не удалось оформить заказ.');

    cart = [];
    save();
    renderCart();
    renderProducts();
    $('#cart-content').innerHTML = `
      <div class="m-auto text-center">
        <img class="mx-auto h-20 w-20 object-contain" src="public/order-success-icon.png" alt="">
        <h3 class="mt-4 text-xl font-semibold">Заказ оформлен!</h3>
        <p class="mt-2 text-sm text-slate-400">Номер заказа: ${result.order_id}</p>
      </div>`;
  } catch (error) {
    alert(`${error.message}\nЗапустить PHP и подключение к MySQL`);
    renderCart();
  }
}

async function loadProducts() {
  try {
    const response = await fetch('sneakers_api.php?action=products');
    const result = await response.json();

    if (!response.ok || result.error) {
      throw new Error(result.error || 'Не удалось загрузить каталог.');
    }

    products = result;
    renderProducts();
  } catch (error) {
    $('#products').textContent = `${error.message} Проверьте запуск PHP и подключение к MySQL.`;
  }
}

renderCart();
loadProducts();
