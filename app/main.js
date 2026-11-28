// DealBoard: a hand-checked Black Friday deal finder. The deals live in data.js, the HTML is built
// by views.js, and the whole site runs from these static files with no network request of its own —
// the only way out is a shopper tapping a deal's link to its store.
//
// Routes (hash-based, so any static file server can host the site):
//   #/            the board: search, filters and every deal
//   #/deal/<id>   one deal, with its verdict evidence and store link
//
// Filter state is kept in memory while the shopper types and changes selects, so the board updates
// without a reload. window.__shotReady tells a screenshot script when a page has finished rendering.

import { deals } from "./data.js";
import { dealCard, dealPage, filterDeals, listPage, missingPage } from "./views.js";

const app = document.getElementById("app");

const state = {
  query: "",
  category: "all",
  store: "all",
  minOff: 0,
  verdict: "all",
  sort: "discount",
};

function refreshGrid() {
  const grid = document.getElementById("grid");
  const count = document.getElementById("count");
  if (!grid || !count) return;
  const shown = filterDeals(deals, state);
  count.textContent = `${shown.length} of ${deals.length} deals shown`;
  grid.innerHTML = shown.length
    ? shown.map(dealCard).join("")
    : `<p class="empty">No deal matches those filters. Loosen one and the board fills up again.</p>`;
}

function wireFilters() {
  const on = (id, key, parse) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", () => {
      state[key] = parse ? parse(el.value) : el.value;
      refreshGrid();
    });
    el.addEventListener("change", () => {
      state[key] = parse ? parse(el.value) : el.value;
      refreshGrid();
    });
  };
  on("f-query", "query");
  on("f-category", "category");
  on("f-store", "store");
  on("f-minoff", "minOff", (v) => Number(v));
  on("f-verdict", "verdict");
  on("f-sort", "sort");
  const form = document.getElementById("filters");
  if (form) form.addEventListener("submit", (event) => event.preventDefault());
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = found ? `${found.title} | DealBoard` : "Not found | DealBoard";
    app.innerHTML = found ? dealPage(found, deals) : missingPage();
  } else {
    document.title = "DealBoard — Black Friday deals, checked by hand";
    app.innerHTML = listPage(deals, state);
    wireFilters();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
window.addEventListener("keydown", (event) => {
  // Pressing "/" on the board jumps straight into the search box.
  if (event.key === "/" && !location.hash.startsWith("#/deal/")) {
    const box = document.getElementById("f-query");
    if (box && document.activeElement !== box) {
      event.preventDefault();
      box.focus();
    }
  }
});
render();
