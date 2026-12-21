const $ = (id) => document.getElementById(id);
let last = {};

// The screen never does its own maths. It draws what the server says.
new EventSource("/events").onmessage = (event) => {
  const { stock, total, movements } = JSON.parse(event.data);
  $("total").textContent = `${total} cartons`;
  $("cards").replaceChildren(...Object.entries(stock).map(([name, count]) => {
    const card = el("article", "card");
    const before = last[name];
    if (before !== undefined && before !== count) card.classList.add(count > before ? "up" : "down");
    card.append(el("h3", "", name), el("strong", "", count), el("span", "", "cartons"));
    return card;
  }));
  $("movements").replaceChildren(...movements.map((m) => {
    const row = el("li");
    row.append(el("b", m.qty > 0 ? "plus" : "minus", (m.qty > 0 ? "+" : "") + m.qty), el("span", "", m.warehouse), el("em", "", [m.type, m.note].filter(Boolean).join(" ")));
    return row;
  }));
  last = stock;
};

$("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const { from, to, qty } = Object.fromEntries(new FormData(event.target));
  const res = await fetch("/movements", { method: "POST", body: JSON.stringify({ action: "transfer", from, to, qty: Number(qty) }) });
  const { message } = await res.json();
  $("message").textContent = res.ok ? `Moved ${qty} cartons from ${from} to ${to}.` : `Blocked. ${message}`;
  $("message").className = `message ${res.ok ? "ok" : "no"}`;
});

function el(tag, className = "", text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text; // text only, never HTML
  return node;
}
