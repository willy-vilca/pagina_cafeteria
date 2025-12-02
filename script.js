let user = null;
let order = [];
let history = [];
let selectedProduct = null;

const products = {
  cafes: ["Espresso", "Americano", "Capuccino", "Latte", "Mocha"],
  malteadas: ["Vainilla", "Chocolate", "Fresa", "Oreo"],
  postres: ["Cheesecake", "Brownie", "Muffin", "Tarta de manzana"]
};

const productImages = {
  cafes: {
    "Espresso": "https://upload.wikimedia.org/wikipedia/commons/4/45/A_small_cup_of_coffee.JPG",
    "Americano": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSh8fA5FaCTJoxzXEYR_pozxE8tb8UPZppDlA&s",
    "Capuccino": "https://upload.wikimedia.org/wikipedia/commons/c/c8/Cappuccino_at_Sightglass_Coffee.jpg",
    "Latte": "https://placerydelirio.com/cdn/shop/files/LATTE-REGULAR-FOTOS-WEB-P_D_503x503.jpg?v=1749306244",
    "Mocha": "https://www.starbucksathome.com/pe/sites/default/files/styles/rdp_banner_image/public/2021-05/10032021_CafeMocha_CS-min.png?itok=eUNrd5Z2"
  },
  malteadas: {
    "Vainilla": "https://dgari.com/wp-content/uploads/2024/04/malteada-de-vainilla-y-caramelo.jpg",
    "Chocolate": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTAvlZjNccuIYVTn_TwWCQdvaTnIogNOHrDbQ&s",
    "Fresa": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQRguQP9TENBRMy4a72oapos3v459SYaxzVFQ&s",
    "Oreo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ75pHwc4UVxPhs19qK48ez6kTe2g-nj0-YZw&s"
  },
  postres: {
    "Cheesecake": "https://cdn.recetasderechupete.com/wp-content/uploads/2018/03/Tarta-de-queso-Antonio.jpg",
    "Brownie": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSkxFqvfa839mE0ZrXGxgmyQn6y9Ln8oJSNYQ&s",
    "Muffin": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfKXUV94TUP3pRGT5fFld9Dii0iAfaqiuEww&s",
    "Tarta de manzana": "https://cdn.recetasderechupete.com/wp-content/uploads/2017/03/Tarta-de-manzana-cl%C3%A1sica.jpg"
  }
};

// Cargar datos guardados
function loadData() {
  const savedHistory = JSON.parse(localStorage.getItem('pukuHistory') || '[]');
  history = savedHistory;
  updateHistory();
}

// Guardar datos
function saveData() {
  localStorage.setItem('pukuHistory', JSON.stringify(history));
}

function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  if (!username || !password) {
    alert("Por favor, ingresa nombre y contraseña.");
    return;
  }
  user = { name: username, password };
  document.getElementById("username-display").textContent = username;
  document.getElementById("login-section").classList.add("hidden");
  document.getElementById("main-panel").classList.remove("hidden");
  loadData();
  showSection('orders');
}

function logout() {
  user = null;
  order = [];
  document.getElementById("main-panel").classList.add("hidden");
  document.getElementById("login-section").classList.remove("hidden");
  closeProfile();
}

document.getElementById("profile-btn").addEventListener("click", () => {
  if (user) {
    document.getElementById("profile-username").textContent = user.name;
    document.getElementById("profile-modal").classList.remove("hidden");
  }
});

function closeProfile() {
  document.getElementById("profile-modal").classList.add("hidden");
}

function showSection(section) {
  ["orders", "history", "reservations"].forEach(sec => {
    document.getElementById(`${sec}-section`).classList.add("hidden");
  });
  document.getElementById(`${section}-section`).classList.remove("hidden");
  
  if (section === 'orders') {
    updateOptions(); // Cargar productos al mostrar la sección
  }
  
  if (section === 'history') {
    updateHistory();
  }
}

function updateOptions() {
  const category = document.getElementById("category").value;
  const gallery = document.getElementById("product-gallery");
  
  if (!gallery) return; // Verificar que existe
  
  gallery.innerHTML = "";
  selectedProduct = null;

  products[category].forEach(p => {
    const card = document.createElement("div");
    card.className = "product-card cursor-pointer rounded-xl overflow-hidden border-2 border-gray-200 bg-white";
    
    card.innerHTML = `
      <img src="${productImages[category][p]}" alt="${p}" class="w-full h-32 object-cover">
      <div class="p-3 text-center">
        <p class="font-semibold text-gray-800">${p}</p>
      </div>
    `;

    card.addEventListener("click", () => {
      selectedProduct = p;
      document.querySelectorAll('.product-card').forEach(c => c.classList.remove('selected-product'));
      card.classList.add('selected-product');
    });

    gallery.appendChild(card);
  });

  toggleSize(category);
  
  // Seleccionar automáticamente el primer producto
  if (products[category].length > 0) {
    selectedProduct = products[category][0];
    const firstCard = gallery.querySelector('.product-card');
    if (firstCard) {
      firstCard.classList.add('selected-product');
    }
  }
}

function toggleSize(category) {
  const sizeField = document.getElementById("size");
  if (category === "cafes" || category === "malteadas") {
    sizeField.disabled = false;
    sizeField.value = "Pequeño";
  } else {
    sizeField.disabled = true;
    sizeField.value = "N/A";
  }
}

function addToOrder() {
  const category = document.getElementById("category").value;
  const product = selectedProduct;
  const quantityInput = document.getElementById("quantity");
  const quantity = parseInt(quantityInput.value);
  const size = (category === "cafes" || category === "malteadas") ? document.getElementById("size").value : "N/A";
  const pickupLocation = document.getElementById("pickup-location").value;

  if (!product) {
    alert("Por favor, selecciona un producto.");
    return;
  }
  if (isNaN(quantity) || quantity < 1) {
    alert("Por favor, ingresa una cantidad válida (mayor o igual a 1).");
    quantityInput.focus();
    return;
  }

  const timestamp = new Date().toLocaleString();
  order.push({ category, product, quantity, size, pickupLocation, timestamp });
  updateOrderPreview();
  alert("✓ Producto agregado al pedido.");
}

function updateOrderPreview() {
  const container = document.getElementById("order-preview");
  const locationDisplay = document.getElementById("pickup-location-display");
  container.innerHTML = "";
  
  if (order.length === 0) {
    container.innerHTML = '<p class="text-gray-500 italic">No hay productos en el pedido</p>';
    locationDisplay.innerHTML = '';
    return;
  }

  // Mostrar sede de recogida
  const pickupLocation = order[0].pickupLocation;
  locationDisplay.innerHTML = `
    <div class="flex items-center gap-2">
      <span class="material-icons text-orange-600">location_on</span>
      <span class="font-semibold">Recoger en: ${pickupLocation}</span>
    </div>
  `;

  order.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "flex justify-between items-center bg-gray-50 p-3 rounded-lg";
    div.innerHTML = `
      <span>${item.quantity} x ${item.product} ${item.size !== 'N/A' ? '(' + item.size + ')' : ''}</span>
      <button onclick="removeFromOrder(${index})" class="text-red-600 hover:text-red-800">
        <span class="material-icons">delete</span>
      </button>
    `;
    container.appendChild(div);
  });
}

function removeFromOrder(index) {
  order.splice(index, 1);
  updateOrderPreview();
}

function finalizeOrder() {
  if (order.length === 0) {
    alert("No hay productos en el pedido para finalizar.");
    return;
  }
  
  // Generar código único de pedido
  const orderCode = generateOrderCode();
  const timestamp = new Date().toLocaleString();
  const pickupLocation = order[0].pickupLocation;
  
  history.push({
    type: "Pedido",
    code: orderCode,
    pickupLocation: pickupLocation,
    details: order.map(item => `${item.quantity} x ${item.product} ${item.size !== 'N/A' ? '(' + item.size + ')' : ''}`).join(", "),
    timestamp
  });
  
  order = [];
  updateOrderPreview();
  saveData();
  
  // Mostrar modal con código de pedido
  showOrderCodeModal(orderCode, pickupLocation);
}

// Generar código de pedido único
function generateOrderCode() {
  const prefix = "PK";
  const numbers = Math.floor(1000 + Math.random() * 9000); // 4 dígitos
  const letters = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + 
                  String.fromCharCode(65 + Math.floor(Math.random() * 26)); // 2 letras
  return `${prefix}-${numbers}-${letters}`;
}

// Mostrar modal con código de pedido
function showOrderCodeModal(code, location) {
  const modal = document.getElementById('order-code-modal');
  const codeDisplay = document.getElementById('order-code-display');
  const locationDisplay = document.getElementById('order-location-display');
  codeDisplay.textContent = code;
  locationDisplay.textContent = location;
  modal.classList.remove('hidden');
}

function closeOrderCodeModal() {
  document.getElementById('order-code-modal').classList.add('hidden');
}

function copyOrderCode() {
  const code = document.getElementById('order-code-display').textContent;
  navigator.clipboard.writeText(code).then(() => {
    alert('✓ Código copiado al portapapeles');
  });
}

function makeReservation() {
  const place = document.getElementById("reservation-place").value;
  const date = document.getElementById("reservation-date").value;
  const time = document.getElementById("reservation-time").value;
  const peopleInput = document.getElementById("reservation-people");
  const people = parseInt(peopleInput.value);

  if (!date) {
    alert("Por favor, selecciona una fecha para la reserva.");
    return;
  }
  if (!time) {
    alert("Por favor, selecciona una hora para la reserva.");
    return;
  }
  if (isNaN(people) || people < 1) {
    alert("Por favor, ingresa una cantidad válida de personas (mayor o igual a 1).");
    peopleInput.focus();
    return;
  }

  const timestamp = new Date().toLocaleString();
  history.push({
    type: "Reserva",
    details: `Lugar: ${place}, Personas: ${people}, Fecha: ${date} ${time}`,
    timestamp
  });
  saveData();
  updateHistory();
  alert("✓ Reserva realizada con éxito.");
  
  document.getElementById("reservation-date").value = "";
  document.getElementById("reservation-time").value = "";
  document.getElementById("reservation-people").value = "1";
}

function updateHistory() {
  const container = document.getElementById("history-list");
  container.innerHTML = "";
  
  if (history.length === 0) {
    container.innerHTML = '<p class="text-gray-500 italic">No hay registros en el historial</p>';
    return;
  }

  history.reverse().forEach(item => {
    const div = document.createElement("div");
    div.className = "bg-gray-50 p-4 rounded-lg border-l-4 " + 
                    (item.type === "Pedido" ? "border-green-500" : "border-blue-500");
    div.innerHTML = `
      <div class="flex items-start gap-3">
        <span class="material-icons text-${item.type === "Pedido" ? "green" : "blue"}-600">
          ${item.type === "Pedido" ? "shopping_bag" : "event"}
        </span>
        <div class="flex-1">
          <p class="font-semibold text-gray-800">${item.type}</p>
          ${item.code ? `<p class="text-orange-700 font-bold text-lg mb-1">Código: ${item.code}</p>` : ''}
          ${item.pickupLocation ? `
            <div class="flex items-center gap-1 mb-1">
              <span class="material-icons text-sm text-blue-600">location_on</span>
              <p class="text-blue-700 font-semibold text-sm">Sede: ${item.pickupLocation}</p>
            </div>
          ` : ''}
          <p class="text-gray-600 text-sm">${item.details}</p>
          <p class="text-gray-400 text-xs mt-1">${item.timestamp}</p>
        </div>
      </div>
    `;
    container.appendChild(div);
  });
  history.reverse();
}

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
  updateOptions();
});