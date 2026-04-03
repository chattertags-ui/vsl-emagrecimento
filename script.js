const form = document.getElementById("search-form");
const input = document.getElementById("search-input");
const status = document.getElementById("status");
const results = document.getElementById("results");
const template = document.getElementById("result-template");

function clearResults() {
  results.innerHTML = "";
}

function stripHtml(htmlText) {
  const tmp = document.createElement("div");
  tmp.innerHTML = htmlText;
  return tmp.textContent || tmp.innerText || "";
}

async function searchWikipedia(query) {
  const endpoint = `https://pt.wikipedia.org/w/api.php?action=query&format=json&list=search&srsearch=${encodeURIComponent(
    query
  )}&srlimit=8&origin=*`;

  const response = await fetch(endpoint);

  if (!response.ok) {
    throw new Error("Não foi possível buscar os resultados agora.");
  }

  const data = await response.json();
  return data?.query?.search ?? [];
}

function renderResults(items) {
  clearResults();

  if (!items.length) {
    status.textContent = "Nenhum resultado encontrado.";
    return;
  }

  status.textContent = `${items.length} resultado(s) encontrado(s).`;

  items.forEach((item) => {
    const node = template.content.cloneNode(true);
    const link = node.querySelector("a");
    const snippet = node.querySelector(".snippet");

    link.textContent = item.title;
    link.href = `https://pt.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/\s+/g, "_"))}`;
    snippet.textContent = stripHtml(item.snippet);

    results.appendChild(node);
  });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = input.value.trim();

  if (!query) {
    status.textContent = "Digite algo para pesquisar.";
    clearResults();
    return;
  }

  status.textContent = "Pesquisando...";
  clearResults();

  try {
    const items = await searchWikipedia(query);
    renderResults(items);
  } catch (error) {
    status.textContent = error.message;
  }
});
