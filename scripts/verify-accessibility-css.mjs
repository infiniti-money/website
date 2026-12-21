import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const focusSelector = css.match(/:is\(([^)]*)\):focus-visible\s*\{/);
assert(focusSelector, "Phải có quy tắc focus-visible dùng chung");
for (const selector of ["a", "button", "input", "select", "textarea", "summary", '[role="button"]', '[role="link"]', '[contenteditable="true"]']) {
  assert(focusSelector[1].includes(selector), `Thiếu focus-visible cho ${selector}`);
}
assert.match(css, /@media\s*\(forced-colors:\s*active\)[\s\S]*?outline:\s*3px solid Highlight/, "Chế độ tương phản bắt buộc phải giữ viền focus hệ thống");
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?animation-duration:\s*0\.01ms/, "Giảm thời lượng animation khi người dùng yêu cầu giảm chuyển động");
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?transition-duration:\s*0\.01ms/, "Giảm thời lượng transition khi người dùng yêu cầu giảm chuyển động");
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?scroll-behavior:\s*auto/, "Tắt cuộn mượt khi người dùng yêu cầu giảm chuyển động");
assert.match(css, /@media\s*\(prefers-reduced-transparency:\s*reduce\)/, "Có bề mặt dự phòng khi giảm độ trong suốt");
console.log("7 nhóm hợp đồng CSS accessibility đạt");
