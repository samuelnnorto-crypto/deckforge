export const seed = [
  ["Jan", 42000, 28300, 312],
  ["Feb", 46500, 29000, 334],
  ["Mar", 43500, 26500, 305],
  ["Apr", 57100, 34200, 421],
  ["May", 62600, 39500, 470],
  ["Jun", 74800, 42600, 512],
];
export const labels = ["Month", "Revenue", "Cost", "Orders"];
export function check(input) {
  if (input.length < 2 || input.length > 12)
    throw Error("Use between 2 and 12 data rows.");
  const seen = new Set();
  return input.map((a, i) => {
    let month = String(a[0] ?? "").trim();
    if (
      a.length !== 4 ||
      !month ||
      month.length > 12 ||
      /^[+=@-]|[\u0000-\u001f]/.test(month) ||
      seen.has(month.toLowerCase())
    )
      throw Error(
        `Row ${i + 2}: use a unique 1–12 character month label and four columns.`,
      );
    seen.add(month.toLowerCase());
    let nums = a.slice(1).map((v, j) => {
      if (
        !/^\d{1,9}(\.\d{1,2})?$/.test(String(v).trim()) ||
        (j === 2 && !Number.isInteger(+v))
      )
        throw Error(
          `Row ${i + 2}: check ${labels[j + 1]}. Use non-negative numbers and whole orders.`,
        );
      return +v;
    });
    return [month, ...nums];
  });
}
export const pct = (n) => (n == null ? "N/A" : (100 * n).toFixed(1) + "%");
export const usd = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
export const margin = ([, r, c]) => (r ? (r - c) / r : null);
export const gain = (end, start) => (start ? (end - start) / start : null);
export function analysis(rows) {
  const sum = (i) => rows.reduce((a, b) => a + Math.round(b[i] * 100), 0) / 100;
  let revenue = sum(1),
    cost = sum(2),
    orders = sum(3),
    latest = rows.at(-1),
    prior = rows.at(-2);
  let growth = gain(latest[1], prior[1]);
  return {
    revenue,
    cost,
    orders,
    profit: Math.round((revenue - cost) * 100) / 100,
    growth,
    rate: revenue ? (revenue - cost) / revenue : null,
    latest,
    prior,
  };
}
