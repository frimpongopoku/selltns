"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download, FileSpreadsheet, Loader2, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { bulkUpdateProducts, getProducts, type BulkProductEdit } from "@/lib/api";
import { getCanonicalUrl } from "@/lib/canonical";
import { productPath } from "@/lib/product-path";
import { productName } from "@/lib/product-name";
import { productsToCsv, readProductCsv, readYesNo } from "@/lib/products-csv";
import { draftOf, editOf, type Draft } from "@/components/admin/bulk-edit-products-dialog";
import type { Product, Tenant } from "@/lib/types";

// Same cap as the API's bulk-update (MAX_BULK_EDIT_PRODUCTS).
const CHUNK = 200;

const FIELD_LABELS: Record<string, string> = {
  title: "name",
  description: "description",
  tags: "tags",
  price: "price",
  discountPrice: "sale price",
  affiliatePrice: "affiliate price",
  trackStock: "stock tracking",
  stock: "stock",
  sizes: "sizes",
  colors: "colors",
  isActive: "live",
};

type Change = { product: Product; edit: BulkProductEdit };
type Plan = { fileName: string; changes: Change[]; problems: string[]; unchanged: number };

// "GH₵1,250.00" → "1250.00": spreadsheets love to format prices.
const cleanPrice = (v: string) => v.replace(/gh₵|ghs|₵|,|\s/gi, "");

function planFrom(text: string, fileName: string, products: Product[]): Plan {
  const rows = readProductCsv(text);
  const byNumber = new Map(products.map((p) => [p.number, p]));
  const seen = new Set<number>();
  const changes: Change[] = [];
  const problems: string[] = [];
  let unchanged = 0;
  for (const { line, number, values: v } of rows) {
    if (number === null) {
      problems.push(`Line ${line}: no product number, so it was skipped. New products can't be added from a spreadsheet.`);
      continue;
    }
    const product = byNumber.get(number);
    if (!product) {
      problems.push(`Line ${line}: there's no product #${number}.`);
      continue;
    }
    if (seen.has(number)) {
      problems.push(`Line ${line}: product #${number} is in the file twice. Only the first row was used.`);
      continue;
    }
    seen.add(number);
    const draft: Draft = { ...draftOf(product) };
    if (v.Name !== undefined) draft.title = v.Name;
    if (v.Description !== undefined) draft.description = v.Description;
    if (v.Tags !== undefined) draft.tags = v.Tags;
    if (v.Price !== undefined) draft.price = cleanPrice(v.Price);
    if (v["Sale price"] !== undefined) draft.sale = cleanPrice(v["Sale price"]);
    if (v["Affiliate price"] !== undefined) draft.affiliate = cleanPrice(v["Affiliate price"]);
    if (v.Stock !== undefined) draft.stock = v.Stock.trim();
    if (v.Sizes !== undefined) draft.sizes = v.Sizes;
    if (v.Colors !== undefined) draft.colors = v.Colors;
    let badFlag: string | null = null;
    if (v["Track stock"] !== undefined && v["Track stock"].trim() !== "") {
      const b = readYesNo(v["Track stock"]);
      if (b === null) badFlag = 'Track stock should be "yes" or "no"';
      else draft.trackStock = b;
    }
    if (v.Live !== undefined && v.Live.trim() !== "") {
      const b = readYesNo(v.Live);
      if (b === null) badFlag ??= 'Live should be "yes" or "no"';
      else draft.isActive = b;
    }
    const { edit, error } = editOf(product, draft);
    const problem = badFlag ?? error;
    if (problem) problems.push(`Line ${line} (#${number} ${productName(product)}): ${problem}.`);
    else if (edit) changes.push({ product, edit });
    else unchanged++;
  }
  return { fileName, changes, problems, unchanged };
}

export function ProductSpreadsheetDialog({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [products, setProducts] = useState<Product[] | null>(null);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [applying, setApplying] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    setProducts(null);
    setPlan(null);
    try {
      setProducts(await getProducts(tenant.id));
    } catch {
      toast.error("Couldn't load your products.");
      setOpen(false);
    }
  }

  function download() {
    if (!products) return;
    const csv = productsToCsv(products, (p) => getCanonicalUrl(tenant, productPath(p)));
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tenant.slug}-products-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function upload(file: File) {
    if (!products) return;
    try {
      setPlan(planFrom(await file.text(), file.name, products));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't read that file.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function apply() {
    if (!plan || plan.changes.length === 0) return;
    setApplying(true);
    let saved = 0;
    try {
      for (let i = 0; i < plan.changes.length; i += CHUNK) {
        const chunk = plan.changes.slice(i, i + CHUNK).map((c) => c.edit);
        saved += (await bulkUpdateProducts(tenant.id, chunk)).products.length;
      }
      toast.success(`Updated ${saved} product${saved === 1 ? "" : "s"}`);
      setOpen(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't apply the changes", {
        description: saved > 0 ? `${saved} were updated before it stopped.` : undefined,
      });
      if (saved > 0) router.refresh();
    } finally {
      setApplying(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) load();
      }}
    >
      <DialogTrigger render={<Button variant="outline" className="gap-1.5" />}>
        <FileSpreadsheet className="h-4 w-4" />
        Spreadsheet
      </DialogTrigger>
      <DialogContent className="flex max-h-[88vh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit products in a spreadsheet</DialogTitle>
          <DialogDescription>
            Download your products, change them in Excel or Google Sheets, then upload the file. You&apos;ll see every
            change before it&apos;s saved.
          </DialogDescription>
        </DialogHeader>

        {products === null ? (
          <div className="flex justify-center py-10 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : plan === null ? (
          <div className="flex flex-col gap-3">
            <Step n={1} title="Download your products">
              <Button variant="outline" onClick={download} disabled={products.length === 0} className="gap-1.5">
                <Download className="h-4 w-4" />
                Download {products.length.toLocaleString("en-GH")} product{products.length === 1 ? "" : "s"} (CSV)
              </Button>
            </Step>
            <Step n={2} title="Edit names, descriptions, prices, stock and more">
              <p className="text-xs text-muted-foreground">
                Keep the Number column: it&apos;s how each row finds its product. Separate tags, sizes and colors with
                commas. You can delete columns you aren&apos;t changing.
              </p>
            </Step>
            <Step n={3} title="Upload the file">
              <input
                ref={fileRef}
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                id="product-csv"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f);
                }}
              />
              <Button onClick={() => fileRef.current?.click()} className="gap-1.5">
                <Upload className="h-4 w-4" />
                Choose CSV file
              </Button>
              <p className="mt-1.5 text-xs text-muted-foreground">
                In Google Sheets: File → Download → Comma-separated values (.csv).
              </p>
            </Step>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col gap-3">
            <p className="text-sm">
              <span className="font-medium break-all">{plan.fileName}</span>:{" "}
              {plan.changes.length === 0
                ? "nothing to change."
                : `${plan.changes.length.toLocaleString("en-GH")} product${plan.changes.length === 1 ? "" : "s"} will change`}
              {plan.unchanged > 0 && plan.changes.length > 0 ? `, ${plan.unchanged.toLocaleString("en-GH")} stay the same.` : "."}
            </p>
            <div className="min-h-0 flex-1 overflow-y-auto rounded-lg border">
              {plan.problems.length > 0 && (
                <ul className="space-y-1 border-b bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200">
                  {plan.problems.map((p) => (
                    <li key={p} className="break-words">{p}</li>
                  ))}
                </ul>
              )}
              <ul className="divide-y">
                {plan.changes.map(({ product, edit }) => (
                  <li key={product.id} className="flex items-baseline gap-2 px-3 py-2 text-sm">
                    <span className="shrink-0 font-mono text-xs text-muted-foreground">#{product.number}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate" title={productName(product)}>
                        {productName(product)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {Object.keys(edit)
                          .filter((k) => k !== "id")
                          .map((k) => FIELD_LABELS[k] ?? k)
                          .join(", ")}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            {plan.problems.length > 0 && plan.changes.length > 0 && (
              <p className="text-xs text-muted-foreground">Rows with a problem are left out. The rest can be saved.</p>
            )}
          </div>
        )}

        {plan && (
          <DialogFooter>
            <Button variant="outline" onClick={() => setPlan(null)} disabled={applying}>
              Choose another file
            </Button>
            <Button onClick={apply} disabled={applying || plan.changes.length === 0}>
              {applying ? "Saving…" : `Save ${plan.changes.length.toLocaleString("en-GH")} change${plan.changes.length === 1 ? "" : "s"}`}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 rounded-lg border p-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="mb-2 text-sm font-medium">{title}</p>
        {children}
      </div>
    </div>
  );
}
