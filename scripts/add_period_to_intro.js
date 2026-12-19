const fs = require("fs");
const content = fs.readFileSync("data/collins_books.js", "utf8");

let count = 0;
// 在 text 字段中，找到简介行（第三行）末尾加句号
// 格式: "text": "人物名\\n生卒年\\n简介\\n正文..."
let modified = content.replace(
  /"text": "((?:[^"\\]|\\.)*?)"/g,
  (match, textContent) => {
    let newText = textContent.replace(
      /^((?:[^\\n]*\\n){2})([^.!?\\n]+)(\\n)/,
      (m, p1, intro, p3) => {
        if (intro.match(/[.!?]$/)) return m;
        count++;
        return p1 + intro + "." + p3;
      }
    );
    return '"text": "' + newText + '"';
  }
);

fs.writeFileSync("data/collins_books.js", modified);
console.log("修改了", count, "处简介行");
