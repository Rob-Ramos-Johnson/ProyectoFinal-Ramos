// DOM referencias
const menuList = document.getElementById("menu-list");
const orderList = document.getElementById("order-list");
const subtotalEl = document.getElementById("subtotal");
const tipEl = document.getElementById("tip");
const totalEl = document.getElementById("total");
const payBtn = document.getElementById("pay-btn");
const messageEl = document.getElementById("message");
const clearBtn = document.getElementById("clear-btn");

// Estado del carrito
let cart = JSON.parse(localStorage.getItem("pedidoRestaurante")) || [];
let menu = [];

// Guardar carrito
function saveCart() {
  localStorage.setItem("pedidoRestaurante", JSON.stringify(cart));
}

// Cargar productos desde JSON
async function loadMenu() {
  try {
    const response = await fetch('data/productos.json');
    menu = await response.json();
    renderMenu();
  } catch (error) {
    console.error("Error cargando el menú:", error);
    menuList.innerHTML = "<li>Error cargando el menú</li>";
  }
}

// Renderizar menú
function renderMenu() {
  menuList.innerHTML = "";
  menu.forEach(producto => {
    const li = document.createElement("li");

    const img = document.createElement("img");
    img.src = producto.imagen;
    img.alt = producto.nombre;

    li.appendChild(img);
    li.appendChild(document.createTextNode(`${producto.nombre} - ${producto.precio.toLocaleString('es-AR', { style:'currency', currency:'ARS', minimumFractionDigits:0 })}`));

    const btnAgregar = document.createElement("button");
    btnAgregar.textContent = "Agregar";
    btnAgregar.addEventListener("click", () => addToCart(producto.id));

    li.appendChild(btnAgregar);
    menuList.appendChild(li);
  });
}

// Agregar al carrito
function addToCart(id) {
  const producto = menu.find(item => item.id === id);
  if (!producto) return;

  const enCarrito = cart.find(item => item.id === id);
  if (enCarrito) {
    enCarrito.quantity++;
  } else {
    cart.push({...producto, quantity:1});
  }

  saveCart();
  renderCart();
  updateCartSummary();
}

// Quitar del carrito
function removeFromCart(id) {
  const index = cart.findIndex(item => item.id === id);
  if (index === -1) return;

  if (cart[index].quantity > 1) {
    cart[index].quantity--;
  } else {
    cart.splice(index, 1);
  }

  saveCart();
  renderCart();
  updateCartSummary();
}

// Renderizar carrito
function renderCart() {
  orderList.innerHTML = "";
  if(cart.length === 0) {
    orderList.innerHTML = "<li>Tu carrito está vacío.</li>";
    subtotalEl.textContent = "$0";
    tipEl.textContent = "$0";
    totalEl.textContent = "$0";
    return;
  }

  cart.forEach(item => {
    const li = document.createElement("li");
    const totalProducto = item.precio * item.quantity;
    li.textContent = `${item.nombre} x${item.quantity} - ${totalProducto.toLocaleString('es-AR',{style:'currency',currency:'ARS',minimumFractionDigits:0})}`;

    const btnAgregar = document.createElement("button");
    btnAgregar.textContent = "+";
    btnAgregar.classList.add("btn-agregar");
    btnAgregar.addEventListener("click", () => {
      item.quantity++;
      saveCart();
      renderCart();
      updateCartSummary();
    });

    const btnQuitar = document.createElement("button");
    btnQuitar.textContent = "-";
    btnQuitar.classList.add("btn-quitar");
    btnQuitar.addEventListener("click", () => removeFromCart(item.id));

    li.appendChild(btnAgregar);
    li.appendChild(btnQuitar);
    orderList.appendChild(li);
  });
}

// Resumen de carrito
function updateCartSummary() {
  const subtotal = cart.reduce((acc, item) => acc + item.precio * item.quantity, 0);
  const tip = Math.round(subtotal * 0.10);
  const total = subtotal + tip;

  subtotalEl.textContent = subtotal.toLocaleString('es-AR',{style:'currency',currency:'ARS',minimumFractionDigits:0});
  tipEl.textContent = tip.toLocaleString('es-AR',{style:'currency',currency:'ARS',minimumFractionDigits:0});
  totalEl.textContent = total.toLocaleString('es-AR',{style:'currency',currency:'ARS',minimumFractionDigits:0});
}

// Pagar pedido con SweetAlert2
payBtn.addEventListener("click", () => {
  if(cart.length===0){
    Swal.fire({icon:'error', title:'Oops...', text:'No hay productos en el carrito para pagar!'});
    return;
  }

  Swal.fire({
    icon:'success',
    title:'¡Gracias por su compra!',
    text:`Total a pagar: ${totalEl.textContent}`,
    confirmButtonText:'Aceptar'
  });

  cart=[];
  saveCart();
  renderCart();
  updateCartSummary();
});

// Limpiar carrito
clearBtn.addEventListener("click", () => {
  cart=[];
  saveCart();
  renderCart();
  updateCartSummary();
});

// Inicializar
loadMenu();
renderCart();
updateCartSummary();
