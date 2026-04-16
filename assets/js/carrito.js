// Carga el carrito desde localStorage (persiste entre páginas)
function obtenerCarrito() {
  return JSON.parse(localStorage.getItem('carrito')) || [];
}

// Guarda el carrito en localStorage
function guardarCarrito(carrito) {
  localStorage.setItem('carrito', JSON.stringify(carrito));
}

// Formatea números como precio chileno: 6490 → "$6.490"
function formatearPrecio(numero) {
  return '$' + numero.toLocaleString('es-CL');
}

// Actualiza el contador rojo del botón flotante
function actualizarContador() {
  const carrito = obtenerCarrito();
  const total = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const contador = document.getElementById('contadorCarrito');
  if (contador) contador.textContent = total;
}

// Renderiza los productos dentro del panel offcanvas
function renderizarCarrito() {
  const carrito = obtenerCarrito();
  const lista = document.getElementById('listaCarrito');
  const totalEl = document.getElementById('totalCarrito');
  if (!lista) return;

  if (carrito.length === 0) {
    lista.innerHTML = '<p class="text-muted text-center mt-4">Tu carrito está vacío.</p>';
    if (totalEl) totalEl.textContent = '$0';
    return;
  }

  let total = 0;
  lista.innerHTML = carrito.map((item, index) => {
    total += item.precio * item.cantidad;
    return `
      <div class="d-flex align-items-center gap-2 mb-3">
        <img src="${item.img}" style="width:55px; height:55px; object-fit:cover; border-radius:6px;">
        <div class="flex-grow-1">
          <p class="mb-0 small fw-bold">${item.nombre}</p>
          <p class="mb-0 small text-muted">${formatearPrecio(item.precio)} x ${item.cantidad}</p>
        </div>
        <button class="btn btn-sm btn-outline-danger" onclick="eliminarProducto(${index})">
          <i class="fa-solid fa-trash"></i>
        </button>
      </div>`;
  }).join('');

  if (totalEl) totalEl.textContent = formatearPrecio(total);
}

// Agrega un producto al carrito (o suma cantidad si ya existe)
function agregarProducto(nombre, precio, img) {
  const carrito = obtenerCarrito();
  const existente = carrito.find(item => item.nombre === nombre);
  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ nombre, precio: parseInt(precio), img, cantidad: 1 });
  }
  guardarCarrito(carrito);
  actualizarContador();
  renderizarCarrito();
}

// Elimina un producto por su índice
function eliminarProducto(index) {
  const carrito = obtenerCarrito();
  carrito.splice(index, 1);
  guardarCarrito(carrito);
  actualizarContador();
  renderizarCarrito();
  renderizarCheckout();
}

// Renderiza el resumen en cart.html
function renderizarCheckout() {
  const carrito = obtenerCarrito();
  const contenedor = document.getElementById('resumenProductos');
  const subtotalEl = document.getElementById('subtotal');
  const totalEl = document.getElementById('totalCheckout');
  if (!contenedor) return;

  if (carrito.length === 0) {
    contenedor.innerHTML = '<p class="text-muted">No hay productos en el carrito. <a href="index.html">Volver a la tienda</a></p>';
    if (subtotalEl) subtotalEl.textContent = '$0';
    if (totalEl) totalEl.textContent = '$0';
    return;
  }

  let total = 0;
  contenedor.innerHTML = carrito.map((item, index) => {
    total += item.precio * item.cantidad;
    return `
      <div class="card mb-3" style="background-color:#1a1a1a; border-color:#444;">
        <div class="card-body d-flex align-items-center gap-3 text-white">
          <img src="${item.img}" style="width:80px; height:80px; object-fit:cover; border-radius:8px;">
          <div class="flex-grow-1">
            <h6 class="mb-1">${item.nombre}</h6>
            <p class="mb-0 text-muted small">Precio unitario: ${formatearPrecio(item.precio)}</p>
            <p class="mb-0 text-muted small">Cantidad: ${item.cantidad}</p>
          </div>
          <div class="text-end">
            <p class="fw-bold mb-2">${formatearPrecio(item.precio * item.cantidad)}</p>
            <button class="btn btn-sm btn-outline-danger" onclick="eliminarProducto(${index})">
              <i class="fa-solid fa-trash"></i>
            </button>
          </div>
        </div>
      </div>`;
  }).join('');

  if (subtotalEl) subtotalEl.textContent = formatearPrecio(total);
  if (totalEl) totalEl.textContent = formatearPrecio(total);
}

// ─── Event listeners ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  actualizarContador();
  renderizarCarrito();
  renderizarCheckout();

  // Escucha los botones "Agregar al carrito" de index.html
  document.querySelectorAll('.btnAgregar').forEach(btn => {
    btn.addEventListener('click', () => {
      agregarProducto(
        btn.dataset.nombre,
        btn.dataset.precio,
        btn.dataset.img
      );
    });
  });
});