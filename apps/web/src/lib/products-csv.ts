import { priceInput } from "./money";
import type { Product } from "./types";

// Spreadsheet (CSV) export and import of products, for Excel, Google Sheets
// or Numbers. Rows are matched by product number (#), which never changes;
// a column left out of the file leaves that field as it is.

export const CSV_COLUMNS = [
  "Number",
  "Name",
  "Description",
  "Tags",
  "Price",
  "Sale price",
  "Affiliate price",
  "Track stock",
  "Stock",
  "Sizes",
  "Colors",
  "Live",
  "Link",
] as const;
type Column = (typeof CSV_COLUMNS)[number];

const yesNo = (b: boolean) => (b ? "yes" : "no");

function cell(value: string): string {
  // Quote anything with a comma, quote or line break; a leading =, +, - or @
  // gets an apostrophe so a spreadsheet doesn't run it as a formula.
  let v = value;
  if (/^[=+\-@]/.test(v) && !/^-?\d/.test(v)) v = `'${v}`;
  return /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

export function productsToCsv(products: Product[], linkOf: (p: Product) => string): string {
  const rows = [...products]
    .sort((a, b) => a.number - b.number)
    .map((p) =>
      [
        String(p.number),
        p.title,
        p.description,
        p.tags.join(", "),
        priceInput(p.price),
        priceInput(p.discountPrice),
        priceInput(p.affiliatePrice),
        yesNo(p.trackStock),
        String(p.stock),
        p.sizes.join(", "),
        p.colors.join(", "),
        yesNo(p.isActive),
        linkOf(p),
      ].map(cell),
    );
  // BOM so Excel opens it as UTF-8 (₵, accents, emoji); CRLF as Excel writes.
  return "\uFEFF" + [CSV_COLUMNS.join(","), ...rows.map((r) => r.join(","))].join("\r\n") + "\r\n";
}

/** RFC 4180 CSV: quoted fields with commas, quotes and line breaks. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const firstLine = src.slice(0, src.search(/\r?\n|$/));
  // Excel in many locales saves with ; (or a tab) instead of ,
  const delimiter = [",", ";", "\t"].reduce((best, d) =>
    firstLine.split(d).length > firstLine.split(best).length ? d : best,
  );
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += c;
    } else if (c === '"' && field === "") {
      quoted = true;
    } else if (c === delimiter) {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

export type CsvProductRow = {
  line: number;
  number: number | null;
  values: Partial<Record<Exclude<Column, "Number" | "Link">, string>>;
};

/**
 * Header-matched rows (case and spacing don't matter, columns can be in any
 * order or missing). Throws a readable message when the file can't be used.
 */
export function readProductCsv(text: string): CsvProductRow[] {
  const [header, ...body] = parseCsv(text);
  if (!header) throw new Error("That file is empty.");
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  const index = new Map<Column, number>();
  header.forEach((h, i) => {
    const column = CSV_COLUMNS.find((c) => norm(c) === norm(h));
    if (column && !index.has(column)) index.set(column, i);
  });
  if (!index.has("Number")) {
    throw new Error('The file needs a "Number" column. Download the spreadsheet from Selltns and edit that.');
  }
  return body.map((r, i) => {
    const get = (c: Column) => (index.has(c) ? (r[index.get(c)!] ?? "") : undefined);
    const raw = get("Number")!.trim().replace(/^#/, "");
    const values: CsvProductRow["values"] = {};
    for (const c of CSV_COLUMNS) {
      if (c === "Number" || c === "Link") continue;
      const v = get(c);
      // Undo the formula guard added on export.
      if (v !== undefined) values[c] = /^'[=+\-@]/.test(v) ? v.slice(1) : v;
    }
    return { line: i + 2, number: /^\d+$/.test(raw) ? Number(raw) : null, values };
  });
}

/** "yes" / "no" (and true/false, 1/0, y/n); null when it's neither. */
export function readYesNo(value: string): boolean | null {
  const v = value.trim().toLowerCase();
  if (["yes", "y", "true", "1"].includes(v)) return true;
  if (["no", "n", "false", "0"].includes(v)) return false;
  return null;
}
