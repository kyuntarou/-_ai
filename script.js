const STORAGE_KEY = "my-link-collection-v1";

const defaultSites = [
  { name: "Google", url: "https://www.google.com" },
  { name: "YouTube", url: "https://www.youtube.com" },
  { name: "Wikipedia", url: "https://ja.wikipedia.org" }
];

const form = document.getElementById("site-form");
const nameInput = document.getElementById("site-name");
const urlInput = document.getElementById("site-url");
const list = document.getElementById("site-list");
const template = document.getElementById("site-item-template");

function loadSites() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultSites;

  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data)) return data;
  } catch {
    return defaultSites;
  }

  return defaultSites;
}

function saveSites(sites) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sites));
}

function normalizeUrl(url) {
  const trimmed = url.trim();
  if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function renderSites() {
  const sites = loadSites();
  list.innerHTML = "";

  sites.forEach((site, index) => {
    const node = template.content.cloneNode(true);
    const link = node.querySelector(".site-link");
    const deleteBtn = node.querySelector(".delete-btn");

    link.href = site.url;
    link.textContent = `${site.name} (${site.url})`;

    deleteBtn.addEventListener("click", () => {
      const updated = loadSites().filter((_, i) => i !== index);
      saveSites(updated);
      renderSites();
    });

    list.appendChild(node);
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const url = normalizeUrl(urlInput.value);

  if (!name || !url) return;

  const sites = loadSites();
  sites.push({ name, url });
  saveSites(sites);

  form.reset();
  nameInput.focus();
  renderSites();
});

renderSites();
