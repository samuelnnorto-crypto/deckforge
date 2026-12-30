import { analysis, pct, usd, margin } from "./core.js";
export function makeDeck(rows, title, theme) {
  const ppt = new PptxGenJS();
  ppt.layout = "LAYOUT_WIDE";
  ppt.author = "DeckForge";
  ppt.title = title;
  const { revenue, cost, orders, profit, growth, rate, latest, prior } =
    analysis(rows);
  const blue = theme.slice(1),
    ink = "102342",
    white = "FFFFFF",
    grey = "52627A",
    tint = "EDF2FA";
  const range = rows[0][0] + " – " + latest[0];
  const W = 13.333;
  let s;
  function txt(str, x, y, w, h, size, color = ink, bold = false) {
    s.addText(String(str), {
      x,
      y,
      w,
      h,
      fontFace: "Aptos",
      margin: 0,
      fontSize: size,
      color,
      bold,
      fit: "shrink",
      breakLine: false,
    });
  }
  function rect(x, y, w, h, color) {
    s.addShape(ppt.ShapeType.rect, {
      x,
      y,
      w,
      h,
      line: { transparency: 100 },
      fill: { color },
    });
  }
  function page(no, label) {
    s = ppt.addSlide();
    s.background = { color: white };
    rect(0.58, 0.48, 0.17, 0.17, blue);
    txt(title, 0.91, 0.37, 8, 0.38, 14, blue, true);
    txt(range, 9.15, 0.37, 3.7, 0.38, 12, grey);
    txt(label, 0.58, 1.04, 12, 0.64, 31, ink, true);
    rect(0.58, 6.89, 12.17, 0.016, tint);
    txt("BUSINESS REVIEW    /    USD", 0.58, 6.98, 6, 0.25, 10, grey);
    txt("0" + no + "   /   04", 11.55, 6.98, 1.2, 0.25, 10, grey);
  }
  page(1, "Operating snapshot");
  const cards = [
    ["Revenue", usd(revenue)],
    ["Gross profit", usd(profit)],
    ["Gross margin", pct(rate)],
    ["Orders", orders.toLocaleString("en-US")],
  ];
  cards.forEach(([k, v], i) => {
    let x = 0.58 + 3.08 * i;
    rect(x, 2.1, 2.92, 1.72, i === 0 ? blue : tint);
    txt(k, x + 0.18, 2.32, 2.54, 0.34, 14, i ? grey : white);
    txt(v, x + 0.18, 2.8, 2.55, 0.64, 24, i ? ink : white, true);
  });
  txt("Latest period", 0.6, 4.36, 6, 0.36, 15, blue, true);
  txt(
    `${latest[0]} revenue was ${usd(latest[1])}.`,
    0.6,
    4.91,
    12,
    0.66,
    26,
    ink,
    true,
  );
  txt(
    `Change from ${prior[0]}: ${pct(growth)}  ·  Gross margin: ${pct(margin(latest))}  ·  Orders: ${latest[3]}`,
    0.6,
    5.78,
    12,
    0.42,
    15,
    grey,
  );
  function chart(num, label, indices, colors) {
    page(num, label);
    s.addChart(
      ppt.ChartType.bar,
      indices.map((i) => ({
        name: ["", "Revenue", "Cost", "Orders"][i],
        labels: rows.map((r) => r[0]),
        values: rows.map((r) => r[i]),
      })),
      {
        x: 0.6,
        y: 2,
        w: 12,
        h: 4.57,
        barDir: "col",
        barGrouping: "clustered",
        catAxisLabelFontSize: 11,
        valAxisLabelFontSize: 11,
        showLegend: indices.length > 1,
        legendPos: "b",
        showValue: rows.length < 8,
        showTitle: false,
        chartColors: colors,
        catAxisLineShow: false,
        valAxisLineShow: false,
        valAxisMinVal: 0,
        showCatName: false,
        dataLabelPosition: "outEnd",
        dataLabelFormatCode: "#,##0.##",
        showCatAxisTitle: false,
      },
    );
  }
  chart(2, "Revenue and cost by month", [1, 2], [blue, "98AEC8"]);
  chart(3, "Order volume", [3], [blue]);
  page(4, "Monthly detail");
  const colHeads = ["Month", "Revenue", "Cost", "Orders", "Margin"].map(
    (text) => ({ text, options: { fill: blue, color: white, bold: true } }),
  );
  s.addTable(
    [
      colHeads,
      ...rows.map((r) => [
        r[0],
        usd(r[1]),
        usd(r[2]),
        String(r[3]),
        pct(margin(r)),
      ]),
    ],
    {
      x: 0.6,
      y: 1.95,
      w: 12.1,
      colW: [2.2, 3, 3, 1.9, 2],
      rowH: Math.min(0.66, 4.48 / (rows.length + 1)),
      autoPage: false,
      margin: [0.02, 0.09, 0.02, 0.09],
      color: ink,
      fontSize: rows.length > 8 ? 11 : 14,
      fontFace: "Aptos",
      border: { color: "DAE3EE", type: "solid", pt: 0.65 },
      align: "right",
      valign: "middle",
    },
  );
  return ppt;
}
