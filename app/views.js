// DealBoard views: turns the deal data into HTML for the list page and for each deal's own page.
// Every value that comes from the data is escaped before it reaches the page, and prices are
// formatted here so the data file can stay plain numbers.

const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ESCAPES[c]);

export const usd = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export const percentOff = (deal) => Math.round((1 - deal.price / deal.was) * 100);
export const saved = (deal) => deal.was - deal.price;

export const checkedLabel = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }) + " UTC";

export const VERDICTS = {
  "new-low": { label: "New low", hint: "Lowest price our sources have seen" },
  strong: { label: "Strong deal", hint: "Deep cut, confirmed at more than one source" },
  routine: { label: "Routine sale", hint: "Real cut, but this kind returns often" },
  inflated: { label: "Padded list price", hint: "Headline % flatters it — read the evidence" },
};

export function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict] || VERDICTS.routine;
  return `<span class="badge badge-${escapeHtml(deal.verdict)}" title="${escapeHtml(v.hint)}">${escapeHtml(v.label)}</span>`;
}

export function dealCard(deal) {
  return `<article class="card" data-id="${escapeHtml(deal.id)}">
  <div class="card-top">
    <span class="chip">${escapeHtml(deal.category)}</span>
    ${verdictBadge(deal)}
  </div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escapeHtml(deal.title)}</a></h3>
  <p class="store">at <strong>${escapeHtml(deal.store)}</strong></p>
  <p class="price"><span class="now">${usd(deal.price)}</span> <s>${usd(deal.was)}</s>
    <span class="off">${percentOff(deal)}% off · save ${usd(saved(deal))}</span></p>
  <p class="checked">Checked ${escapeHtml(checkedLabel(deal.checked))}</p>
  <p class="card-links">
    <a class="btn" href="${escapeHtml(deal.url)}" rel="noopener" target="_blank">See it at ${escapeHtml(deal.store)}</a>
    <a class="more" href="#/deal/${encodeURIComponent(deal.id)}">Why this verdict?</a>
  </p>
</article>`;
}

export function filterDeals(deals, state) {
  const q = state.query.trim().toLowerCase();
  const shown = deals.filter((deal) => {
    if (state.category !== "all" && deal.category !== state.category) return false;
    if (state.store !== "all" && deal.store !== state.store) return false;
    if (state.minOff > 0 && percentOff(deal) < state.minOff) return false;
    if (state.verdict !== "all" && deal.verdict !== state.verdict) return false;
    if (q && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    discount: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => saved(b) - saved(a),
    "price-low": (a, b) => a.price - b.price,
    "price-high": (a, b) => b.price - a.price,
  }[state.sort] || (() => 0);
  return [...shown].sort(by);
}

export function optionList(values, current, allLabel) {
  const opts = [`<option value="all">${escapeHtml(allLabel)}</option>`];
  for (const value of values) {
    const sel = value === current ? " selected" : "";
    opts.push(`<option value="${escapeHtml(value)}"${sel}>${escapeHtml(value)}</option>`);
  }
  return opts.join("");
}

export function listPage(deals, state) {
  const categories = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const shown = filterDeals(deals, state);
  const best = [...deals].sort((a, b) => percentOff(b) - percentOff(a))[0];
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const storeCount = new Set(deals.map((d) => d.store)).size;
  return `<section class="hero">
  <h1>Black Friday deals, checked by hand</h1>
  <p class="lede">Every price on this board was read at its store or in a named deals source on
  Black Friday weekend 2026, and every deal carries our honest verdict — including the ones
  where the headline discount is padded. No placeholders, no last year's prices.</p>
  <p class="hero-stat">Biggest verified cut right now: <strong>${escapeHtml(best.title)}</strong> —
  ${percentOff(best)}% off at ${escapeHtml(best.store)}. Across the whole board, the checked deals
  add up to <strong>${usd(totalSaved)}</strong> in savings at ${storeCount} stores.</p>
</section>
<form class="filters" id="filters">
  <label class="f-search">Search deals
    <input type="search" id="f-query" placeholder="headphones, LEGO, TV…" value="${escapeHtml(state.query)}">
  </label>
  <label>Category
    <select id="f-category">${optionList(categories, state.category, "All categories")}</select>
  </label>
  <label>Store
    <select id="f-store">${optionList(stores, state.store, "All stores")}</select>
  </label>
  <label>At least
    <select id="f-minoff">
      <option value="0"${state.minOff === 0 ? " selected" : ""}>Any discount</option>
      <option value="25"${state.minOff === 25 ? " selected" : ""}>25% off</option>
      <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off</option>
      <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off</option>
    </select>
  </label>
  <label>Verdict
    <select id="f-verdict">
      <option value="all"${state.verdict === "all" ? " selected" : ""}>Any verdict</option>
      <option value="new-low"${state.verdict === "new-low" ? " selected" : ""}>New low</option>
      <option value="strong"${state.verdict === "strong" ? " selected" : ""}>Strong deal</option>
      <option value="routine"${state.verdict === "routine" ? " selected" : ""}>Routine sale</option>
      <option value="inflated"${state.verdict === "inflated" ? " selected" : ""}>Padded list price</option>
    </select>
  </label>
  <label>Sort by
    <select id="f-sort">
      <option value="discount"${state.sort === "discount" ? " selected" : ""}>Biggest % off</option>
      <option value="saving"${state.sort === "saving" ? " selected" : ""}>Biggest $ saving</option>
      <option value="price-low"${state.sort === "price-low" ? " selected" : ""}>Price, low to high</option>
      <option value="price-high"${state.sort === "price-high" ? " selected" : ""}>Price, high to low</option>
    </select>
  </label>
</form>
<p class="count" id="count">${shown.length} of ${deals.length} deals shown</p>
<section class="grid" id="grid">${shown.map(dealCard).join("") || `<p class="empty">No deal matches those filters. Loosen one and the board fills up again.</p>`}</section>
<section class="how">
  <h2>How this board works</h2>
  <p>We read each price at the store or in a deals roundup that names the store, on the day shown
  on the deal. The verdict compares the cut with what other stores charge for the same product and
  with what our sources say about its price history: a <em>new low</em> beats every price reported
  this year, a <em>strong deal</em> is a deep cut confirmed in more than one place, a <em>routine
  sale</em> is real but returns often, and a <em>padded list price</em> means the percentage is
  doing more work than the price is. Prices move fast on Black Friday weekend — always confirm
  the price on the store page before you pay.</p>
</section>`;
}

export function dealPage(deal, deals) {
  const others = deals
    .filter((d) => d.id !== deal.id && d.category === deal.category)
    .slice(0, 3);
  const v = VERDICTS[deal.verdict] || VERDICTS.routine;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="chip">${escapeHtml(deal.category)}</span> ${verdictBadge(deal)}</div>
  <h1>${escapeHtml(deal.title)}</h1>
  <p class="price big"><span class="now">${usd(deal.price)}</span> <s>${usd(deal.was)}</s>
    <span class="off">${percentOff(deal)}% off · you save ${usd(saved(deal))}</span></p>
  <dl class="facts">
    <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
    <dt>Category</dt><dd>${escapeHtml(deal.category)}</dd>
    <dt>Sale price</dt><dd>${usd(deal.price)} (usually ${usd(deal.was)})</dd>
    <dt>Price checked</dt><dd>${escapeHtml(checkedLabel(deal.checked))}</dd>
    <dt>Read in</dt><dd>${escapeHtml(deal.source)}</dd>
    <dt>Verdict</dt><dd>${escapeHtml(v.label)} — ${escapeHtml(v.hint)}</dd>
  </dl>
  <h2>Why this verdict?</h2>
  <p class="evidence">${escapeHtml(deal.evidence)}</p>
  <p><a class="btn big-btn" href="${escapeHtml(deal.url)}" rel="noopener" target="_blank">See it at ${escapeHtml(deal.store)}</a></p>
  <p class="fineprint">Prices were read when checked and can change or sell out at any time during
  Black Friday weekend. The store page always has the final word.</p>
</article>
${others.length ? `<section class="related"><h2>More ${escapeHtml(deal.category)} deals</h2><div class="grid">${others.map(dealCard).join("")}</div></section>` : ""}`;
}

export function missingPage() {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail"><h1>That deal is not on the board</h1>
<p>It may have sold out and been taken down, or the link has a typo. <a href="#/">See every deal we have checked</a>.</p></article>`;
}
