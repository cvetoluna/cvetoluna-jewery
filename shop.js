
const $ = id => document.getElementById(id);

const CART_KEY = 'cvetoluna_cart_v1';

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch (e) {
    return [];
  }
}

let cart = loadCart();

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function money(value) {
  return Number(value).toFixed(2).replace('.', ',') + ' €';
}

function getTotal() {
  return cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );
}

function updateCartCount() {
  const count = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const el = $('floating-count');

  if (el) el.textContent = count;
}

function goToCart() {
  window.location.href = 'cart.html';
}

function addToCart(product) {
  const found = cart.find(item => item.id === product.id);

  if (found) {
    found.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();

  alert('Добавено в количката: ' + product.name);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);

  saveCart();
  renderCart();
}

function renderCart() {
  const container = $('cart-items');
  const totalEl = $('cart-total');

  if (!container || !totalEl) {
    updateCartCount();
    return;
  }

  container.innerHTML = '';

  if (cart.length === 0) {
    container.textContent = 'Количката е празна.';
  } else {
    cart.forEach(item => {
      const line = document.createElement('div');
      line.className = 'cart-line';

      const name = document.createElement('span');

      name.textContent =
        `${item.name} × ${item.quantity} – ${
          money(item.price * item.quantity)
        }`;

      const remove = document.createElement('button');

      remove.type = 'button';
      remove.className = 'remove';
      remove.textContent = 'Премахни';

      remove.addEventListener('click', () => {
        removeFromCart(item.id);
      });

      line.append(name, remove);
      container.appendChild(line);
    });
  }

  totalEl.textContent = 'Общо: ' + money(getTotal());

  updateCartCount();
}


// ЗАРЕЖДАНЕ НА ПРОДУКТИТЕ

function makeProducts() {
  const category = document.body.dataset.category;

  let products = [];

  // ГРИВНИ

  if (category === 'bracelets') {
    products = Array.from({ length: 104 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');

      return {
        id: `g${n}`,
        name: `Гривна – модел ${n}`,
        price: 3,
        image: `./images/grivna${n}.jpg`,
        category: 'Гривни'
      };
    });
  }

  // КОЛИЕТА

  else if (category === 'necklaces') {
    products = Array.from({ length: 19 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');

      return {
        id: `k${n}`,
        name: `Колие – модел ${n}`,
        price: 3,
        image: `./images/kolie${n}.jpg`,
        category: 'Колиета'
      };
    });
  }

  // КЛЮЧОДЪРЖАТЕЛИ

  else if (category === 'keychains') {
    products = Array.from({ length: 9 }, (_, i) => {
      const n = i + 1;
      const model = String(n).padStart(2, '0');

      return {
        id: `kh${model}`,
        name: `Ключодържател – модел ${model}`,
        price: 3,
        image: `./images/kluchodarjatel${n}.jpg`,
        category: 'Ключодържатели'
      };
    });
  }

  const target = $('product-list');

  if (!target) return;

  products.forEach(p => {
    const card = document.createElement('article');
    card.className = 'card';

    const photo = document.createElement('div');
    photo.className = 'photo';

    const img = document.createElement('img');

    img.src = p.image;
    img.alt = p.name;
    img.loading = 'lazy';

    img.addEventListener('click', function () {
      if (this.naturalWidth > 0) {
        openImage(this.src, this.alt);
      }
    });

    img.onerror = function () {
      this.remove();

      const error = document.createElement('div');
      error.className = 'image-error';
      error.textContent =
        'Снимката не е намерена: ' + p.image;

      photo.appendChild(error);
    };

    photo.appendChild(img);

    const info = document.createElement('div');
    info.className = 'info';

    const name = document.createElement('h3');
    name.textContent = p.name;

    const price = document.createElement('div');
    price.className = 'price';
    price.textContent = money(p.price) + ' / брой';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Добави в количката';

    button.addEventListener('click', () => {
      addToCart(p);
    });

    info.append(name, price, button);
    card.append(photo, info);
    target.appendChild(card);
  });
}


// УГОЛЕМЯВАНЕ НА СНИМКИТЕ

function openImage(src, alt) {
  const modal = $('image-modal');
  const image = $('modal-image');
  const caption = $('modal-caption');

  if (!modal || !image) return;

  image.src = src;
  image.alt = alt;

  caption.textContent = alt;

  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeImage() {
  const modal = $('image-modal');
  const image = $('modal-image');

  if (!modal || !image) return;

  modal.classList.remove('active');
  image.removeAttribute('src');

  document.body.style.overflow = '';
}


// СТАРТИРАНЕ

document.addEventListener('DOMContentLoaded', () => {

  makeProducts();

  renderCart();

  const close = $('image-modal-close');
  const modal = $('image-modal');

  if (close) {
    close.addEventListener('click', closeImage);
  }

  if (modal) {
    modal.addEventListener('click', event => {
      if (event.target === modal) {
        closeImage();
      }
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeImage();
    }
  });

  // ИЗПРАЩАНЕ НА ПОРЪЧКА

  const form = $('order-form');

  if (form) {
    form.addEventListener('submit', event => {

      if (cart.length === 0) {
        event.preventDefault();

        alert('Моля, добави поне един продукт в количката.');

        return;
      }

      $('order-details').value = cart.map(item =>
        `${item.name} (${item.category}) – ${item.quantity} бр. × ${money(item.price)}`
      ).join('\n');

      $('order-total').value = money(getTotal());

    });
  }

});
