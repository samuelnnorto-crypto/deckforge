# DeckForge

[Live demo](https://samuelnnorto-crypto.github.io/deckforge/) · [中文说明](#中文说明)

The fictional Northline report turns six months of sales into four editable PowerPoint slides. Open the [Excel sample](samples/northline.xlsx), change June revenue, import it and check how the weighted margin changes. The export contains two native charts with embedded data, a table and editable text. The preview approximates the final layout.

![DeckForge workspace](docs/preview.png)

## Try it locally

Use the first worksheet with Month, Revenue, Cost and Orders in A–D. Supply 2–12 rows under 3 MB, unique short text labels, nonnegative USD amounts with up to two decimals and whole order counts. Paste values before import. Formulas and additional populated columns are rejected. Zero denominators display N/A. Processing uses bundled fflate 0.8.2 and PptxGenJS 4.0.1 with JSZip. See vendor for licenses. Changes are session-only.

Run `python -m http.server 8000 --bind 127.0.0.1` in the repository and open [localhost](http://127.0.0.1:8000/). Use `npm test` with Node.js 22 or newer. No dependency installation is needed. The demo processes the supplied sample in your browser. Inter and IBM Plex Mono licenses are in `fonts`. Developed and tested with help from Codex.

## 中文说明

[打开在线演示](https://samuelnnorto-crypto.github.io/deckforge/)

用虚构的 Northline 六个月经营数据制作四页可编辑 PowerPoint。下载 [Excel 样例](samples/northline.xlsx)，更改六月收入后导入，观察整体毛利率。导出文件包含两张内嵌数据的原生图表、一张表格和可编辑文字。网页预览与实际排版可能略有差异。

首张工作表 A–D 列依次为 Month、Revenue、Cost、Orders。使用 2–12 行数据、唯一短文本月份、非负美元金额（最多两位小数）及整数订单量，文件小于 3 MB。请先将公式转为数值，多余的非空列会被拒绝。分母为零时显示 N/A。使用 fflate、PptxGenJS 和 JSZip，许可见 vendor。关闭页面前请导出。

在仓库目录执行 `python -m http.server 8000 --bind 127.0.0.1` 并打开[本地页面](http://127.0.0.1:8000/)。使用 Node.js 22 或更新版本执行 `npm test`，无需安装依赖。演示样例在浏览器内处理。字体许可见 `fonts`。开发与测试使用了 Codex 辅助。
