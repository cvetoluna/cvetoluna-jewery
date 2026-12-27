
const $ = id => document.getElementById(id);

const CART_KEY = 'cvetoluna_cart_v1';
const DELIVERY_PRICE = 4.50;
const FREE_DELIVERY_LIMIT = 30;
const PRODUCTS_PER_PAGE = 30;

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
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// ДОСТАВКА

function getDeliveryPrice() {
  if (cart.length === 0) return 0;
  return getTotal() > FREE_DELIVERY_LIMIT ? 0 : DELIVERY_PRICE;
}

function getFinalTotal() {
  return getTotal() + getDeliveryPrice();
}

// БРОЙ ПРОДУКТИ

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const el = $('floating-count');
  if (el) el.textContent = count;
}

function goToCart() {
  window.location.href = 'cart.html';
}

// ДОБАВЯНЕ В КОЛИЧКАТА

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

// ПОКАЗВАНЕ НА КОЛИЧКАТА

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
        `${item.name} × ${item.quantity} – ${money(item.price * item.quantity)}`;

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove';
      remove.textContent = 'Премахни';
      remove.addEventListener('click', () => removeFromCart(item.id));

      line.append(name, remove);
      container.appendChild(line);
    });
  }

  const subtotal = getTotal();
  const delivery = getDeliveryPrice();

  totalEl.textContent = money(getFinalTotal());

  let summary = $('cart-summary');

  if (!summary) {
    summary = document.createElement('div');
    summary.id = 'cart-summary';

    if (totalEl.parentElement) {
      totalEl.parentElement.insertAdjacentElement('afterend', summary);
    }
  }

  if (summary) {
    summary.innerHTML = `
      <p>Стойност на продуктите: <strong>${money(subtotal)}</strong></p>
      <p>Доставка: <strong>${delivery === 0 ? 'БЕЗПЛАТНА' : money(delivery)}</strong></p>
      <p style="color:#ffd18b;font-weight:bold;">
        Безплатна доставка над 30 евро!
      </p>
    `;
  }

  updateCartCount();
}

// ЗАРЕЖДАНЕ НА ПРОДУКТИТЕ И СТРАНИЦИРАНЕ

function makeProducts() {
  const category = document.body.dataset.category;
  let products = [];

  // ГРИВНИ – 133 МОДЕЛА, НОВИТЕ ПЪРВИ

  if (category === 'bracelets') {
    products = Array.from({ length: 133 }, (_, i) => {
      const n = String(133 - i).padStart(2, '0');

      return {
        id: `g${n}`,
        name: `Гривна – модел ${n}`,
        price: 3,
        image: `./images/grivna${n}.jpg`,
        category: 'Гривни'
      };
    });
  }

  // КОЛИЕТА – 19 МОДЕЛА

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

  // КЛЮЧОДЪРЖАТЕЛИ – 9 МОДЕЛА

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

  // ОБЕЦИ – 27 МОДЕЛА, НОВИТЕ ПЪРВИ

  else if (category === 'earrings') {
    products = Array.from({ length: 27 }, (_, i) => {
      const n = String(27 - i).padStart(2, '0');

      return {
        id: `o${n}`,
        name: `Обеци – модел ${n}`,
        price: 3,
        image: `./images/obeci${n}.jpg`,
        category: 'Обеци'
      };
    });
  }

  // МАРТЕНИЦИ – 11 МОДЕЛА

  else if (category === 'martenitsi') {
    products = Array.from({ length: 11 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');

      return {
        id: `m${n}`,
        name: `Мартеница – модел ${n}`,
        price: 3,
        image: `./images/martenitza${n}.jpg`,
        category: 'Мартеници'
      };
    });
  }

  const target = $('product-list');
  if (!target) return;

  let pagination = $('product-pagination');

  if (!pagination) {
    pagination = document.createElement('div');
    pagination.id = 'product-pagination';
    target.insertAdjacentElement('afterend', pagination);
  }

  if (!$('product-pagination-style')) {
    const style = document.createElement('style');
    style.id = 'product-pagination-style';

    style.textContent = `
      #product-pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-wrap: wrap;
        gap: 9px;
        margin: 30px 0;
        padding: 10px;
      }

      #product-pagination button {
        min-width: 42px;
        padding: 11px 14px;
        border: 1px solid #d9b879;
        border-radius: 8px;
        background: #321b43;
        color: #f8eafa;
        font-weight: bold;
        cursor: pointer;
      }

      #product-pagination button.active {
        background: #d9b879;
        color: #21152b;
      }

      #product-pagination button:disabled {
        opacity: .4;
        cursor: not-allowed;
      }

      #product-pagination .page-info {
        width: 100%;
        text-align: center;
        color: #f8eafa;
        font-size: 14px;
        margin-bottom: 5px;
      }
    `;

    document.head.appendChild(style);
  }

  const totalPages = Math.ceil(products.length / PRODUCTS_PER_PAGE);
  let currentPage = 1;

  function showPage(page) {
    currentPage = page;
    target.innerHTML = '';

    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    const visibleProducts = products.slice(
      start,
      start + PRODUCTS_PER_PAGE
    );

    visibleProducts.forEach(p => {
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
        error.textContent = 'Снимката не е намерена: ' + p.image;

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

      button.addEventListener('click', () => addToCart(p));

      info.append(name, price, button);
      card.append(photo, info);
      target.appendChild(card);
    });

    renderPagination();
  }

  function renderPagination() {
    pagination.innerHTML = '';

    if (totalPages <= 1) return;

    const info = document.createElement('div');
    info.className = 'page-info';
    info.textContent =
      `Страница ${currentPage} от ${totalPages} · Общо ${products.length} артикула`;

    pagination.appendChild(info);

    const previous = document.createElement('button');
    previous.type = 'button';
    previous.textContent = 'Предишна';
    previous.disabled = currentPage === 1;

    previous.addEventListener('click', () => {
      if (currentPage > 1) {
        showPage(currentPage - 1);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    pagination.appendChild(previous);

    for (let i = 1; i <= totalPages; i++) {
      const pageButton = document.createElement('button');
      pageButton.type = 'button';
      pageButton.textContent = i;

      if (i === currentPage) {
        pageButton.className = 'active';
        pageButton.setAttribute('aria-current', 'page');
      }

      pageButton.addEventListener('click', () => {
        showPage(i);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });

      pagination.appendChild(pageButton);
    }

    const next = document.createElement('button');
    next.type = 'button';
    next.textContent = 'Следваща';
    next.disabled = currentPage === totalPages;

    next.addEventListener('click', () => {
      if (currentPage < totalPages) {
        showPage(currentPage + 1);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    pagination.appendChild(next);
  }

  showPage(1);
}

// УГОЛЕМЯВАНЕ НА СНИМКИТЕ

function openImage(src, alt) {
  const modal = $('image-modal');
  const image = $('modal-image');
  const caption = $('modal-caption');

  if (!modal || !image) return;

  image.src = src;
  image.alt = alt;

  if (caption) caption.textContent = alt;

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

// ИЗИСКВАНИ ПОЛЕТА

function setRequiredFields() {
  const ids = [
    'customer-name',
    'customer-email',
    'customer-phone',
    'courier',
    'delivery-type',
    'office-city',
    'office-name',
    'address-city',
    'postal-code',
    'address-street'
  ];

  ids.forEach(id => {
    const field = $(id);
    if (field) field.required = true;
  });

  const notes = $('order-notes');
  if (notes) notes.required = false;

  const style = document.createElement('style');

  style.textContent = `
    #order-form label[for]:not([for="order-notes"])::after {
      content: " *";
      color: #ff7777;
      font-weight: bold;
    }

    .shop-popup-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,.78);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      padding: 20px;
    }

    .shop-popup {
      width: 100%;
      max-width: 390px;
      background: #291a38;
      color: #f8f2fb;
      border: 1px solid #d9b879;
      border-radius: 18px;
      padding: 30px 22px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0,0,0,.5);
    }

    .shop-popup h2 {
      color: #f0d9a8;
      margin: 12px 0;
    }

    .shop-popup p {
      line-height: 1.6;
    }

    .shop-popup button {
      margin-top: 15px;
      padding: 12px 25px;
      border: 0;
      border-radius: 9px;
      background: #d9b879;
      color: #21152b;
      font-weight: bold;
      cursor: pointer;
    }

    .shop-popup-icon {
      font-size: 42px;
    }

    .shop-popup-spinner {
      width: 42px;
      height: 42px;
      border: 4px solid rgba(255,255,255,.2);
      border-top-color: #d9b879;
      border-radius: 50%;
      margin: 0 auto 15px;
      animation: shop-spin .8s linear infinite;
    }

    @keyframes shop-spin {
      to { transform: rotate(360deg); }
    }
  `;

  document.head.appendChild(style);
}

// ИЗСКАЧАЩИ ПРОЗОРЦИ

function showPopup(title, message, type = 'error', closable = true) {
  closePopup();

  const overlay = document.createElement('div');
  overlay.id = 'shop-popup-overlay';
  overlay.className = 'shop-popup-overlay';

  let icon = '⚠️';

  if (type === 'success') icon = '✓';
  if (type === 'loading') icon = '';

  overlay.innerHTML = `
    <div class="shop-popup" role="alertdialog" aria-modal="true">
      ${
        type === 'loading'
          ? '<div class="shop-popup-spinner"></div>'
          : `<div class="shop-popup-icon">${icon}</div>`
      }
      <h2></h2>
      <p></p>
      ${
        closable
          ? '<button type="button" id="shop-popup-close">Затвори</button>'
          : ''
      }
    </div>
  `;

  overlay.querySelector('h2').textContent = title;
  overlay.querySelector('p').textContent = message;

  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  const closeButton = $('shop-popup-close');
  if (closeButton) closeButton.addEventListener('click', closePopup);
}

function closePopup() {
  const popup = $('shop-popup-overlay');
  if (popup) popup.remove();

  document.body.style.overflow = '';
}

// ПРОВЕРКА НА ФОРМАТА

function validateOrderForm(form) {
  const fields = Array.from(
    form.querySelectorAll('input, select, textarea')
  );

  for (const field of fields) {
    if (!field.required || field.disabled) continue;

    if (!field.value.trim()) {
      const label = form.querySelector(`label[for="${field.id}"]`);
      const name = label
        ? label.textContent.replace('*', '').trim()
        : 'Задължително поле';

      showPopup(
        'Липсва информация',
        `Моля, попълнете полето „${name}“.`
      );

      field.focus();
      return false;
    }

    if (!field.checkValidity()) {
      showPopup(
        'Невалидни данни',
        field.type === 'email'
          ? 'Моля, въведете валиден имейл адрес.'
          : 'Моля, проверете въведената информация.'
      );

      field.focus();
      return false;
    }
  }

  return true;
}

// СТАРТИРАНЕ

document.addEventListener('DOMContentLoaded', () => {
  makeProducts();
  renderCart();
  setRequiredFields();

  const close = $('image-modal-close');
  const modal = $('image-modal');

  if (close) {
    close.addEventListener('click', closeImage);
  }

  if (modal) {
    modal.addEventListener('click', event => {
      if (event.target === modal) closeImage();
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
    form.noValidate = true;

    form.addEventListener('submit', async event => {
      event.preventDefault();

      if (cart.length === 0) {
        showPopup(
          'Количката е празна',
          'Добавете поне един продукт, преди да изпратите поръчката.'
        );
        return;
      }

      if (!validateOrderForm(form)) return;

      const details = $('order-details');
      const total = $('order-total');
      const button = form.querySelector('button[type="submit"]');

      if (!details || !total || !button) {
        showPopup(
          'Възникна грешка',
          'Формата не е заредена правилно. Моля, опитайте отново.'
        );
        return;
      }

      details.value =
        cart.map(item =>
          `${item.name} (${item.category}) – ${item.quantity} бр. × ${money(item.price)}`
        ).join('\n') +
        `\nСтойност на продуктите: ${money(getTotal())}` +
        `\nДоставка: ${getDeliveryPrice() === 0 ? 'БЕЗПЛАТНА' : money(getDeliveryPrice())}` +
        `\nКрайна сума: ${money(getFinalTotal())}`;

      total.value = money(getFinalTotal());

      button.disabled = true;
      button.textContent = 'Изпращане...';

      showPopup(
        'Моля, изчакайте',
        'Изпращаме Вашата поръчка. Не затваряйте страницата.',
        'loading',
        false
      );

      try {
        const response = await fetch(
          'https://formsubmit.co/ajax/cvetoluna@gmail.com',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(
              Object.fromEntries(new FormData(form).entries())
            )
          }
        );

        if (!response.ok) {
          throw new Error('Грешка при връзката със системата за поръчки.');
        }

        const result = await response.json();

        if (String(result.success).toLowerCase() !== 'true') {
          throw new Error(result.message || 'Поръчката не беше приета.');
        }

        cart = [];
        saveCart();
        renderCart();
        form.reset();

        showPopup(
          'ПОРЪЧКАТА Е ИЗПРАТЕНА!',
          'Благодарим Ви, че избрахте Цветолуна! ❤️',
          'success'
        );

      } catch (error) {
        showPopup(
          'Поръчката не беше изпратена',
          'Възникна проблем при изпращането. Моля, опитайте отново.'
        );

      } finally {
        button.disabled = false;
        button.textContent = 'Изпрати поръчката';
      }
    });
  }
});
