// Print tools/build_portfolio.py output (HTML) to an A4 PDF.
// Usage: node tools/render_pdf.js <portfolio.html> <portfolio.pdf>
const { chromium } = require("playwright");
const path = require("path");

(async () => {
  const [src, out] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + path.resolve(src), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: out,
    format: "A4",
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate:
      '<div style="width:100%;font-size:7px;color:#666b70;padding:0 17mm;display:flex;justify-content:space-between;font-family:Noto Sans KR,Noto Sans CJK KR,Malgun Gothic,sans-serif">' +
      '<span>강민석 · Security Consultant Portfolio</span><span class="pageNumber"></span></div>',
    margin: { top: "16mm", bottom: "18mm", left: "17mm", right: "17mm" },
  });
  await browser.close();
})();
