const DATA_URL = "data/patrimonio.json";

async function loadPatrimonio() {
  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`No se pudo cargar el catálogo (HTTP ${response.status}).`);
  }
  const entries = await response.json();
  if (!Array.isArray(entries)) {
    throw new Error("El archivo de datos no contiene una lista de fichas válida.");
  }
  return entries;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderCatalog(entries) {
  const list = document.querySelector("#catalog-list");
  if (!list) return;

  const typeFilter = document.querySelector("#type-filter");
  const searchInput = document.querySelector("#search-input");
  const status = document.querySelector("#catalog-status");
  const count = document.querySelector("#catalog-count");

  const update = () => {
    const type = typeFilter.value;
    const query = searchInput.value.trim().toLocaleLowerCase("es");
    const filtered = entries.filter((entry) => {
      const matchesType = type === "todos" || entry.tipo === type;
      const searchable = `${entry.nombreOficialYPopular} ${entry.ubicacion} ${entry.tipo}`.toLocaleLowerCase("es");
      return matchesType && searchable.includes(query);
    });

    list.replaceChildren();
    filtered.forEach((entry) => {
      const card = createElement("article", "heritage-card");
      const imageLink = createElement("a", "card-image-link");
      imageLink.href = `ficha.html?id=${encodeURIComponent(entry.id)}`;
      imageLink.setAttribute("aria-label", `Ver ficha: ${entry.nombreOficialYPopular}`);
      const image = document.createElement("img");
      image.src = entry.imagen.src;
      image.alt = entry.imagen.alt;
      image.loading = "lazy";
      imageLink.append(image);

      const content = createElement("div", "card-content");
      content.append(createElement("span", "type-pill", entry.tipo));
      content.append(createElement("h3", "", entry.nombreOficialYPopular));
      content.append(createElement("p", "card-location", entry.ubicacion));
      content.append(createElement("p", "card-description", entry.descripcion));
      const link = createElement("a", "text-link", "Leer ficha completa →");
      link.href = `ficha.html?id=${encodeURIComponent(entry.id)}`;
      content.append(link);
      card.append(imageLink, content);
      list.append(card);
    });

    count.textContent = `${filtered.length} ${filtered.length === 1 ? "ficha" : "fichas"}`;
    status.textContent = filtered.length ? "" : "No se encontraron fichas con esos criterios.";
    status.hidden = Boolean(filtered.length);
  };

  typeFilter.addEventListener("change", update);
  searchInput.addEventListener("input", update);
  update();
}

function renderDetail(entries) {
  const container = document.querySelector("#detail-content");
  if (!container) return;

  const id = new URLSearchParams(window.location.search).get("id");
  const entry = entries.find((item) => item.id === id);
  const status = document.querySelector("#detail-status");
  if (!entry) {
    status.textContent = "No se encontró esa ficha. Regresa al catálogo para elegir otra.";
    return;
  }

  document.title = `${entry.nombreOficialYPopular} | Patrimonio de Suchitoto`;
  status.hidden = true;
  const header = createElement("header", "detail-header");
  header.append(createElement("span", "type-pill", entry.tipo));
  header.append(createElement("h1", "", entry.nombreOficialYPopular));
  header.append(createElement("p", "detail-location", entry.ubicacion));
  const image = document.createElement("img");
  image.className = "detail-image";
  image.src = entry.imagen.src;
  image.alt = entry.imagen.alt;
  header.append(image);
  const credit = createElement("p", "image-credit", `${entry.imagen.credito} ${entry.imagen.licencia}`);
  header.append(credit);

  const notice = createElement("aside", "notice detail-notice");
  notice.setAttribute("role", "note");
  notice.append(createElement("span", "notice-icon", "i"));
  notice.append(createElement("p", "", "Ficha de prueba/relleno: el contenido debe verificarse y reemplazarse con investigación y fuentes confirmadas."));

  const fields = [
    ["Categoría de protección", entry.categoriaProteccion],
    ["Descripción", entry.descripcion],
    ["Valor patrimonial", entry.valorPatrimonial],
    ["Estado de conservación y amenazas", entry.estadoConservacion],
    ["Conservación aplicable", entry.tipoConservacionAplicable],
    ["Actores involucrados", entry.actoresInvolucrados]
  ];
  const grid = createElement("div", "detail-fields");
  fields.forEach(([label, value]) => {
    const section = createElement("section", "detail-field");
    section.append(createElement("h2", "", label));
    section.append(createElement("p", "", value));
    grid.append(section);
  });

  const sourceSection = createElement("section", "detail-sources");
  sourceSection.append(createElement("h2", "", "Fuentes (referencias de ejemplo)"));
  const sourceList = createElement("ul", "source-list");
  entry.fuentes.forEach((source) => sourceList.append(createElement("li", "", source)));
  sourceSection.append(sourceList);
  container.append(header, notice, grid, sourceSection);
}

async function initialize() {
  try {
    const entries = await loadPatrimonio();
    renderCatalog(entries);
    renderDetail(entries);
  } catch (error) {
    const status = document.querySelector("#catalog-status, #detail-status");
    if (status) {
      status.hidden = false;
      status.textContent = `${error.message} Abre el sitio mediante un servidor local (por ejemplo, Live Server) para permitir la carga del JSON.`;
    }
  }
}

initialize();
