import { check, labels } from "./core.js";
export async function readBook(file) {
  if (!/\.xlsx$/i.test(file.name) || file.size > 3000000)
    throw Error("Choose a standard .xlsx file below 3 MB.");
  let bytes = 0;
  let files = fflate.unzipSync(new Uint8Array(await file.arrayBuffer()), {
    filter: (f) => {
      if (
        !/^xl\/(sharedStrings|workbook|_rels\/workbook\.xml\.rels|worksheets\/sheet\d+)\.?(xml)?$/.test(
          f.name,
        )
      )
        return false;
      bytes += f.originalSize;
      if (bytes > 8000000) throw Error("Workbook too large.");
      return true;
    },
  });
  const xml = (k) => {
    if (!files[k])
      throw Error("Unsupported Excel layout. Use the sample workbook.");
    let doc = new DOMParser().parseFromString(
      fflate.strFromU8(files[k]),
      "application/xml",
    );
    if (doc.querySelector("parsererror")) throw Error("Invalid Excel XML.");
    return doc;
  };
  const first = xml("xl/workbook.xml")
    .querySelector("sheet")
    ?.getAttribute("r:id");
  const rel = [
    ...xml("xl/_rels/workbook.xml.rels").querySelectorAll("Relationship"),
  ].find((r) => r.getAttribute("Id") === first);
  const path = (rel?.getAttribute("Target") || "").replace(/^\/?xl\//, "");
  if (!/^worksheets\/sheet\d+\.xml$/.test(path))
    throw Error("First tab must be a worksheet.");
  const shared = files["xl/sharedStrings.xml"]
    ? [...xml("xl/sharedStrings.xml").querySelectorAll("si")].map(
        (x) => x.textContent,
      )
    : [];
  let matrix = [];
  for (let row of xml("xl/" + path).querySelectorAll("sheetData row")) {
    let out = ["", "", "", ""];
    for (let c of row.querySelectorAll("c")) {
      const a = c.getAttribute("r"),
        type = c.getAttribute("t"),
        v = c.querySelector("v")?.textContent ?? "";
      if (c.querySelector("f"))
        throw Error("Paste values instead of formulas before importing.");
      const value =
        type === "s"
          ? shared[+v]
          : type === "inlineStr"
            ? c.querySelector("is")?.textContent
            : v;
      if (value === "" || value == null) continue;
      if (
        !/^[ABCD]\d+$/.test(a) ||
        !["inlineStr", "s", "str", "n", null].includes(type)
      )
        throw Error("Use plain data in columns A–D only.");
      out[a.charCodeAt(0) - 65] = value;
    }
    if (out.some(Boolean)) matrix.push(out);
  }
  const header = matrix.shift();
  if (
    !header ||
    !labels.every((h, i) => h.toLowerCase() === header[i].trim().toLowerCase())
  )
    throw Error("Headers must read Month, Revenue, Cost, Orders.");
  return check(matrix);
}
