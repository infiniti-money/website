// Chỉ dùng SQL cố định, mọi từ khóa và giá trị bộ lọc đều truyền bằng bind.
const vietnamese = {
  a:"aàáảãạăằắẳẵặâầấẩẫậ", e:"eèéẻẽẹêềếểễệ", i:"iìíỉĩị",
  o:"oòóỏõọôồốổỗộơờớởỡợ", u:"uùúủũụưừứửữự", y:"yỳýỷỹỵ", d:"dđ",
};
/** @param {string} word */
export function searchGlob(word) {
  const normalized = word.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d");
  return "*" + [...normalized].map(char => {
    const variants = vietnamese[/** @type {keyof typeof vietnamese} */(char)];
    if (variants) return "["+variants+variants.toUpperCase()+"]";
    if (/[a-z]/.test(char)) return "["+char+char.toUpperCase()+"]";
    return char === "*" ? "[*]" : char === "?" ? "[?]" : char === "[" ? "[[]" : char === "]" ? "[]]" : char;
  }).join("") + "*";
}
/** @param {URLSearchParams} params */
export function catalogQuery(params) {
  const q = (params.get("q") || "").trim().slice(0,100);
  const category = (params.get("category") || "").trim().slice(0,80);
  const stock = params.get("stock") === "1";
  const sort = params.get("sort") || "featured";
  const rawPage = Number(params.get("page") || 1);
  const page = Number.isSafeInteger(rawPage) && rawPage > 0 ? Math.min(rawPage,100000) : 1;
  const clauses = ["active=1"];
  /** @type {string[]} */
  const args = [];
  if (category) { clauses.push("category=?"); args.push(category); }
  if (stock) clauses.push("stock>0");
  for (const word of q.split(/\s+/).filter(Boolean).slice(0,8)) {
    clauses.push("(name || ' ' || specs || ' ' || category || ' ' || tag) GLOB ?");
    args.push(searchGlob(word));
  }
  const where = clauses.join(" AND ");
  const order = sort === "low" ? "price ASC,id ASC" : sort === "high" ? "price DESC,id ASC" : "rowid ASC";
  return { q, category, stock, sort, page, where, args, order };
}
