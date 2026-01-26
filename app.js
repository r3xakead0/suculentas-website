// Suculentas de Oshin - Lógica simple (catálogo + WhatsApp)
// ✅ Cambia este número por el WhatsApp real (sin +, sin espacios)
// Ejemplo Bolivia: 5917XXXXXXX
const WHATSAPP_NUMBER = "59100000000";
const PAGE_SIZE = 6;

const typeLabel = {
  coleccion: "Colección",
  facil: "Fácil",
  mini: "Mini",
  flor: "Floración",
};

let SUCCULENTS = [];
let filteredList = [];
let currentPage = 1;
let isLoading = true;

function waLink(message){
  const text = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

function buildCard(item){
  const tag = typeLabel[item.type] ?? "Suculenta";
  const msg = [
    "Hola! 👋",
    "Quisiera pedir esta suculenta de *Suculentas de Oshin*:",
    `• ${item.name}`,
    `• ${item.description}`,
    "",
    "¿Me confirmas precio y disponibilidad en Santa Cruz de la Sierra? 🙏🌿"
  ].join("\n");

  const a = document.createElement("article");
  a.className = "card";
  a.innerHTML = `
    <img src="${item.img}" alt="Foto de ${item.name}">
    <div class="card__body">
      <div class="card__title">
        <h3>${item.name}</h3>
        <span class="tag">${tag}</span>
      </div>
      <p>${item.description}</p>
      <div class="card__actions">
        <a class="btn btn--primary" target="_blank" rel="noopener" href="${waLink(msg)}">Pedir por WhatsApp</a>
        <button class="btn btn--ghost" type="button" data-copy="${item.id}">Copiar texto</button>
      </div>
    </div>
  `;
  return a;
}

function renderCards(list){
  const cards = document.getElementById("cards");
  cards.innerHTML = "";
  list.forEach(item => cards.appendChild(buildCard(item)));

  // copy handlers
  cards.querySelectorAll("button[data-copy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-copy");
      const item = SUCCULENTS.find(s => s.id === id);
      if(!item) return;

      const text = `${item.name} — ${item.description}`;
      navigator.clipboard?.writeText(text).then(() => {
        btn.textContent = "¡Copiado! ✅";
        setTimeout(() => (btn.textContent = "Copiar texto"), 1200);
      }).catch(() => {
        alert(text);
      });
    });
  });
}

function paginate(list, page, size){
  const start = (page - 1) * size;
  return list.slice(start, start + size);
}

function updatePagination(totalPages){
  const status = document.getElementById("pageStatus");
  const controls = document.querySelectorAll(".pageBtn");

  if(isLoading){
    status.textContent = "Cargando catálogo…";
    controls.forEach(btn => btn.disabled = true);
    return;
  }

  status.textContent = `Página ${totalPages ? currentPage : 0} de ${totalPages} · ${filteredList.length} resultados`;

  controls.forEach(btn => {
    const action = btn.getAttribute("data-page");
    let disabled = false;
    if(totalPages <= 1){
      disabled = true;
    }else if(action === "first" || action === "prev"){
      disabled = currentPage === 1;
    }else if(action === "next" || action === "last"){
      disabled = currentPage === totalPages;
    }
    btn.disabled = disabled;
  });
}

function renderPage(){
  const totalPages = filteredList.length ? Math.ceil(filteredList.length / PAGE_SIZE) : 0;
  if(totalPages > 0){
    currentPage = Math.min(currentPage, totalPages);
  }else{
    currentPage = 1;
  }
  const toShow = paginate(filteredList, currentPage, PAGE_SIZE);
  renderCards(toShow);
  updatePagination(totalPages);
}

function applyFilters(){
  const q = (document.getElementById("searchInput").value || "").toLowerCase().trim();
  const t = document.getElementById("typeSelect").value;

  filteredList = SUCCULENTS.filter(s => {
    const matchQ = !q || (s.name + " " + s.description).toLowerCase().includes(q);
    const matchT = (t === "all") || (s.type === t);
    return matchQ && matchT;
  });

  currentPage = 1;
  renderPage();
}

async function loadCatalog(){
  try{
    const res = await fetch("catalog.json");
    if(!res.ok) throw new Error("No se pudo cargar el catálogo");
    SUCCULENTS = await res.json();
    isLoading = false;
    applyFilters();
  }catch(err){
    console.error(err);
    isLoading = false;
    filteredList = [];
    renderPage();
    alert("No se pudo cargar el catálogo. Revisa el archivo catalog.json.");
  }
}

function setup(){
  // year
  document.getElementById("year").textContent = new Date().getFullYear();

  // mobile menu
  const btn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!open));
    mobileNav.hidden = open;
  });

  // catalog filters
  document.getElementById("searchInput").addEventListener("input", applyFilters);
  document.getElementById("typeSelect").addEventListener("change", applyFilters);

  // pagination controls
  document.querySelectorAll(".pageBtn").forEach(btn => {
    btn.addEventListener("click", () => {
      const action = btn.getAttribute("data-page");
      const total = filteredList.length ? Math.ceil(filteredList.length / PAGE_SIZE) : 0;
      if(action === "first") currentPage = 1;
      if(action === "prev") currentPage = Math.max(1, currentPage - 1);
      if(action === "next") currentPage = Math.min(total, currentPage + 1);
      if(action === "last") currentPage = total;
      renderPage();
    });
  });

  // general WhatsApp button
  const generalMsg = [
    "Hola! 👋",
    "Soy de Santa Cruz de la Sierra y quiero consultar por suculentas.",
    "¿Me puedes ayudar con recomendaciones y precios? 🌿"
  ].join("\n");
  document.getElementById("whatsGeneral").href = waLink(generalMsg);

  // quick form
  const form = document.getElementById("miniForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = (document.getElementById("nameInput").value || "").trim();
    const msg = (document.getElementById("msgInput").value || "").trim();

    const text = [
      "Hola! 👋",
      name ? `Soy ${name}.` : "Soy cliente.",
      msg ? msg : "Quiero consultar por suculentas y disponibilidad.",
      "",
      "Gracias 🌿"
    ].join("\n");

    window.open(waLink(text), "_blank", "noopener");
  });

  // estado inicial de paginación mientras carga
  updatePagination(0);

  // cargar catálogo y renderizar
  loadCatalog();
}

document.addEventListener("DOMContentLoaded", setup);
