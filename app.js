import { seed, labels, check, analysis, usd, pct, margin } from "./core.js";
import { readBook } from "./xlsx.js";
import { makeDeck } from "./powerpoint.js";
import { $, esc, say } from "./ui.js";
let rows = structuredClone(seed),
  theme = "#244bde",
  slide = 1,
  valid;
const titles = [
  "Operating snapshot",
  "Revenue and cost by month",
  "Order volume",
  "Monthly detail",
];
const themes = {
  Cobalt: "#244bde",
  Pine: "#00745f",
  Berry: "#9d3157",
  Plum: "#6734ac",
};
$("colors").innerHTML = Object.entries(themes)
  .map(
    ([name, c]) =>
      `<button aria-label="${name}" style="background:${c}" data-c="${c}"></button>`,
  )
  .join("");
$("colors").onclick = (e) => {
  if (e.target.dataset.c) {
    theme = e.target.dataset.c;
    paint();
  }
};
$("rail").innerHTML = ["Overview", "Financials", "Orders", "Data"]
  .map((s, i) => `<button data-n="${i}"><small>0${i + 1}</small> ${s}</button>`)
  .join("");
$("rail").onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    slide = Number(b.dataset.n);
    paint();
  }
};
function bars(index) {
  const scale = Math.max(1, ...valid.flatMap((r) => index.map((i) => r[i])));
  return `<div class="chart">${valid.map((r) => `<div>${index.map((i) => `<i title="${esc(r[0])} · ${labels[i]} ${r[i]}" style="height:${(r[i] / scale) * 97}%;background:${i === 2 ? "#98aec8" : theme}"></i>`).join("")}<span>${esc(r[0])}</span></div>`).join("")}</div><div class="legend">${index.map((i) => `<span>${labels[i]}</span>`).join("")}</div>`;
}
function paint() {
  document.documentElement.style.setProperty("--brand", theme);
  for (let b of $("colors").children)
    b.setAttribute("aria-pressed", b.dataset.c === theme);
  for (let b of $("rail").children)
    b.setAttribute("aria-pressed", +b.dataset.n === slide);
  $("add").disabled = rows.length >= 12;
  try {
    valid = check(rows);
    if (!$("title").value.trim()) throw Error("Give your report a title.");
    $("error").textContent = "";
    $("save").disabled = false;
  } catch (e) {
    $("error").textContent = e.message;
    $("save").disabled = true;
    $("slide").innerHTML =
      "<div>Check the data</div><p>" + esc(e.message) + "</p>";
    return;
  }
  const { revenue, profit, orders, rate, growth, latest, prior } =
    analysis(valid);
  let body = "";
  if (slide === 0)
    body = `<div class="cards">${[
      ["Revenue", usd(revenue)],
      ["Gross profit", usd(profit)],
      ["Gross margin", pct(rate)],
      ["Orders", orders.toLocaleString("en-US")],
    ]
      .map(([k, v]) => `<article>${k}<b>${v}</b></article>`)
      .join(
        "",
      )}</div><strong>Latest period</strong><h3>${esc(latest[0])} revenue was ${usd(latest[1])}.</h3><p>Change from ${esc(prior[0])}: ${pct(growth)} · Gross margin: ${pct(margin(latest))} · Orders: ${latest[3]}</p>`;
  else if (slide < 3) body = bars(slide === 1 ? [1, 2] : [3]);
  else
    body = `<table style="font-size:${valid.length > 8 ? 1.25 : 1.6}cqw"><thead><tr>${[...labels, "Margin"].map((s) => `<th>${s}</th>`).join("")}</tr></thead><tbody>${valid.map((r) => `<tr>${[esc(r[0]), usd(r[1]), usd(r[2]), r[3], pct(margin(r))].map((t) => `<td>${t}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  $("slide").innerHTML =
    `<div><div class="row"><b>◼　${esc($("title").value)}</b><span>${esc(valid[0][0])} – ${esc(latest[0])}</span></div><h2>${titles[slide]}</h2>${body}<div class="row foot">BUSINESS REVIEW　 /　 USD<span>0${slide + 1}　/　04</span></div></div>`;
}
function fill(source) {
  if (source) $("source").textContent = source;
  $("rows").innerHTML = rows
    .map(
      (r, i) =>
        `<tr>${r.map((v, j) => `<td><input aria-label="${labels[j]} ${i + 1}" data-col="${j}" value="${esc(v)}"></td>`).join("")}<td>${pct(margin(r))}</td><td><button aria-label="Remove row ${i + 1}" ${rows.length === 2 ? "disabled" : ""}>×</button></td></tr>`,
    )
    .join("");
  paint();
}
$("rows").oninput = (e) => {
  const t = e.target,
    r = t.closest("tr"),
    a = rows[r.sectionRowIndex];
  a[+t.dataset.col] = t.value;
  r.cells[4].textContent = Number.isFinite(margin(a)) ? pct(margin(a)) : "—";
  paint();
};
$("rows").onclick = (e) => {
  if (e.target.tagName === "BUTTON") {
    rows.splice(e.target.closest("tr").sectionRowIndex, 1);
    fill();
  }
};
$("add").onclick = () => {
  if (rows.length < 12) {
    rows.push(["", 0, 0, 0]);
    fill();
    $("rows").lastChild.querySelector("input").focus();
  }
};
$("title").oninput = paint;
$("pick").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const next = await readBook(f);
    if (
      confirm("Replace current rows with " + next.length + " imported rows?")
    ) {
      rows = next;
      fill(f.name);
      say("Workbook imported.");
    }
  } catch (err) {
    say(err.message);
  } finally {
    e.target.value = "";
  }
};
$("reset").onclick = () => {
  if (confirm("Restore sample values and title?")) {
    rows = structuredClone(seed);
    $("title").value = "Northline Supply";
    fill("northline.xlsx · Example");
  }
};
$("save").onclick = async () => {
  if ($("save").disabled) return;
  $("save").disabled = true;
  try {
    await makeDeck(valid, $("title").value.trim(), theme).writeFile({
      fileName: "Business-review.pptx",
    });
    say("PowerPoint generated.");
  } catch (e) {
    say(e.message);
  } finally {
    paint();
  }
};
fill("northline.xlsx · Example");
