//
document.addEventListener("DOMContentLoaded", () => {
  // ====== Paneles ======
  const cartIcon = document.getElementById("cart-icon");
  const cart = document.getElementById("cart");
  const closeCart = document.getElementById("close-cart"); // pon id="close-cart" en la X del carrito

  const leftMenuIcon = document.getElementById("left-menu-icon");
  const leftMenu = document.getElementById("left-menu");
  const closeLeftMenu = document.getElementById("close-left-menu");

  // Badge (debe existir en el HTML)
  const cartBadge = document.getElementById("cart-badge");

  const closeAll = () => {
    cart?.classList.remove("cart--open");
    leftMenu?.classList.remove("side-menu--open");
  };

  const toggleCart = () => {
    leftMenu?.classList.remove("side-menu--open");
    cart?.classList.toggle("cart--open");
  };

  const toggleLeftMenu = () => {
    cart?.classList.remove("cart--open");
    leftMenu?.classList.toggle("side-menu--open");
  };

  // Abrir/cerrar carrito
  if (cartIcon && cart) {
    cartIcon.addEventListener("click", (e) => {
      e.preventDefault();
      toggleCart();
    });

    closeCart?.addEventListener("click", () => {
      cart.classList.remove("cart--open");
    });
  }

  // Abrir/cerrar menú
  if (leftMenuIcon && leftMenu) {
    leftMenuIcon.addEventListener("click", (e) => {
      e.preventDefault();
      toggleLeftMenu();
    });

    closeLeftMenu?.addEventListener("click", () => {
      leftMenu.classList.remove("side-menu--open");
    });
  }

  // Click afuera cierra ambos
  document.addEventListener("click", (e) => {
    const clickedCartIcon = e.target.closest("#cart-icon");
    const clickedMenuIcon = e.target.closest("#left-menu-icon");

    const clickedInsideCart = cart?.contains(e.target);
    const clickedInsideMenu = leftMenu?.contains(e.target);

    if (!clickedCartIcon && !clickedMenuIcon && !clickedInsideCart && !clickedInsideMenu) {
      closeAll();
    }
  });

  // ESC cierra ambos
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  // ====== Carrito (estado y render) ======
  const cartItemsEl = document.getElementById("cart-items");
  const cartTotalEl = document.getElementById("cart-total");

  // memoria del carrito: { id: {id, name, price, img, qty} }
  const cartState = {};

  const money = (n) =>
    n.toLocaleString("es-MX", { style: "currency", currency: "MXN" });

  function updateCartBadge() {
    if (!cartBadge) return;

    const totalQty = Object.values(cartState).reduce((acc, item) => acc + item.qty, 0);

    if (totalQty > 0) {
      cartBadge.textContent = totalQty;
      cartBadge.style.display = "flex";
    } else {
      cartBadge.style.display = "none";
    }
  }

  function renderCart() {
    if (!cartItemsEl) return;

    const items = Object.values(cartState);

    cartItemsEl.innerHTML = items.length
      ? items
          .map(
            (item) => `
            <div class="cart-row" data-id="${item.id}">
              <img class="cart-row__img" src="${item.img}" alt="${item.name}">
              <div class="cart-row__info">
                <p class="cart-row__name">${item.name}</p>
                <p class="cart-row__price">${money(item.price)} x ${item.qty}</p>
                <div class="cart-row__actions">
                  <button class="cart-btn" data-action="dec" type="button">-</button>
                  <span class="cart-row__qty">${item.qty}</span>
                  <button class="cart-btn" data-action="inc" type="button">+</button>
                  <button class="cart-btn cart-btn--danger" data-action="remove" type="button">Eliminar</button>
                </div>
              </div>
            </div>
          `
          )
          .join("")
      : `<p class="cart-empty">Tu carrito está vacío.</p>`;

    const total = items.reduce((acc, it) => acc + it.price * it.qty, 0);
    if (cartTotalEl) cartTotalEl.textContent = money(total);

    updateCartBadge();
  }

  function addToCart(product) {
    const { id, name, price, img } = product;

    if (!cartState[id]) {
      cartState[id] = { id, name, price, img, qty: 1 };
    } else {
      cartState[id].qty += 1;
    }

    renderCart();

    // Abre el carrito al agregar (y cierra menú)
    leftMenu?.classList.remove("side-menu--open");
    cart?.classList.add("cart--open");
  }

  // Click en "Agregar al carrito" (delegación)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-to-cart");
    if (!btn) return;

    // ✅ En tu HTML actual es .product-card (no .products-section)
    const card = btn.closest(".product-card");
    if (!card) return;

    const id = card.dataset.id;
    const name = card.dataset.name;
    const price = Number(card.dataset.price);
    const img = card.dataset.img;

    if (!id || !name || !price || !img) return;

    addToCart({ id, name, price, img });
  });

  // Botones dentro del carrito: +, -, eliminar
  cartItemsEl?.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;

    const row = actionBtn.closest(".cart-row");
    if (!row) return;

    const id = row.dataset.id;
    const action = actionBtn.dataset.action;

    if (!cartState[id]) return;

    if (action === "inc") cartState[id].qty += 1;
    if (action === "dec") cartState[id].qty -= 1;
    if (action === "remove") cartState[id].qty = 0;

    if (cartState[id].qty <= 0) delete cartState[id];

    renderCart();
  });

  // Render inicial
  renderCart();
});
