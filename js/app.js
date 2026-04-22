// ============================================================
//  APP.JS — LÓGICA PRINCIPAL
// ============================================================

// ── CONFIGURACIÓN EMAILJS ─────────────────────────────────
const EMAILJS_CONFIG = {
  publicKey:           "ZgvStUPS12LDbAHKt",
  serviceId:           "service_t2ushb8",
  templateCliente:     "template_1zpcmoi",
  templateRestaurante: "template_6207xo4"
};

// ── GOOGLE CALENDAR VÍA APPS SCRIPT ──────────────────────
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz_CALwRRiz35SNccwC0zy4HwHOp3l8q3IsKejtIBT-L0LKMmyK-0V93KCKkJG32nobGA/exec";

// ─────────────────────────────────────────────────────────

// Inicializar EmailJS
(function(){
  emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
})();

// ── NAVEGACIÓN ────────────────────────────────────────────
function showSection(name) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  const target = document.getElementById(name);
  if (target) target.classList.add("active");
  const btn = document.querySelector(`[data-section="${name}"]`);
  if (btn) btn.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
  document.querySelector(".nav-links").classList.remove("open");
}

document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", e => {
    e.preventDefault();
    showSection(btn.dataset.section);
  });
});

document.getElementById("hamburger").addEventListener("click", () => {
  document.querySelector(".nav-links").classList.toggle("open");
});

// ── MENÚ ─────────────────────────────────────────────────
let activeCategory = "entrantes";

function renderMenu(category) {
  const grid = document.getElementById("menu-grid");
  const items = menuData[category] || [];
  grid.innerHTML = items.map(item => `
    <div class="menu-card">
      <div class="menu-card-info">
        <h3>${item.nombre}</h3>
        <p>${item.descripcion}</p>
        <span class="tag">${item.tag}</span>
      </div>
      <div class="menu-price">${item.precio}</div>
    </div>
  `).join("");
}

document.querySelectorAll(".menu-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".menu-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    activeCategory = tab.dataset.cat;
    renderMenu(activeCategory);
  });
});

renderMenu(activeCategory);

// ── FECHA MÍNIMA (hoy) ────────────────────────────────────
const today = new Date().toISOString().split("T")[0];
document.getElementById("fecha").setAttribute("min", today);

// ── GOOGLE CALENDAR VÍA APPS SCRIPT ──────────────────────
async function addToGoogleCalendar(data) {
  const response = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (result.status !== "ok") throw new Error(result.message);
  return result;
}

// ── FORMULARIO DE RESERVA ─────────────────────────────────
document.getElementById("reservation-form").addEventListener("submit", async function(e) {
  e.preventDefault();

  const btnText    = document.getElementById("btn-text");
  const btnLoading = document.getElementById("btn-loading");
  const submitBtn  = document.getElementById("submit-btn");

  btnText.style.display    = "none";
  btnLoading.style.display = "inline";
  submitBtn.disabled = true;

  const data = {
    nombre:   document.getElementById("nombre").value.trim(),
    email:    document.getElementById("email").value.trim(),
    telefono: document.getElementById("telefono").value.trim(),
    fecha:    document.getElementById("fecha").value,
    hora:     document.getElementById("hora").value,
    personas: document.getElementById("personas").value,
    notas:    document.getElementById("notas").value.trim()
  };

  try {
    // 1. Correo de confirmación al CLIENTE
    await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateCliente, {
      to_name:  data.nombre,
      to_email: data.email,
      fecha:    data.fecha,
      hora:     data.hora,
      personas: data.personas,
      telefono: data.telefono,
      notas:    data.notas || "Ninguna"
    });

    // 2. Correo de aviso al RESTAURANTE
    await emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateRestaurante, {
      nombre:   data.nombre,
      email:    data.email,
      telefono: data.telefono,
      fecha:    data.fecha,
      hora:     data.hora,
      personas: data.personas,
      notas:    data.notas || "Ninguna"
    });

    // 3. Evento en Google Calendar via Apps Script
    await addToGoogleCalendar(data);

    // Mostrar mensaje de éxito
    document.getElementById("reservation-form").style.display = "none";
    document.getElementById("success-msg").style.display = "block";

  } catch (error) {
    console.error("Error:", error);
    alert("Ha ocurrido un error. Inténtalo de nuevo o llámanos al 985 000 000.\n\nDetalle: " + (error.text || error.message || error));
    btnText.style.display    = "inline";
    btnLoading.style.display = "none";
    submitBtn.disabled = false;
  }
});

function resetForm() {
  document.getElementById("reservation-form").reset();
  document.getElementById("reservation-form").style.display = "block";
  document.getElementById("success-msg").style.display = "none";
  document.getElementById("btn-text").style.display    = "inline";
  document.getElementById("btn-loading").style.display = "none";
  document.getElementById("submit-btn").disabled = false;
}
