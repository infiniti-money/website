// D1 giới hạn độ phức tạp của GLOB; chuẩn hóa bằng REPLACE theo từng tầng
// CTE, sau đó INSTR so khớp ký tự theo nghĩa đen. Không đưa đầu vào vào SQL.
const vietnamese = {
  a:"àáảãạăằắẳẵặâầấẩẫậ", e:"èéẻẽẹêềếểễệ", i:"ìíỉĩị",
  o:"òóỏõọôồốổỗộơờớởỡợ", u:"ùúủũụưừứửữự", y:"ỳýỷỹỵ", d:"đ",
};
const replacements = Object.entries(vietnamese).flatMap(([ascii, chars]) =>
  [...chars + chars.toUpperCase()].map(char => [char, ascii]));
for(const mark of ["\u0300","\u0301","\u0303","\u0309","\u0323","\u0302","\u0306","\u031b"]) replacements.push([mark,""]);
const layers = ["s0 AS MATERIALIZED (SELECT id,lower(name || ' ' || specs || ' ' || category || ' ' || tag) AS txt FROM products WHERE __CANDIDATES__)"];
let prev = "s0";
for(let i=0;i<replacements.length;i+=8){
  const expression = replacements.slice(i,i+8).reduce((expr,[from,to]) => "replace("+expr+",'"+from+"','"+to+"')","txt");
  const name = "s"+(layers.length);
  layers.push(name+" AS MATERIALIZED (SELECT id,"+expression+" AS txt FROM "+prev+")");
  prev=name;
}
const searchSql = "WITH "+layers.join(",")+" SELECT id FROM "+prev+" WHERE ";
/** @param {string} value */
export function normalizeCatalogTerm(value) {
  return value.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d");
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
  const terms=q.split(/\s+/).filter(Boolean).slice(0,8).map(normalizeCatalogTerm).filter(Boolean);
  if(terms.length){
    const candidates=clauses.join(" AND "), candidateArgs=[...args];
    clauses.push("id IN ("+searchSql.replace("__CANDIDATES__",candidates)+terms.map(()=> "instr(txt,?)>0").join(" AND ")+")");
    args.push(...candidateArgs,...terms);
  }
  const where = clauses.join(" AND ");
  const order = sort === "low" ? "price ASC,id ASC" : sort === "high" ? "price DESC,id ASC" : "rowid ASC";
  return { q, category, stock, sort, page, where, args, order };
}
