const productGrid = document.querySelector("#productGrid");
const productSearch = document.querySelector("#productSearch");
const shiftSelect = document.querySelector("#shiftSelect");
const shiftHint = document.querySelector("#shiftHint");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const saleTotal = document.querySelector("#saleTotal");
const submitSale = document.querySelector("#submitSale");
const salesNotice = document.querySelector("#salesNotice");
const paymentSelect = document.querySelector("#paymentSelect");

let products = [];
let cart = new Map();
let shifts = [];

function money(value) {
  return new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(Number(value));
}

function showNotice(message, type = "success") {
  salesNotice.textContent = message;
  salesNotice.classList.toggle("error", type === "error");
  salesNotice.hidden = false;
  salesNotice.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function getJson(url) {
  const response = await fetch(url);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "No se pudo consultar el servidor.");
  return body;
}

function renderProducts() {
  const filter = productSearch.value.trim().toLocaleLowerCase("es");
  const visible = products.filter((product) => product.nombre_producto.toLocaleLowerCase("es").includes(filter));
  productGrid.replaceChildren();

  if (!visible.length) {
    const empty = document.createElement("div");
    empty.className = "catalog-empty";
    empty.textContent = products.length ? "No encontramos productos con ese nombre." : "Todavía no hay productos para vender.";
    productGrid.append(empty);
    return;
  }

  visible.forEach((product, index) => {
    const stock = Number(product.stock_actual);
    const card = document.createElement("article");
    card.className = `product-card${stock < 1 ? " out-of-stock" : ""}`;
    const visual = document.createElement("div");
    visual.className = "product-visual";
    const productImage = document.createElement("img");
    productImage.src = `assets/images/productos/producto-${product.id_producto}.jpg`;
    productImage.alt = product.nombre_producto;
    productImage.loading = "lazy";
    productImage.addEventListener("error", () => productImage.remove());
    visual.append(productImage);
    const meta = document.createElement("div");
    meta.className = "product-meta";
    meta.innerHTML = `<span>PRODUCTO</span><b>#${String(product.id_producto).padStart(2, "0")}</b>`;
    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.nombre_producto;
    const bottom = document.createElement("div");
    bottom.className = "product-bottom";
    const info = document.createElement("div");
    info.innerHTML = `<div class="product-price">${money(product.precio_venta)}</div><div class="stock-label">Stock: ${stock}</div>`;
    const add = document.createElement("button");
    add.className = "add-product";
    add.type = "button";
    add.textContent = "+";
    add.setAttribute("aria-label", `Agregar ${product.nombre_producto}`);
    add.disabled = stock < 1 || !shifts.length;
    add.addEventListener("click", () => addToCart(product));
    bottom.append(info, add);
    card.append(visual, meta, name, bottom);
    productGrid.append(card);
  });
}

function addToCart(product) {
  const current = cart.get(Number(product.id_producto));
  if (current) current.cantidad = Math.min(current.cantidad + 1, Number(product.stock_actual));
  else cart.set(Number(product.id_producto), { producto: product, cantidad: 1 });
  renderCart();
}

function renderCart() {
  cartItems.replaceChildren();
  let units = 0;
  let total = 0;
  if (!cart.size) {
    const empty = document.createElement("div");
    empty.className = "cart-empty";
    empty.innerHTML = "Aún no agregas productos.<br><span>Elige algo del catálogo.</span>";
    cartItems.append(empty);
  }

  cart.forEach(({ producto, cantidad }, id) => {
    units += cantidad;
    total += Number(producto.precio_venta) * cantidad;
    const row = document.createElement("div");
    row.className = "cart-row";
    const summary = document.createElement("div");
    const name = document.createElement("div");
    name.className = "cart-product-name";
    name.textContent = producto.nombre_producto;
    const price = document.createElement("div");
    price.className = "cart-product-price";
    price.textContent = `${money(producto.precio_venta)} c/u · ${money(Number(producto.precio_venta) * cantidad)}`;
    summary.append(name, price);
    const controls = document.createElement("div");
    controls.className = "quantity-controls";
    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Reducir ${producto.nombre_producto}`);
    decrease.addEventListener("click", () => changeQuantity(id, -1));
    const qty = document.createElement("span");
    qty.textContent = cantidad;
    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.disabled = cantidad >= Number(producto.stock_actual);
    increase.setAttribute("aria-label", `Aumentar ${producto.nombre_producto}`);
    increase.addEventListener("click", () => changeQuantity(id, 1));
    controls.append(decrease, qty, increase);
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-item";
    remove.textContent = "Quitar";
    remove.addEventListener("click", () => { cart.delete(id); renderCart(); });
    row.append(summary, controls, remove);
    cartItems.append(row);
  });

  cartCount.textContent = units;
  saleTotal.textContent = money(total);
  submitSale.disabled = !cart.size || !shiftSelect.value;
}

function changeQuantity(id, delta) {
  const item = cart.get(id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad < 1) cart.delete(id);
  if (item.cantidad > Number(item.producto.stock_actual)) item.cantidad = Number(item.producto.stock_actual);
  renderCart();
}

async function loadProducts() {
  try {
    products = await getJson("/api/productos");
    renderProducts();
  } catch (error) {
    productGrid.replaceChildren();
    const message = document.createElement("div");
    message.className = "catalog-empty";
    message.textContent = error.message;
    productGrid.append(message);
  }
}

async function loadShifts() {
  try {
    const allShifts = await getJson("/api/turnos-caja");
    shifts = allShifts.filter((shift) => shift.hora_cierre === null || shift.hora_cierre === "");
    shiftSelect.replaceChildren();
    if (!shifts.length) {
      shiftSelect.add(new Option("No hay turno abierto", ""));
      shiftHint.textContent = "Abre un turno de caja para habilitar las ventas.";
    } else {
      shifts.forEach((shift) => shiftSelect.add(new Option(`Turno #${shift.id_turno} · Apertura ${String(shift.hora_apertura).slice(0, 5)}`, shift.id_turno)));
      shiftHint.textContent = "La venta se asociará al turno activo.";
    }
    renderProducts();
    renderCart();
  } catch (error) {
    shiftSelect.replaceChildren(new Option("No se pudo cargar el turno", ""));
    shiftHint.textContent = error.message;
  }
}

async function submitCurrentSale() {
  if (!cart.size || !shiftSelect.value) return;
  submitSale.disabled = true;
  submitSale.querySelector("span").textContent = "Registrando…";
  try {
    const sale = await fetch("/api/ventas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_turno: Number(shiftSelect.value),
        metodo_pago: paymentSelect.value,
        detalles: [...cart.entries()].map(([id_producto, item]) => ({ id_producto, cantidad: item.cantidad }))
      })
    });
    const result = await sale.json();
    if (!sale.ok) throw new Error(result.error || "No se pudo registrar la venta.");
    cart.clear();
    showNotice(`Venta #${result.id_venta} registrada. Se actualizó el stock de los productos.`, "success");
    await Promise.all([loadProducts(), loadShifts()]);
    renderCart();
  } catch (error) {
    showNotice(error.message, "error");
    submitSale.disabled = false;
  } finally {
    submitSale.querySelector("span").textContent = "Registrar venta";
    renderCart();
  }
}

productSearch.addEventListener("input", renderProducts);
shiftSelect.addEventListener("change", () => { renderProducts(); renderCart(); });
submitSale.addEventListener("click", submitCurrentSale);

renderCart();
Promise.all([loadProducts(), loadShifts()]);
