"use client";

import type { ReactNode } from "react";
import {
  Check,
  Copy,
  Link2,
  Mail,
  Minus,
  Plus,
  QrCode,
  Star,
  ArrowUp,
  ArrowDown,
  Smartphone,
  Landmark,
  ShieldCheck,
  Globe,
  Users,
  Tag,
  House,
  ClipboardList,
  Package,
  LayoutGrid,
  MessageCircle,
  ChevronRight,
  Bug,
  Lightbulb,
  HelpCircle,
  Flag,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AdminLayout,
  BrowserFrame,
  Cursor,
  Line,
  MockButton,
  MockToast,
  PhoneFrame,
  Reveal,
  Stage,
  StatusPill,
  Text,
  Thumb,
  Toggle,
  useScenePhase,
  useStageRef,
} from "./mock-kit";

// One illustration per guide (keyed by guide slug in lib/guides.ts). Each
// takes the index of the step being read and plays that moment as a short
// loop: the cursor goes to the thing the step names, taps it, and the
// result appears. `ph` is the loop's phase (see useScenePhase).

type SceneProps = { step: number };

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-[1.4cqw] border bg-card p-[2cqw]", className)}>{children}</div>;
}

function Field({ label, value, cursor, active }: { label: string; value?: ReactNode; cursor?: string; active?: boolean }) {
  return (
    <div className="space-y-[0.8cqh]">
      <Text className="text-[2cqw] text-muted-foreground">{label}</Text>
      <div
        data-cursor={cursor}
        className={cn(
          "flex h-[5.5cqh] items-center rounded-[1cqw] border bg-background px-[1.6cqw] transition-[border-color,box-shadow] duration-200",
          active && "border-primary shadow-[0_0_0_0.5cqw_color-mix(in_oklab,var(--primary)_15%,transparent)]",
        )}
      >
        {value ?? <Line w={40} />}
      </div>
    </div>
  );
}

function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-[2.5cqh] flex items-center justify-between gap-[2cqw]">
      <Text className="text-[3.2cqw] font-semibold">{children}</Text>
      {action}
    </div>
  );
}

/* ---------------------------------------------------------------- start */

const SETUP_ROWS = ["Logo and contact", "Pick a look", "Get paid", "Add products", "Share your link"];

function GettingStarted({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const done = (i: number) => i < step || (i === step && ph === 2);
  const palette = ["#7c3aed", "#e07a5f", "#0f766e"][step === 1 ? ph : step > 1 ? 2 : 0];
  return (
    <Stage stageRef={ref} label="Setting up a shop step by step">
      <BrowserFrame>
        <AdminLayout active={["settings", "settings", "payments", "products", "dashboard"][step]}>
          <div className="flex h-full gap-[2.5cqw]">
            <Card className="w-[44%] space-y-[1.4cqh] self-start">
              <Text className="font-semibold">Getting started</Text>
              {SETUP_ROWS.map((row, i) => (
                <div
                  key={row}
                  data-cursor={i === step ? "row" : undefined}
                  className={cn(
                    "flex items-center gap-[1.2cqw] rounded-[1cqw] px-[1cqw] py-[0.8cqh] transition-colors duration-300",
                    i === step && "bg-muted",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-[3cqw] shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
                      done(i) && "border-emerald-600 bg-emerald-600 text-white",
                    )}
                  >
                    {done(i) && <Check className="size-[2cqw]" strokeWidth={3} />}
                  </span>
                  <Text className={cn("text-[2.1cqw]", done(i) && "text-muted-foreground line-through")}>{row}</Text>
                </div>
              ))}
            </Card>
            <div className="relative flex-1">
              {/* A tiny storefront that fills in as the steps are done. */}
              <div className="overflow-hidden rounded-[1.4cqw] border bg-background">
                <div className="flex items-center gap-[1.2cqw] p-[1.6cqw]" style={{ background: `${palette}18` }}>
                  <Reveal show={step > 0 || ph >= 1} from="scale">
                    <span
                      className="block size-[5cqw] rounded-full transition-colors duration-500"
                      style={{ background: palette }}
                    />
                  </Reveal>
                  <div className="flex-1 space-y-[0.6cqh]">
                    <Text className="text-[2.2cqw] font-semibold">Ama&apos;s Closet</Text>
                    <Reveal show={step > 0 || ph >= 1}>
                      <Text className="text-[1.8cqw] text-muted-foreground">024 555 0182</Text>
                    </Reveal>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-[1cqw] p-[1.6cqw]">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <Reveal key={i} show={step > 3 || (step === 3 && ph >= 1)} from="scale" delay={i * 60}>
                      <Thumb i={i} className="aspect-square" />
                    </Reveal>
                  ))}
                </div>
                <div className="px-[1.6cqw] pb-[1.6cqw]">
                  <Reveal show={step > 2 || (step === 2 && ph >= 1)}>
                    <div className="flex items-center gap-[1cqw] rounded-[1cqw] border p-[1cqw]">
                      <Smartphone className="size-[2.4cqw] text-amber-600" />
                      <Text className="text-[1.9cqw]">MTN MoMo · Preferred</Text>
                    </div>
                  </Reveal>
                </div>
              </div>
              <MockToast show={step === 4 && ph === 2}>Link copied</MockToast>
            </div>
          </div>
        </AdminLayout>
      </BrowserFrame>
      <Cursor target="row" tap={ph === 1} />
    </Stage>
  );
}

/* ------------------------------------------------------------- products */

function AddProducts({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["save", "thumb", "size", "stock-toggle", "create-all"];
  return (
    <Stage stageRef={ref} label="Adding a product">
      <BrowserFrame url="selltns.com/admin/products">
        <AdminLayout active="products">
          {step === 4 ? (
            <div className="space-y-[1.4cqh]">
              <PageTitle action={<MockButton pressed={ph === 1}><span data-cursor="create-all">Create 4 products</span></MockButton>}>
                Add several products
              </PageTitle>
              {[0, 1, 2, 3].map((i) => (
                <Reveal key={i} show delay={i * 70}>
                  <div className="flex items-center gap-[1.6cqw] rounded-[1cqw] border p-[1cqw]">
                    <Thumb i={i} className="size-[6cqw] shrink-0" />
                    <Line w={30} strong />
                    <span className="ml-auto flex items-center gap-[1cqw]">
                      <Text className="text-[2cqw] text-muted-foreground">GHS {[120, 85, 240, 60][i]}</Text>
                      <span
                        className={cn(
                          "flex size-[3cqw] items-center justify-center rounded-full transition-colors duration-300",
                          ph === 2 ? "bg-emerald-600 text-white" : "border",
                        )}
                        style={{ transitionDelay: `${i * 90}ms` }}
                      >
                        {ph === 2 && <Check className="size-[2cqw]" strokeWidth={3} />}
                      </span>
                    </span>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="flex h-full gap-[2.5cqw]">
              <div className="w-[38%] space-y-[1.2cqh]">
                <Text className="text-[2cqw] text-muted-foreground">Photos</Text>
                <div className="relative">
                  <Thumb i={0} className="aspect-square w-full" style={{ objectPosition: "top" }} />
                  {step === 1 && (
                    <Reveal show={ph >= 1} from="scale" className="absolute inset-0">
                      <span
                        className="absolute size-[5cqw] rounded-full border-[0.5cqw] border-white shadow"
                        style={{
                          left: "55%",
                          top: ph === 2 ? "28%" : "50%",
                          transform: "translate(-50%,-50%)",
                          transition: "top 600ms cubic-bezier(0.77,0,0.175,1)",
                        }}
                      />
                    </Reveal>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-[1cqw]">
                  {[1, 2].map((i) => (
                    <Reveal key={i} show={step !== 1 || ph >= 1} from="scale" delay={i * 80}>
                      <Thumb i={i} className="aspect-square" />
                    </Reveal>
                  ))}
                  <span
                    data-cursor="thumb"
                    className="flex aspect-square items-center justify-center rounded-[1.2cqw] border border-dashed text-muted-foreground"
                  >
                    <Plus className="size-[2.6cqw]" />
                  </span>
                </div>
              </div>
              <div className="flex-1 space-y-[1.6cqh]">
                <Field label="Name" value={<Text>Linen two-piece set</Text>} />
                <Field label="Price (GHS)" value={<Text>250.00</Text>} />
                {step === 2 && (
                  <Reveal show>
                    <Text className="mb-[0.8cqh] text-[2cqw] text-muted-foreground">Sizes</Text>
                    <div className="flex gap-[1cqw]">
                      {["S", "M", "L", "XL"].map((s, i) => (
                        <Reveal key={s} show={ph >= 1 || i < 1} from="scale" delay={i * 70}>
                          <span
                            data-cursor={i === 0 ? "size" : undefined}
                            className="inline-flex h-[5cqh] min-w-[5cqw] items-center justify-center rounded-[1cqw] border px-[1cqw] text-[2cqw]"
                          >
                            {s}
                          </span>
                        </Reveal>
                      ))}
                    </div>
                    <div className="mt-[1.4cqh] flex gap-[1cqw]">
                      {["#111827", "#e07a5f", "#4f9d8b"].map((c, i) => (
                        <Reveal key={c} show={ph >= 2} from="scale" delay={i * 70}>
                          <span className="block size-[3.6cqw] rounded-full border-2 border-background shadow" style={{ background: c }} />
                        </Reveal>
                      ))}
                    </div>
                  </Reveal>
                )}
                {step === 3 && (
                  <Reveal show className="space-y-[1.4cqh]">
                    <div className="flex items-center justify-between rounded-[1cqw] border p-[1.2cqw]">
                      <Text>Always in stock</Text>
                      <span data-cursor="stock-toggle">
                        <Toggle on={ph === 0} />
                      </span>
                    </div>
                    <Reveal show={ph >= 1}>
                      <Field label="How many in stock" value={<Text className="tabular-nums">{ph === 2 ? "12" : ""}</Text>} active={ph === 1} />
                    </Reveal>
                  </Reveal>
                )}
                {step < 2 && (
                  <div className="pt-[1cqh]">
                    <MockButton pressed={step === 0 && ph === 1}>
                      <span data-cursor="save">Save product</span>
                    </MockButton>
                  </div>
                )}
              </div>
            </div>
          )}
          <MockToast show={step === 0 && ph === 2}>Product saved</MockToast>
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ----------------------------------------------------------- photo drop */

function PhotoDrop({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const team = step === 1;
  const targets = ["copy", "group", "remove", "create", "link-toggle"];
  return (
    <Stage stageRef={ref} label="Using Photo Drop with your team">
      {team ? (
        <PhoneFrame>
          <div className="space-y-[1.4cqh] p-[2cqw]">
            <Text className="text-[2.4cqw] font-semibold">Drop photos</Text>
            <div className="grid grid-cols-2 gap-[1.2cqw]">
              {[0, 1, 2, 3].map((i) => (
                <Reveal key={i} show={ph >= 1 || i < 2} from="scale" delay={i * 80}>
                  <div
                    data-cursor={i === 1 ? "group" : undefined}
                    className={cn(
                      "relative rounded-[1.2cqw] transition-shadow duration-300",
                      ph === 2 && i < 2 && "shadow-[0_0_0_0.6cqw_var(--primary)]",
                    )}
                  >
                    <Thumb i={i === 1 ? 0 : i} className="aspect-square w-full" />
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal show={ph === 2}>
              <div className="space-y-[1cqh] rounded-[1.2cqw] border p-[1.4cqw]">
                <Text className="text-[2cqw]">GHS 180 · S M L</Text>
                <MockButton className="w-full">Save item</MockButton>
              </div>
            </Reveal>
          </div>
        </PhoneFrame>
      ) : (
        <BrowserFrame url="selltns.com/admin/gallery/photo-drop">
          <AdminLayout active="gallery">
            <PageTitle
              action={
                step === 3 ? (
                  <MockButton pressed={ph === 1}>
                    <span data-cursor="create">Create products</span>
                  </MockButton>
                ) : (
                  <MockButton variant="outline" pressed={step === 0 && ph === 1}>
                    <Copy className="size-[2cqw]" />
                    <span data-cursor="copy">Copy team link</span>
                  </MockButton>
                )
              }
            >
              Photo drop
            </PageTitle>
            {step === 4 ? (
              <Card className="flex items-center justify-between">
                <div className="space-y-[0.8cqh]">
                  <Text className="font-medium">Team link</Text>
                  <Text className="text-[2cqw] text-muted-foreground">
                    {ph >= 1 ? "Off. The link won't open." : "On. Anyone with the link can add photos."}
                  </Text>
                </div>
                <span data-cursor="link-toggle">
                  <Toggle on={ph === 0} />
                </span>
              </Card>
            ) : (
              <div className="grid grid-cols-4 gap-[1.4cqw]">
                {[0, 1, 2, 3, 4, 5, 0, 2].map((t, i) => {
                  const removed = step === 2 && ph >= 2 && i === 2;
                  const selected = step === 3 && ph >= 0 && i < 3;
                  return (
                    <div
                      key={i}
                      data-cursor={i === 2 ? "remove" : undefined}
                      className={cn(
                        "relative rounded-[1.2cqw] transition-[opacity,transform,box-shadow] duration-300",
                        removed && "scale-90 opacity-0",
                        selected && "shadow-[0_0_0_0.6cqw_var(--primary)]",
                        step === 0 && "opacity-60",
                      )}
                    >
                      <Thumb i={t} className="aspect-square w-full" />
                      {(step === 2 || step === 3) && (
                        <span className="absolute bottom-[0.6cqw] left-[0.6cqw] rounded-full bg-background/90 px-[1cqw] text-[1.7cqw]">
                          GHS {[180, 95, 60, 240, 120, 75, 180, 60][i]}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
            <MockToast show={(step === 0 && ph === 2) || (step === 3 && ph === 2)}>
              {step === 0 ? "Link copied. Paste it in your team chat" : "3 products created"}
            </MockToast>
          </AdminLayout>
        </BrowserFrame>
      )}
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ----------------------------------------------------------- team sheet */

function TeamSheet({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["sheet-toggle", "price", "publish"];
  return (
    <Stage stageRef={ref} label="Reviewing your team's product changes">
      {step === 1 ? (
        <PhoneFrame>
          <div className="space-y-[1.2cqh] p-[2cqw]">
            <Text className="text-[2.4cqw] font-semibold">Product sheet</Text>
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-[1.2cqw] rounded-[1cqw] border p-[1cqw]">
                <Thumb i={i} className="size-[6cqw] shrink-0" />
                <div className="min-w-0 flex-1 space-y-[0.6cqh]">
                  <Line w={70} strong />
                  <span
                    data-cursor={i === 0 ? "price" : undefined}
                    className={cn(
                      "block rounded-[0.8cqw] border px-[1cqw] text-[2cqw] tabular-nums transition-colors",
                      i === 0 && ph >= 1 && "border-primary",
                    )}
                  >
                    GHS {i === 0 ? (ph === 2 ? "100" : "120") : [0, 85, 240][i]}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <MockToast show={ph === 2}>Sent for review</MockToast>
        </PhoneFrame>
      ) : (
        <BrowserFrame url="selltns.com/admin/products/sheet">
          <AdminLayout active="products">
            <PageTitle>Team sheet</PageTitle>
            {step === 0 ? (
              <Card className="space-y-[1.4cqh]">
                <div className="flex items-center justify-between">
                  <Text className="font-medium">Team link</Text>
                  <span data-cursor="sheet-toggle">
                    <Toggle on={ph >= 1} />
                  </span>
                </div>
                <Reveal show={ph >= 1}>
                  <div className="flex items-center gap-[1cqw] rounded-[1cqw] bg-muted p-[1.2cqw]">
                    <Link2 className="size-[2.2cqw]" />
                    <Text className="text-[2cqw] text-muted-foreground">selltns.com/sheet/k3f9…</Text>
                  </div>
                </Reveal>
                <Reveal show={ph >= 2}>
                  <Text className="text-[2cqw] text-muted-foreground">Showing all your products</Text>
                </Reveal>
              </Card>
            ) : (
              <Card className="space-y-[1.4cqh]">
                <div className="flex items-center gap-[1.6cqw]">
                  <Thumb i={0} className="size-[7cqw] shrink-0" />
                  <div className="flex-1 space-y-[0.6cqh]">
                    <Text className="font-medium">Linen two-piece set</Text>
                    <Text className="text-[2.1cqw]">
                      Price <span className="text-muted-foreground line-through">GHS 120</span>{" "}
                      <span className="font-semibold text-emerald-600">GHS 100</span>
                    </Text>
                  </div>
                  <MockButton pressed={ph === 1} variant={ph === 2 ? "success" : "primary"}>
                    <span data-cursor="publish">{ph === 2 ? "Published" : "Publish"}</span>
                  </MockButton>
                </div>
              </Card>
            )}
          </AdminLayout>
        </BrowserFrame>
      )}
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ---------------------------------------------------------- collections */

function Collections({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const swapped = step === 1 && ph >= 2;
  const order = swapped ? [1, 0, 2] : [0, 1, 2];
  const targets = ["collection-save", "move-up", "collection-toggle"];
  return (
    <Stage stageRef={ref} label="Building a collection">
      <BrowserFrame url="selltns.com/admin/collections">
        <AdminLayout active="collections">
          <PageTitle
            action={
              step === 2 ? (
                <span data-cursor="collection-toggle" className="flex items-center gap-[1cqw]">
                  <Text className="text-[2cqw]">{ph >= 1 ? "Live" : "Hidden"}</Text>
                  <Toggle on={ph >= 1} />
                </span>
              ) : (
                <MockButton pressed={step === 0 && ph === 1}>
                  <span data-cursor="collection-save">Save</span>
                </MockButton>
              )
            }
          >
            New arrivals
          </PageTitle>
          <div className="flex gap-[2.5cqw]">
            <Thumb i={2} className="aspect-[4/5] w-[30%] shrink-0" />
            <div className="flex-1 space-y-[1.2cqh]">
              {order.map((p, idx) => (
                <div
                  key={p}
                  className="flex items-center gap-[1.4cqw] rounded-[1cqw] border bg-background p-[1cqw]"
                  style={{ transition: "transform 500ms cubic-bezier(0.77,0,0.175,1)" }}
                >
                  <Thumb i={p + 3} className="size-[6cqw] shrink-0" />
                  <Line w={45} strong />
                  <span className="ml-auto flex gap-[0.6cqw] text-muted-foreground">
                    <ArrowUp
                      data-cursor={p === 1 && idx === 1 ? "move-up" : undefined}
                      className="size-[2.6cqw]"
                    />
                    <ArrowDown className="size-[2.6cqw]" />
                  </span>
                </div>
              ))}
            </div>
          </div>
          <MockToast show={step === 0 && ph === 2}>Collection saved</MockToast>
          <MockToast show={step === 2 && ph === 2}>Now on your storefront</MockToast>
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ---------------------------------------------------------------- orders */

function CustomerCart({ ph }: { ph: number }) {
  return (
    <PhoneFrame>
      <div className="space-y-[1.4cqh] p-[2cqw]">
        <Text className="text-[2.4cqw] font-semibold">Your cart</Text>
        {[0, 3].map((t, i) => (
          <div key={t} className="flex items-center gap-[1.2cqw]">
            <Thumb i={t} className="size-[6cqw] shrink-0" />
            <div className="flex-1 space-y-[0.5cqh]">
              <Line w={70} strong />
              <Text className="text-[1.9cqw] text-muted-foreground">GHS {[250, 60][i]}</Text>
            </div>
          </div>
        ))}
        <Field label="Full name" value={<Text>Kofi Mensah</Text>} />
        <Field label="Phone" value={<Text>055 123 4567</Text>} />
        <MockButton className="w-full" pressed={ph === 1}>
          <span data-cursor="request">Send order request</span>
        </MockButton>
      </div>
      <MockToast show={ph === 2}>Tracking link sent</MockToast>
    </PhoneFrame>
  );
}

function CustomerPay({ ph }: { ph: number }) {
  return (
    <PhoneFrame>
      <div className="space-y-[1.4cqh] p-[2cqw]">
        <Text className="text-[2.4cqw] font-semibold">Choose a way to pay</Text>
        <div className="space-y-[0.8cqh] rounded-[1.2cqw] border-2 border-primary p-[1.4cqw]">
          <div className="flex items-center gap-[1cqw]">
            <Smartphone className="size-[2.4cqw] text-amber-600" />
            <Text className="font-medium">MTN MoMo</Text>
            <Star className="ml-auto size-[2.2cqw] fill-amber-400 text-amber-400" />
          </div>
          <Text className="text-[2cqw] tabular-nums">024 555 0182</Text>
          <Text className="text-[1.9cqw] text-muted-foreground">Ama Owusu</Text>
          <MockButton variant="outline" className="w-full" pressed={ph === 1}>
            <Copy className="size-[2cqw]" />
            <span data-cursor="copy-number">Copy number</span>
          </MockButton>
        </div>
        <div className="flex items-center gap-[1cqw] rounded-[1.2cqw] border p-[1.4cqw]">
          <Landmark className="size-[2.4cqw] text-sky-700" />
          <Text>GCB Bank</Text>
        </div>
      </div>
      <MockToast show={ph === 2}>Copied</MockToast>
    </PhoneFrame>
  );
}

function Orders({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["request", "qty-minus", "confirm", "copy-number", "complete"];
  const status = step <= 1 ? "Pending" : step === 2 ? (ph >= 2 ? "Confirmed" : "Pending") : step === 3 ? "Confirmed" : ph >= 2 ? "Completed" : "Confirmed";
  const qty = step === 1 && ph >= 2 ? 1 : step >= 2 ? 1 : 2;
  return (
    <Stage stageRef={ref} label="How an order moves from request to completed">
      {step === 0 ? (
        <CustomerCart ph={ph} />
      ) : step === 3 ? (
        <CustomerPay ph={ph} />
      ) : (
        <BrowserFrame url="selltns.com/admin/orders">
          <AdminLayout active="orders">
            <PageTitle action={<StatusPill status={status} />}>Kofi Mensah</PageTitle>
            <Card className="space-y-[1.4cqh]">
              {[0, 3].map((t, i) => (
                <div key={t} className="flex items-center gap-[1.4cqw]">
                  <Thumb i={t} className="size-[6cqw] shrink-0" />
                  <Line w={35} strong />
                  <span className="ml-auto flex items-center gap-[1cqw]">
                    {step === 1 && i === 1 && (
                      <span data-cursor="qty-minus" className="flex size-[3.2cqw] items-center justify-center rounded-full border">
                        <Minus className="size-[2cqw]" />
                      </span>
                    )}
                    <Text className="w-[4cqw] text-center text-[2.1cqw] tabular-nums">×{i === 1 ? qty : 1}</Text>
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between border-t pt-[1.4cqh]">
                <Text className="font-semibold tabular-nums">GHS {250 + 60 * (qty)}</Text>
                {step === 2 && (
                  <MockButton pressed={ph === 1}>
                    <span data-cursor="confirm">Confirm order</span>
                  </MockButton>
                )}
                {step === 4 && (
                  <MockButton variant="success" pressed={ph === 1}>
                    <span data-cursor="complete">Mark completed</span>
                  </MockButton>
                )}
              </div>
            </Card>
            {step === 2 && (
              <Reveal show={ph >= 2} className="mt-[2cqh]">
                <div className="flex items-center gap-[1.2cqw] rounded-[1cqw] bg-sky-50 p-[1.4cqw] text-sky-900 dark:bg-sky-950 dark:text-sky-200">
                  <Mail className="size-[2.4cqw]" />
                  <Text className="text-[2cqw]">Customer emailed. Payment page unlocked.</Text>
                </div>
              </Reveal>
            )}
          </AdminLayout>
        </BrowserFrame>
      )}
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

function RecordOrder({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["record", "qty-plus", "record-save"];
  return (
    <Stage stageRef={ref} label="Recording an order made outside your storefront">
      <BrowserFrame url="selltns.com/admin/orders/new">
        <AdminLayout active="orders">
          <PageTitle
            action={
              step === 0 ? (
                <MockButton pressed={ph === 1}>
                  <Plus className="size-[2cqw]" />
                  <span data-cursor="record">Record an order</span>
                </MockButton>
              ) : undefined
            }
          >
            {step === 0 ? "Orders" : "Record an order"}
          </PageTitle>
          {step === 0 ? (
            <div className="space-y-[1.2cqh]">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-[1.6cqw] rounded-[1cqw] border p-[1.2cqw]">
                  <Line w={25} strong />
                  <Line w={15} />
                  <span className="ml-auto">
                    <StatusPill status={["Pending", "Confirmed", "Completed"][i] as "Pending"} />
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-[1.6cqh]">
              <Card className="flex items-center gap-[1.6cqw]">
                <Thumb i={1} className="size-[6cqw] shrink-0" />
                <Text className="flex-1">Woven tote bag</Text>
                <span className="flex items-center gap-[1cqw]">
                  <Minus className="size-[2.2cqw] text-muted-foreground" />
                  <Text className="w-[3cqw] text-center tabular-nums">{step === 1 && ph >= 2 ? 3 : step === 2 ? 3 : 2}</Text>
                  <span data-cursor="qty-plus">
                    <Plus className="size-[2.2cqw]" />
                  </span>
                </span>
              </Card>
              <div className="grid grid-cols-2 gap-[2cqw]">
                <Field label="Customer" value={<Text>Efua</Text>} />
                <Field label="Phone" value={<Text>020 111 2233</Text>} />
              </div>
              {step === 2 && (
                <MockButton pressed={ph === 1}>
                  <span data-cursor="record-save">Save order</span>
                </MockButton>
              )}
            </div>
          )}
          <MockToast show={step === 2 && ph === 2}>Order recorded. Stock updated</MockToast>
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* -------------------------------------------------------------- payments */

function Payments({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  if (step === 2) {
    return (
      <Stage stageRef={ref} label="What customers see on your payment page">
        <CustomerPay ph={ph} />
        <Cursor target="copy-number" tap={ph === 1} />
      </Stage>
    );
  }
  return (
    <Stage stageRef={ref} label="Adding a payment method">
      <BrowserFrame url="selltns.com/admin/payments">
        <AdminLayout active="payments">
          <PageTitle
            action={
              <MockButton pressed={step === 0 && ph === 1}>
                <Plus className="size-[2cqw]" />
                <span data-cursor="add-method">Add method</span>
              </MockButton>
            }
          >
            Payment methods
          </PageTitle>
          <div className="space-y-[1.4cqh]">
            <Reveal show={step === 1 || ph >= 2}>
              <Card className="flex items-center gap-[1.4cqw]">
                <Smartphone className="size-[3cqw] text-amber-600" />
                <div className="flex-1 space-y-[0.4cqh]">
                  <Text className="font-medium">MTN MoMo</Text>
                  <Text className="text-[2cqw] text-muted-foreground tabular-nums">024 555 0182 · Ama Owusu</Text>
                </div>
                <span data-cursor="preferred">
                  <Star
                    className={cn(
                      "size-[3cqw] transition-colors duration-300",
                      step === 1 && ph >= 1 ? "fill-amber-400 text-amber-400" : "text-muted-foreground",
                    )}
                  />
                </span>
              </Card>
            </Reveal>
            <Card className="flex items-center gap-[1.4cqw] opacity-70">
              <Landmark className="size-[3cqw] text-sky-700" />
              <div className="flex-1 space-y-[0.4cqh]">
                <Text className="font-medium">GCB Bank</Text>
                <Line w={50} />
              </div>
              <Star className="size-[3cqw] text-muted-foreground" />
            </Card>
          </div>
          <MockToast show={step === 1 && ph === 2}>Set as preferred</MockToast>
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={step === 0 ? "add-method" : "preferred"} tap={ph === 1} />
    </Stage>
  );
}

/* ------------------------------------------------------------- preorders */

function Preorders({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["preorder-toggle", "confirm-pre", "post-update", "request-balance"];
  return (
    <Stage stageRef={ref} label="Taking a pre-order with a deposit">
      <BrowserFrame url="selltns.com/admin/preorders">
        <AdminLayout active="collections">
          {step === 0 ? (
            <>
              <PageTitle>Bridal kente, March</PageTitle>
              <Card className="space-y-[1.6cqh]">
                <div className="flex items-center justify-between">
                  <Text className="font-medium">Pre-order collection</Text>
                  <span data-cursor="preorder-toggle">
                    <Toggle on={ph >= 1} />
                  </span>
                </div>
                <Reveal show={ph >= 1} className="flex gap-[1.4cqw]">
                  <span className="rounded-[1cqw] border-2 border-primary px-[1.6cqw] py-[1cqh] text-[2cqw]">A deposit now · 30%</span>
                  <span className="rounded-[1cqw] border px-[1.6cqw] py-[1cqh] text-[2cqw] text-muted-foreground">The full amount now</span>
                </Reveal>
              </Card>
            </>
          ) : (
            <>
              <PageTitle action={<StatusPill status={step === 1 && ph < 2 ? "Pending" : "Confirmed"} />}>Pre-order · Adwoa</PageTitle>
              <Card className="space-y-[1.2cqh]">
                <div className="flex justify-between">
                  <Text className="text-muted-foreground">Deposit due now</Text>
                  <Text className="font-medium tabular-nums">
                    GHS 360 {step >= 2 && <Check className="inline size-[2.2cqw] text-emerald-600" />}
                  </Text>
                </div>
                <div className="flex justify-between">
                  <Text className="text-muted-foreground">Balance due later</Text>
                  <Text className="font-medium tabular-nums">
                    GHS 840{" "}
                    {step === 3 && ph >= 2 && <span className="text-[1.8cqw] text-amber-600">Requested</span>}
                  </Text>
                </div>
                <div className="flex gap-[1.4cqw] border-t pt-[1.4cqh]">
                  {step === 1 && (
                    <MockButton pressed={ph === 1}>
                      <span data-cursor="confirm-pre">Confirm order</span>
                    </MockButton>
                  )}
                  {step === 2 && (
                    <MockButton variant="outline" pressed={ph === 1}>
                      <span data-cursor="post-update">Post an update</span>
                    </MockButton>
                  )}
                  {step === 3 && (
                    <MockButton variant="outline" pressed={ph === 1}>
                      <span data-cursor="request-balance">Request balance</span>
                    </MockButton>
                  )}
                </div>
              </Card>
              {step === 2 && (
                <Reveal show={ph >= 2} className="mt-[2cqh]">
                  <div className="flex items-center gap-[1.2cqw] rounded-[1cqw] bg-muted p-[1.4cqw]">
                    <Mail className="size-[2.4cqw]" />
                    <Text className="text-[2cqw]">&ldquo;Fabric sourced&rdquo; emailed to Adwoa</Text>
                  </div>
                </Reveal>
              )}
            </>
          )}
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ------------------------------------------------------------ affiliates */

function Affiliates({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["invite", "visibility", "resell-price", "disclosure"];
  return (
    <Stage stageRef={ref} label="Working with affiliate shops">
      <BrowserFrame url={step === 2 ? "selltns.com/admin/resell" : "selltns.com/admin/affiliates"}>
        <AdminLayout active={step === 2 ? "products" : "settings"}>
          {step === 0 && (
            <>
              <PageTitle
                action={
                  <MockButton pressed={ph === 1}>
                    <Users className="size-[2cqw]" />
                    <span data-cursor="invite">Invite affiliate</span>
                  </MockButton>
                }
              >
                Affiliates
              </PageTitle>
              <Reveal show={ph >= 2}>
                <Card className="space-y-[1.4cqh]">
                  <Field label="Shop" value={<Text>Kente Corner</Text>} />
                  <Field label="Price cap" value={<Text>Up to GHS 30 above your price</Text>} active />
                </Card>
              </Reveal>
            </>
          )}
          {step === 1 && (
            <>
              <PageTitle>Linen two-piece set</PageTitle>
              <Card className="space-y-[1.2cqh]">
                {["Visible to all affiliates", "Hidden from all affiliates", "Hidden from select affiliates"].map((o, i) => {
                  const on = ph >= 1 ? i === 2 : i === 0;
                  return (
                    <div key={o} data-cursor={i === 2 ? "visibility" : undefined} className="flex items-center gap-[1.2cqw]">
                      <span
                        className={cn(
                          "flex size-[2.8cqw] items-center justify-center rounded-full border transition-colors",
                          on && "border-primary",
                        )}
                      >
                        {on && <span className="size-[1.4cqw] rounded-full bg-primary" />}
                      </span>
                      <Text>{o}</Text>
                    </div>
                  );
                })}
              </Card>
            </>
          )}
          {step === 2 && (
            <>
              <PageTitle>Products I resell</PageTitle>
              <Card className="flex items-center gap-[1.4cqw]">
                <Thumb i={4} className="size-[7cqw] shrink-0" />
                <div className="flex-1 space-y-[0.5cqh]">
                  <Text className="font-medium">Leather watch</Text>
                  <Text className="text-[1.9cqw] text-muted-foreground">From Kente Corner · cap GHS 230</Text>
                </div>
                <span
                  data-cursor="resell-price"
                  className={cn("rounded-[1cqw] border px-[1.4cqw] py-[0.8cqh] text-[2.1cqw] tabular-nums", ph >= 1 && "border-primary")}
                >
                  GHS {ph >= 2 ? "220" : "200"}
                </span>
                <Toggle on />
              </Card>
            </>
          )}
          {step === 3 && (
            <>
              <PageTitle>Affiliates</PageTitle>
              <Card className="flex items-center justify-between gap-[2cqw]">
                <div className="space-y-[0.6cqh]">
                  <Text className="font-medium">Show affiliate relationships publicly</Text>
                  <Text className="text-[1.9cqw] text-muted-foreground">Lists partner shops in your footer</Text>
                </div>
                <span data-cursor="disclosure">
                  <Toggle on={ph >= 1} />
                </span>
              </Card>
            </>
          )}
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ------------------------------------------------------------ storefront */

const PALETTES = ["#7c3aed", "#e07a5f", "#0f766e", "#111827"];

function Storefront({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const color = step === 0 ? PALETTES[ph] : PALETTES[2];
  const tagline = "Handmade in Accra, worn everywhere";
  return (
    <Stage stageRef={ref} label="Changing how your storefront looks">
      <BrowserFrame url="selltns.com/admin/configure" style={{ right: "40cqw" }}>
        <AdminLayout active="settings">
          {step === 0 && (
            <>
              <Text className="mb-[2cqh] font-semibold">Storefront theme</Text>
              <div className="grid grid-cols-2 gap-[1.4cqw]">
                {PALETTES.map((p, i) => (
                  <span
                    key={p}
                    data-cursor={i === ph ? "palette" : undefined}
                    className={cn(
                      "h-[8cqh] rounded-[1cqw] border-2 transition-colors",
                      PALETTES[ph] === p ? "border-foreground" : "border-transparent",
                    )}
                    style={{ background: `linear-gradient(135deg, ${p}, ${p}88)` }}
                  />
                ))}
              </div>
            </>
          )}
          {step === 1 && (
            <div className="space-y-[1.4cqh]">
              <Text className="font-semibold">Storefront copy</Text>
              <Field
                label="Tagline"
                cursor="tagline"
                active
                value={<Text>{tagline.slice(0, ph === 0 ? 0 : ph === 1 ? 14 : tagline.length)}</Text>}
              />
            </div>
          )}
          {step === 2 && (
            <div className="space-y-[1.2cqh]">
              <Text className="font-semibold">Story page</Text>
              {[0, 1].map((i) => (
                <Reveal key={i} show={i === 0 || ph >= 2}>
                  <Card className="flex gap-[1cqw] p-[1.2cqw]">
                    <Thumb i={i + 2} className="size-[5cqw] shrink-0" />
                    <div className="flex-1 space-y-[0.6cqh]">
                      <Line w={70} />
                      <Line w={50} />
                    </div>
                  </Card>
                </Reveal>
              ))}
              <MockButton variant="outline" pressed={ph === 1}>
                <Plus className="size-[2cqw]" />
                <span data-cursor="add-block">Add block</span>
              </MockButton>
            </div>
          )}
        </AdminLayout>
      </BrowserFrame>
      <PhoneFrame style={{ left: "64cqw" }}>
        <div className="p-[1.6cqw] transition-colors duration-500" style={{ background: `${color}14` }}>
          <span className="block size-[4cqw] rounded-full transition-colors duration-500" style={{ background: color }} />
          <Text className="mt-[1cqh] text-[2.2cqw] font-semibold">Ama&apos;s Closet</Text>
          <Text className="text-[1.6cqw] text-muted-foreground">
            {step === 0 ? "Your tagline" : tagline.slice(0, step === 1 ? (ph === 0 ? 0 : ph === 1 ? 14 : tagline.length) : tagline.length) || " "}
          </Text>
        </div>
        <div className="grid grid-cols-2 gap-[1cqw] p-[1.6cqw]">
          {[0, 1, 2, 3].map((i) => (
            <Thumb key={i} i={i} className="aspect-square" />
          ))}
        </div>
        <div className="mx-[1.6cqw] rounded-[1cqw] py-[0.8cqh] text-center text-[1.8cqw] font-medium text-white transition-colors duration-500" style={{ background: color }}>
          Shop now
        </div>
      </PhoneFrame>
      <Cursor target={["palette", "tagline", "add-block"][step]} tap={ph === 1 || (step === 0 && ph === 2)} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- share */

function Share({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["share-link", "qr-download", "flyer", "label"];
  return (
    <Stage stageRef={ref} label="Ways to share your shop">
      <div className="absolute inset-[8cqh_8cqw] flex items-center justify-center">
        {step === 0 && (
          <Card className="w-[70%] space-y-[1.6cqh]">
            <Text className="font-semibold">Visit storefront</Text>
            <div className="flex items-center gap-[1.2cqw] rounded-[1cqw] bg-muted p-[1.4cqw]">
              <Link2 className="size-[2.4cqw]" />
              <Text className="flex-1">selltns.com/amas-closet</Text>
              <MockButton variant="outline" pressed={ph === 1}>
                <Copy className="size-[2cqw]" />
                <span data-cursor="share-link">Copy</span>
              </MockButton>
            </div>
          </Card>
        )}
        {step === 1 && (
          <Card className="flex flex-col items-center gap-[2cqh] px-[5cqw]">
            <div className="relative">
              <QrCode className="size-[26cqh]" strokeWidth={1} />
              <span className="absolute top-1/2 left-1/2 size-[6cqh] -translate-x-1/2 -translate-y-1/2 rounded-[1cqw] border-2 border-background bg-gradient-to-br from-violet-500 to-fuchsia-500" />
            </div>
            <MockButton pressed={ph === 1}>
              <span data-cursor="qr-download">Download</span>
            </MockButton>
          </Card>
        )}
        {step === 2 && (
          <div className="flex items-center gap-[4cqw]">
            <Reveal show={ph >= 2} from="scale">
              <div className="w-[26cqw] overflow-hidden rounded-[1.4cqw] border bg-card shadow-lg">
                <Thumb i={0} className="aspect-[4/5] w-full rounded-none" />
                <div className="flex items-center justify-between p-[1.2cqw]">
                  <div>
                    <Text className="text-[2cqw] font-semibold">Linen set</Text>
                    <Text className="text-[2cqw]">GHS 250</Text>
                  </div>
                  <QrCode className="size-[5cqw]" strokeWidth={1.4} />
                </div>
              </div>
            </Reveal>
            <MockButton pressed={ph === 1}>
              <span data-cursor="flyer">Make flyer</span>
            </MockButton>
          </div>
        )}
        {step === 3 && (
          <div className="flex items-center gap-[4cqw]">
            <div
              className="flex h-[60cqh] w-[28cqw] flex-col rounded-[1cqw] border-2 border-dashed bg-card p-[1.6cqw]"
              style={{ transform: ph >= 2 ? "rotate(-3deg)" : "none", transition: "transform 500ms cubic-bezier(0.23,1,0.32,1)" }}
            >
              <span className="size-[5cqw] rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500" />
              <Text className="mt-[1cqh] text-[2.2cqw] font-semibold">Ama&apos;s Closet</Text>
              <div className="mt-auto space-y-[1.6cqh]">
                {["Name", "Phone", "Location"].map((l) => (
                  <div key={l} className="border-b border-foreground/40 pb-[0.4cqh]">
                    <Text className="text-[1.6cqw] text-muted-foreground">{l}</Text>
                  </div>
                ))}
              </div>
            </div>
            <MockButton pressed={ph === 1}>
              <Tag className="size-[2cqw]" />
              <span data-cursor="label">Print label</span>
            </MockButton>
          </div>
        )}
      </div>
      <MockToast show={step === 0 && ph === 2}>Link copied</MockToast>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ------------------------------------------------------------------ team */

const ROLES = [
  { name: "Owner", desc: "Everything, incl. team and domain" },
  { name: "Manager", desc: "Products, orders, collections, payments" },
  { name: "Staff", desc: "Orders and product edits" },
];

function Team({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["team-invite", "role-manager", "team-remove"];
  return (
    <Stage stageRef={ref} label="Inviting your team">
      <BrowserFrame url="selltns.com/admin/settings/team">
        <AdminLayout active="settings">
          <PageTitle>Team & roles</PageTitle>
          {step === 0 && (
            <Card className="flex items-end gap-[1.6cqw]">
              <div className="flex-1">
                <Field label="Email" active value={<Text>{ph >= 1 ? "yaw@gmail.com" : ""}</Text>} />
              </div>
              <MockButton pressed={ph === 1}>
                <span data-cursor="team-invite">Invite</span>
              </MockButton>
            </Card>
          )}
          {step === 1 && (
            <div className="space-y-[1.2cqh]">
              {ROLES.map((r, i) => {
                const on = ph >= 1 ? i === 1 : i === 2;
                return (
                  <div
                    key={r.name}
                    data-cursor={i === 1 ? "role-manager" : undefined}
                    className={cn(
                      "flex items-center gap-[1.4cqw] rounded-[1cqw] border p-[1.2cqw] transition-colors duration-200",
                      on && "border-primary bg-primary/5",
                    )}
                  >
                    <Text className="w-[14cqw] font-medium">{r.name}</Text>
                    <Text className="text-[2cqw] text-muted-foreground">{r.desc}</Text>
                  </div>
                );
              })}
            </div>
          )}
          {step === 2 && (
            <div className="space-y-[1.2cqh]">
              {["Ama Owusu · Owner", "Yaw Boateng · Manager", "Esi Asante · Staff"].map((m, i) => (
                <div
                  key={m}
                  className={cn(
                    "flex items-center gap-[1.4cqw] rounded-[1cqw] border p-[1.2cqw] transition-[opacity,transform] duration-300",
                    i === 2 && ph >= 2 && "translate-x-[4cqw] opacity-0",
                  )}
                >
                  <span className="size-[4cqw] rounded-full bg-muted" />
                  <Text className="flex-1">{m}</Text>
                  {i > 0 && (
                    <span data-cursor={i === 2 ? "team-remove" : undefined}>
                      <MockButton variant="danger" pressed={i === 2 && ph === 1}>Remove</MockButton>
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
          <MockToast show={step === 0 && ph === 2}>Invite sent</MockToast>
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ----------------------------------------------------------------- trust */

function Trust({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["verify-submit", "dns-copy", "check-status"];
  return (
    <Stage stageRef={ref} label="Getting verified and connecting your domain">
      <BrowserFrame url={step === 0 ? "selltns.com/admin/verification" : "selltns.com/admin/settings/domain"}>
        <AdminLayout active="settings">
          {step === 0 && (
            <>
              <PageTitle>Get verified</PageTitle>
              <Card className="space-y-[1.4cqh]">
                <Field label="Full legal name" value={<Text>Ama Owusu</Text>} />
                <Field label="Ghana Card number" value={<Text className="tabular-nums">GHA-7xxxxxxxx-x</Text>} />
                <div className="flex items-center gap-[1.6cqw]">
                  <MockButton pressed={ph === 1}>
                    <span data-cursor="verify-submit">Submit</span>
                  </MockButton>
                  <Reveal show={ph >= 2} from="scale">
                    <span className="inline-flex items-center gap-[0.8cqw] rounded-full bg-amber-100 px-[1.6cqw] py-[0.6cqh] text-[2cqw] font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      <ShieldCheck className="size-[2.2cqw]" />
                      Submitted for review
                    </span>
                  </Reveal>
                </div>
              </Card>
            </>
          )}
          {step > 0 && (
            <>
              <PageTitle>Custom domain</PageTitle>
              <Card className="space-y-[1.6cqh]">
                <div className="flex items-center gap-[1.2cqw]">
                  <Globe className="size-[2.6cqw]" />
                  <Text className="font-medium">amascloset.com</Text>
                  <span className="ml-auto">
                    {step === 2 && ph >= 2 ? (
                      <span className="rounded-full bg-emerald-100 px-[1.4cqw] py-[0.4cqh] text-[1.9cqw] text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Verified
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-100 px-[1.4cqw] py-[0.4cqh] text-[1.9cqw] text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Waiting for DNS
                      </span>
                    )}
                  </span>
                </div>
                <div className="grid grid-cols-[auto_auto_1fr_auto] items-center gap-[1.4cqw] rounded-[1cqw] bg-muted p-[1.4cqw] text-[2cqw]">
                  <span className="font-semibold">A</span>
                  <span>@</span>
                  <span className="truncate tabular-nums">76.76.21.21</span>
                  <span data-cursor="dns-copy">
                    <Copy className="size-[2.2cqw]" />
                  </span>
                </div>
                {step === 2 && (
                  <MockButton variant="outline" pressed={ph === 1}>
                    <span data-cursor="check-status">{ph === 1 ? "Checking…" : "Check status"}</span>
                  </MockButton>
                )}
              </Card>
            </>
          )}
          <MockToast show={step === 1 && ph === 2}>Copied. Add it at your domain provider</MockToast>
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ------------------------------------------------------ report a problem */

const REPORT_KINDS: { label: string; icon: LucideIcon }[] = [
  { label: "Something's broken", icon: Bug },
  { label: "I have an idea", icon: Lightbulb },
  { label: "A question", icon: HelpCircle },
];

function ReportAProblem({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["report-link", "report-kind", "report-send"];
  return (
    <Stage stageRef={ref} label="Reporting a problem to the Selltns team">
      <BrowserFrame url={step === 0 ? "selltns.com/admin" : "selltns.com/admin/feedback"}>
        <AdminLayout active={step === 0 ? "dashboard" : undefined}>
          {step === 0 && (
            <>
              <PageTitle>Home</PageTitle>
              <div className="grid grid-cols-3 gap-[1.6cqw]">
                {[0, 1, 2].map((i) => (
                  <Card key={i} className="space-y-[1cqh]">
                    <Line w={50} />
                    <Line w={30} strong />
                  </Card>
                ))}
              </div>
              <div className="absolute bottom-[3cqh] left-[3cqw] space-y-[1cqh]">
                {["Guides", "Help & support"].map((l) => (
                  <Text key={l} className="block text-[2cqw] text-muted-foreground">{l}</Text>
                ))}
                <span
                  data-cursor="report-link"
                  className={cn(
                    "inline-flex items-center gap-[0.8cqw] rounded-[0.8cqw] px-[0.6cqw] py-[0.3cqh] text-[2cqw] font-medium transition-colors duration-200",
                    ph >= 1 ? "bg-accent text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Flag className="size-[2cqw]" />
                  Report a problem
                </span>
              </div>
            </>
          )}
          {step > 0 && (
            <>
              <PageTitle>Report a problem or share an idea</PageTitle>
              <Card className="space-y-[1.6cqh]">
                <div className="grid grid-cols-3 gap-[1cqw]">
                  {REPORT_KINDS.map((k, i) => {
                    const on = step === 2 || (ph >= 1 && i === 0);
                    const selected = on && i === 0;
                    return (
                      <span
                        key={k.label}
                        data-cursor={i === 0 ? "report-kind" : undefined}
                        className={cn(
                          "flex items-center gap-[0.8cqw] rounded-[1cqw] border px-[1cqw] py-[1cqh] text-[1.8cqw] font-medium transition-colors duration-200",
                          selected ? "border-primary bg-primary/5" : "text-muted-foreground",
                        )}
                      >
                        <k.icon className={cn("size-[2cqw] shrink-0", selected && "text-primary")} />
                        <span className="truncate">{k.label}</span>
                      </span>
                    );
                  })}
                </div>
                <div className="grid grid-cols-2 gap-[1.4cqw]">
                  <Field label="Your name" value={<Text>Ama Owusu</Text>} />
                  <Field label="Email" value={<Text>ama@gmail.com</Text>} />
                </div>
                <Field
                  label="Tell us more"
                  active={step === 1 && ph >= 1}
                  value={
                    <Text className="truncate">
                      {step === 2 || ph >= 2 ? "The Confirm button does nothing on my phone" : ""}
                    </Text>
                  }
                />
                {step === 2 && (
                  <div className="flex items-center gap-[1.6cqw]">
                    <MockButton pressed={ph === 1}>
                      <span data-cursor="report-send">Send</span>
                    </MockButton>
                    <Reveal show={ph >= 2} from="scale">
                      <span className="inline-flex items-center gap-[0.8cqw] rounded-full bg-emerald-100 px-[1.6cqw] py-[0.6cqh] text-[2cqw] font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        <Mail className="size-[2.2cqw]" />
                        We&apos;ll email you when it&apos;s fixed
                      </span>
                    </Reveal>
                  </div>
                )}
              </Card>
            </>
          )}
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ----------------------------------------------------------- new owners */

function CreateStore({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["store-name", "store-url", "google", "row"];
  const typed = step > 0 || ph >= 1;
  return (
    <Stage stageRef={ref} label="Creating a shop on Selltns">
      <BrowserFrame url={step === 3 ? "selltns.com/admin" : "selltns.com/register"}>
        {step < 3 ? (
          <div className="flex h-full items-center justify-center p-[4cqw]">
            <Card className="w-[62%] space-y-[1.6cqh]">
              <Text className="text-[3cqw] font-semibold">Create your store</Text>
              <div data-cursor="store-name">
                <Field label="Store name" active={step === 0} value={typed ? <Text>Ama&apos;s Closet</Text> : undefined} />
              </div>
              <div data-cursor="store-url">
                <Field
                  label="Store URL"
                  active={step === 1}
                  value={
                    <Text className="text-[2cqw] tabular-nums">
                      <span className="text-muted-foreground">selltns.com/</span>
                      {typed ? "amas-closet" : ""}
                    </Text>
                  }
                />
              </div>
              <Reveal show={step === 1 && ph >= 2}>
                <Text className="flex items-center gap-[0.8cqw] text-[1.9cqw] text-emerald-700 dark:text-emerald-400">
                  <Check className="size-[2cqw]" strokeWidth={3} /> That link is free
                </Text>
              </Reveal>
              <MockButton variant="outline" className="w-full" pressed={step === 2 && ph === 1}>
                <span data-cursor="google">Continue with Google</span>
              </MockButton>
            </Card>
          </div>
        ) : (
          <AdminLayout active="dashboard">
            <Card className="w-[56%] space-y-[1.2cqh]">
              <Text className="font-semibold">Get your shop ready</Text>
              {SETUP_ROWS.map((row, i) => (
                <div
                  key={row}
                  data-cursor={i === 0 ? "row" : undefined}
                  className={cn("flex items-center gap-[1.2cqw] rounded-[1cqw] px-[1cqw] py-[0.6cqh]", i === 0 && "bg-muted")}
                >
                  <span
                    className={cn(
                      "flex size-[3cqw] items-center justify-center rounded-full border transition-colors duration-300",
                      i === 0 && ph === 2 && "border-emerald-600 bg-emerald-600 text-white",
                    )}
                  >
                    {i === 0 && ph === 2 && <Check className="size-[2cqw]" strokeWidth={3} />}
                  </span>
                  <Text className="text-[2.1cqw]">{row}</Text>
                </div>
              ))}
            </Card>
          </AdminLayout>
        )}
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

const PLAN_CARDS = [
  { name: "Free", price: "GHS 0", lines: ["20 products", "1 seat"] },
  { name: "Growth", price: "GHS 70", lines: ["150 products", "Own domain"] },
  { name: "Pro", price: "GHS 190", lines: ["Unlimited", "3 stores"] },
];

function Plans({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["plan-growth", "copy-number", "send-request"];
  return (
    <Stage stageRef={ref} label="Comparing plans and asking to upgrade">
      <BrowserFrame url="selltns.com/admin/upgrade">
        <AdminLayout active="settings">
          <PageTitle>Upgrade plan</PageTitle>
          {step === 0 && (
            <div className="grid grid-cols-3 gap-[1.4cqw]">
              {PLAN_CARDS.map((p, i) => (
                <div
                  key={p.name}
                  data-cursor={i === 1 ? "plan-growth" : undefined}
                  className={cn(
                    "space-y-[1cqh] rounded-[1.4cqw] border bg-card p-[1.6cqw] transition-[border-color,box-shadow] duration-300",
                    i === 0 && "border-primary",
                    i === 1 && ph >= 1 && "shadow-[0_0_0_0.5cqw_color-mix(in_oklab,var(--primary)_18%,transparent)]",
                  )}
                >
                  <Text className="font-semibold">{p.name}</Text>
                  <Text className="text-[2.6cqw] font-bold tabular-nums">{p.price}</Text>
                  {p.lines.map((l) => (
                    <Text key={l} className="flex items-center gap-[0.6cqw] text-[1.8cqw] text-muted-foreground">
                      <Check className="size-[1.8cqw] text-primary" /> {l}
                    </Text>
                  ))}
                </div>
              ))}
            </div>
          )}
          {step === 1 && (
            <Card className="space-y-[1cqh]">
              <Text className="font-medium">How to pay</Text>
              <div className="flex items-center gap-[1cqw] rounded-[1cqw] border p-[1.4cqw]">
                <Smartphone className="size-[2.4cqw] text-amber-600" />
                <Text className="text-[2cqw] tabular-nums">MTN MoMo · 020 000 0000</Text>
                <span data-cursor="copy-number" className="ml-auto">
                  <Copy className="size-[2.2cqw]" />
                </span>
              </div>
              <MockToast show={ph === 2}>Copied</MockToast>
            </Card>
          )}
          {step === 2 && (
            <div className="relative">
              <Card className="space-y-[1.4cqh]">
                <Text className="font-semibold">Request the Growth plan</Text>
                <Field label="Payment reference or note" active value={<Text className="text-[2cqw]">Sent GHS 70 via MoMo, ref: amas-closet</Text>} />
                <MockButton pressed={ph === 1}>
                  <span data-cursor="send-request">Send request</span>
                </MockButton>
              </Card>
              <Reveal show={ph >= 2} className="mt-[2cqh]">
                <div className="rounded-[1cqw] bg-amber-50 p-[1.4cqw] text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                  <Text className="text-[2cqw]">Your request for Growth is being reviewed</Text>
                </div>
              </Reveal>
            </div>
          )}
        </AdminLayout>
      </BrowserFrame>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ------------------------------------------------------- admin on a phone */

const PHONE_TABS: { key: string; label: string; icon?: LucideIcon }[] = [
  { key: "home", label: "Home", icon: House },
  { key: "orders", label: "Orders", icon: ClipboardList },
  { key: "plus", label: "" },
  { key: "products", label: "Products", icon: Package },
  { key: "more", label: "More", icon: LayoutGrid },
];

/** The admin on a phone: content above, the bottom tab bar with its raised +. */
function AdminPhone({
  active,
  children,
  overlay,
  toast,
}: {
  active: string;
  children: ReactNode;
  overlay?: ReactNode;
  toast?: { show: boolean; text: string };
}) {
  return (
    <PhoneFrame>
      <div className="space-y-[1.2cqh] p-[2cqw] [&_.truncate]:overflow-visible [&_.truncate]:whitespace-normal">
        {children}
      </div>
      {overlay}
      <div className="absolute inset-x-0 bottom-0 grid grid-cols-5 border-t bg-background pt-[0.6cqh] pb-[1cqh]">
        {PHONE_TABS.map((tab) =>
          tab.icon ? (
            <span
              key={tab.key}
              data-cursor={`tab-${tab.key}`}
              className={cn(
                "flex flex-col items-center gap-[0.3cqh] text-[1.3cqw] transition-colors duration-300",
                active === tab.key ? "font-semibold text-foreground" : "text-muted-foreground",
              )}
            >
              <tab.icon className="size-[2.6cqw]" aria-hidden />
              {tab.label}
            </span>
          ) : (
            <span key={tab.key} className="flex justify-center">
              <span
                data-cursor="tab-plus"
                className="-mt-[2.2cqh] flex size-[4.6cqw] items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md"
              >
                <Plus className="size-[2.4cqw]" aria-hidden />
              </span>
            </span>
          ),
        )}
      </div>
      {toast && <MockToast show={toast.show}>{toast.text}</MockToast>}
    </PhoneFrame>
  );
}

function PhoneOrderCard({ name, total, i, confirmed, actions }: { name: string; total: string; i: number; confirmed?: boolean; actions?: boolean }) {
  return (
    <div className="space-y-[1cqh] rounded-[1.4cqw] border bg-card p-[1.4cqw]">
      <div className="flex items-center gap-[1.2cqw]">
        <Thumb i={i} className="size-[5cqw] shrink-0" />
        <div className="flex-1 space-y-[0.5cqh]">
          <div className="flex justify-between gap-[1cqw]">
            <Text className="text-[1.9cqw] font-semibold">{name}</Text>
            <Text className="text-[1.9cqw] font-semibold tabular-nums">{total}</Text>
          </div>
          <StatusPill status={confirmed ? "Confirmed" : "Pending"} />
        </div>
      </div>
      {actions && (
        <div className="grid grid-cols-2 gap-[1cqw]">
          <MockButton variant="outline" className="w-full px-[0.4cqw] text-[1.5cqw]">
            <span className="flex items-center gap-[0.4cqw]">
              <MessageCircle className="size-[1.6cqw] text-emerald-600" aria-hidden />
              WhatsApp
            </span>
          </MockButton>
          <MockButton className="w-full px-[0.4cqw] text-[1.5cqw]" pressed={confirmed === undefined}>
            <span data-cursor="confirm">Confirm</span>
          </MockButton>
        </div>
      )}
    </div>
  );
}

function PhoneAdmin({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["tab-orders", "confirm", "tab-plus", "more-payments"];
  return (
    <Stage stageRef={ref} label="Running your shop from a phone">
      {step === 0 && (
        <AdminPhone active={ph === 2 ? "orders" : "home"}>
          {ph < 2 ? (
            <>
              <div className="space-y-[0.6cqh] rounded-[1.8cqw] bg-primary p-[1.8cqw] text-primary-foreground">
                <Text className="text-[4cqw] font-extrabold">2</Text>
                <Text className="text-[1.9cqw] font-semibold">orders waiting for you</Text>
              </div>
              <div className="grid grid-cols-3 gap-[1cqw]">
                {["Record a sale", "Add a product", "Share link"].map((label) => (
                  <div key={label} className="rounded-[1.2cqw] border bg-card p-[1cqw]">
                    <Text className="text-[1.5cqw] font-semibold">{label}</Text>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <Reveal show className="space-y-[1cqh]">
              <Text className="text-[2.6cqw] font-extrabold">Orders</Text>
              <PhoneOrderCard name="Ama" total="GHS 380" i={0} actions confirmed={false} />
              <PhoneOrderCard name="Kofi" total="GHS 150" i={2} confirmed />
            </Reveal>
          )}
        </AdminPhone>
      )}
      {step === 1 && (
        <AdminPhone active="orders" toast={{ show: ph === 2, text: "Order confirmed" }}>
          <Text className="text-[2.6cqw] font-extrabold">Orders</Text>
          {ph < 2 ? (
            <PhoneOrderCard name="Ama" total="GHS 380" i={0} actions confirmed={ph === 1 ? undefined : false} />
          ) : (
            <PhoneOrderCard name="Ama" total="GHS 380" i={0} confirmed />
          )}
          <PhoneOrderCard name="Kofi" total="GHS 150" i={2} confirmed />
        </AdminPhone>
      )}
      {step === 2 && (
        <AdminPhone
          active="home"
          overlay={
            <Reveal
              show={ph === 2}
              className="absolute inset-x-0 bottom-0 z-10 space-y-[1cqh] rounded-t-[2.4cqw] border-t bg-background p-[1.8cqw] pb-[3cqh] shadow-[0_-1cqw_3cqw_-1cqw_rgb(0_0_0/0.2)]"
            >
              <Text className="text-[2.2cqw] font-extrabold">What are you adding?</Text>
              {["Record a sale", "Add a product", "Upload photos", "New collection"].map((label, i) => (
                <div key={label} className="flex items-center gap-[1.2cqw]">
                  <span className={cn("size-[3.6cqw] shrink-0 rounded-[1cqw]", ["bg-emerald-100", "bg-blue-100", "bg-amber-100", "bg-pink-100"][i])} />
                  <Text className="flex-1 text-[1.8cqw] font-semibold">{label}</Text>
                  <ChevronRight className="size-[1.8cqw] text-muted-foreground" aria-hidden />
                </div>
              ))}
            </Reveal>
          }
        >
          <div className="h-[12cqh] rounded-[1.8cqw] bg-primary" />
          <div className="grid grid-cols-3 gap-[1cqw]">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[7cqh] rounded-[1.2cqw] border bg-card" />
            ))}
          </div>
        </AdminPhone>
      )}
      {step === 3 && (
        <AdminPhone active="more">
          <Text className="text-[2.6cqw] font-extrabold">More</Text>
          <div className="divide-y rounded-[1.4cqw] border bg-card">
            {["Payment methods", "Collections", "Store profile", "Team & roles"].map((label, i) => (
              <div
                key={label}
                data-cursor={i === 0 ? "more-payments" : undefined}
                className={cn(
                  "flex items-center justify-between px-[1.4cqw] py-[1cqh] transition-colors duration-200",
                  i === 0 && ph >= 1 && "bg-muted",
                )}
              >
                <Text className="text-[1.8cqw]">{label}</Text>
                <ChevronRight className="size-[1.8cqw] text-muted-foreground" aria-hidden />
              </div>
            ))}
          </div>
        </AdminPhone>
      )}
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

/* ------------------------------------------------------------ customers */

function ShopPhone({ children, toast }: { children: ReactNode; toast?: { show: boolean; text: string } }) {
  return (
    <PhoneFrame>
      <div className="flex items-center gap-[1cqw] border-b px-[2cqw] py-[1.2cqh]">
        <span className="size-[3cqw] rounded-full bg-[#c2410c]" />
        <Text className="text-[2cqw] font-semibold">Ama&apos;s Closet</Text>
      </div>
      {/* Phone screens are narrow: let text wrap instead of cutting it off. */}
      <div className="space-y-[1.4cqh] p-[2cqw] [&_.truncate]:overflow-visible [&_.truncate]:whitespace-normal">{children}</div>
      {toast && <MockToast show={toast.show}>{toast.text}</MockToast>}
    </PhoneFrame>
  );
}

function HowToOrder({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["add-cart", "checkout", "email", "request"];
  return (
    <Stage stageRef={ref} label="Ordering from a shop">
      {step === 0 && (
        <ShopPhone toast={{ show: ph === 2, text: "Added to cart" }}>
          <Thumb i={0} className="aspect-[4/3] w-full" />
          <Line w={60} strong />
          <Text className="text-[2.2cqw] tabular-nums">GHS 250</Text>
          <div className="flex gap-[1cqw]">
            {["S", "M", "L"].map((s) => (
              <span key={s} className={cn("rounded-[0.8cqw] border px-[1.6cqw] py-[0.4cqh] text-[1.9cqw]", s === "M" && "border-primary bg-primary/10")}>
                {s}
              </span>
            ))}
          </div>
          <MockButton className="w-full" pressed={ph === 1}>
            <span data-cursor="add-cart">Add to cart</span>
          </MockButton>
        </ShopPhone>
      )}
      {step === 1 && (
        <ShopPhone>
          <Text className="text-[2.4cqw] font-semibold">Review your order request</Text>
          {[0, 3].map((t, i) => (
            <div key={t} className="flex items-center gap-[1.2cqw]">
              <Thumb i={t} className="size-[6cqw] shrink-0" />
              <div className="flex-1 space-y-[0.5cqh]">
                <Line w={70} strong />
                <Text className="text-[1.9cqw] text-muted-foreground tabular-nums">GHS {[250, 60][i]} · ×1</Text>
              </div>
            </div>
          ))}
          <Text className="font-semibold tabular-nums">Total GHS 310</Text>
          <MockButton className="w-full" pressed={ph === 1}>
            <span data-cursor="checkout">Continue</span>
          </MockButton>
        </ShopPhone>
      )}
      {step === 2 && (
        <ShopPhone>
          <Field label="Full name" value={<Text>Kofi Mensah</Text>} />
          <Field label="Phone or WhatsApp number" value={<Text className="tabular-nums">055 123 4567</Text>} />
          <div data-cursor="email">
            <Field label="Email" active value={ph >= 1 ? <Text>kofi@example.com</Text> : undefined} />
          </div>
          <Text className="text-[1.8cqw] text-muted-foreground">We&apos;ll email you a link to track your order. No account needed.</Text>
        </ShopPhone>
      )}
      {step === 3 && (
        <ShopPhone>
          {ph < 2 ? (
            <>
              <div className="rounded-[1cqw] bg-amber-50 p-[1.4cqw] text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                <Text className="text-[1.9cqw]">This is a request, not a final order. Don&apos;t pay anything yet.</Text>
              </div>
              <MockButton className="w-full" pressed={ph === 1}>
                <span data-cursor="request">Send order request</span>
              </MockButton>
            </>
          ) : (
            <Reveal show from="scale" className="space-y-[1.2cqh]">
              <StatusPill status="Pending" />
              <Text className="text-[2.4cqw] font-semibold">Request sent</Text>
              <Text className="text-[2cqw] text-muted-foreground">Don&apos;t pay yet. We&apos;ll email you when the shop confirms.</Text>
            </Reveal>
          )}
        </ShopPhone>
      )}
      <Cursor target={targets[step]} tap={ph === 1} hidden={step === 3 && ph === 2} />
    </Stage>
  );
}

function TrackAndPay({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["track-link", "status", "copy-number", "pdf"];
  return (
    <Stage stageRef={ref} label="Tracking an order and paying for it">
      {step === 0 ? (
        <PhoneFrame>
          <div className="space-y-[1.4cqh] p-[2cqw] [&_.truncate]:overflow-visible [&_.truncate]:whitespace-normal">
            <div className="flex items-center gap-[1cqw]">
              <Mail className="size-[2.6cqw]" />
              <Text className="font-semibold">Ama&apos;s Closet</Text>
            </div>
            <Text className="text-[2cqw]">Thanks Kofi, we got your order request.</Text>
            <MockButton className="w-full" pressed={ph === 1}>
              <span data-cursor="track-link">Track your order</span>
            </MockButton>
          </div>
        </PhoneFrame>
      ) : step === 2 ? (
        <CustomerPay ph={ph} />
      ) : (
        <ShopPhone toast={step === 3 ? { show: ph === 2, text: "PDF downloaded" } : undefined}>
          <div className="flex items-center justify-between">
            <Text className="font-semibold whitespace-nowrap!">Your order</Text>
            <span data-cursor="status">
              <StatusPill status={step === 3 ? "Completed" : ph >= 2 ? "Confirmed" : "Pending"} />
            </span>
          </div>
          {[0, 3].map((t) => (
            <div key={t} className="flex items-center gap-[1.2cqw]">
              <Thumb i={t} className="size-[5cqw] shrink-0" />
              <Line w={60} strong />
            </div>
          ))}
          <div className="space-y-[0.6cqh] border-t pt-[1cqh]">
            {["Request sent", "Confirmed", "Completed"].slice(0, step === 3 ? 3 : ph >= 2 ? 2 : 1).map((h) => (
              <Text key={h} className="flex items-center gap-[0.8cqw] text-[1.9cqw] text-muted-foreground">
                <span className="size-[1.2cqw] rounded-full bg-primary" /> {h}
              </Text>
            ))}
          </div>
          {step === 3 && (
            <MockButton variant="outline" className="w-full" pressed={ph === 1}>
              <span data-cursor="pdf">Download PDF</span>
            </MockButton>
          )}
        </ShopPhone>
      )}
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

function CancelOrChange({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["cancel", "yes-cancel", "whatsapp"];
  return (
    <Stage stageRef={ref} label="Cancelling or changing an order">
      <ShopPhone toast={step === 1 ? { show: ph === 2, text: "Order cancelled" } : undefined}>
        <div className="flex items-center justify-between">
          <Text className="font-semibold whitespace-nowrap!">Your order</Text>
          <StatusPill status={step === 1 && ph === 2 ? "Cancelled" : step === 2 && ph === 2 ? "Modified" : "Confirmed"} />
        </div>
        <div className="flex items-center gap-[1.2cqw]">
          <Thumb i={0} className="size-[5cqw] shrink-0" />
          <Line w={60} strong />
        </div>
        {step === 1 ? (
          <Card className="space-y-[1.2cqh]">
            <Text className="font-semibold">Cancel this order?</Text>
            <Field label="Order reference" active value={<Text className="tabular-nums">AB12-CD34</Text>} />
            <MockButton variant="danger" className="w-full" pressed={ph === 1}>
              <span data-cursor="yes-cancel">Yes, cancel it</span>
            </MockButton>
          </Card>
        ) : step === 2 ? (
          <MockButton variant="success" className="w-full" pressed={ph === 1}>
            <span data-cursor="whatsapp">Message on WhatsApp</span>
          </MockButton>
        ) : (
          <MockButton variant="outline" className="w-full" pressed={ph === 1}>
            <span data-cursor="cancel">Cancel my order</span>
          </MockButton>
        )}
      </ShopPhone>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

function PreordersAndCustom({ step }: SceneProps) {
  const ref = useStageRef();
  const ph = useScenePhase(step, 3, ref);
  const targets = ["banner", "copy-number", "update", "balance", "bespoke"];
  return (
    <Stage stageRef={ref} label="How pre-orders and custom requests work">
      <ShopPhone>
        {step === 0 && (
          <>
            <div data-cursor="banner" className="rounded-[1cqw] bg-violet-50 p-[1.4cqw] text-violet-900 dark:bg-violet-950 dark:text-violet-200">
              <Text className="text-[2cqw] font-medium">This is a pre-order shop</Text>
              <Text className="text-[1.8cqw]">Made after you request it · Ready in about 2 weeks</Text>
            </div>
            <div className="grid grid-cols-2 gap-[1cqw]">
              {[1, 2].map((i) => (
                <Thumb key={i} i={i} className="aspect-square" />
              ))}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <Text className="text-[2.2cqw] font-semibold">Pay your deposit</Text>
            <Text className="text-[2cqw] text-muted-foreground tabular-nums">30% now · GHS 90 of GHS 300</Text>
            <div className="flex items-center gap-[1cqw] rounded-[1cqw] border p-[1.4cqw]">
              <Smartphone className="size-[2.4cqw] text-amber-600" />
              <Text className="text-[2cqw] tabular-nums">024 555 0182</Text>
              <span data-cursor="copy-number" className="ml-auto">
                <Copy className="size-[2.2cqw]" />
              </span>
            </div>
          </>
        )}
        {step === 2 && (
          <div className="space-y-[1cqh]">
            <Text className="font-semibold">Updates</Text>
            {["Fabric sourced", "Being sewn"].map((u, i) => (
              <Reveal key={u} show={i === 0 || ph >= 1}>
                <div data-cursor={i === 1 ? "update" : undefined} className="flex items-center gap-[1cqw] rounded-[1cqw] border p-[1.2cqw]">
                  <Mail className="size-[2.2cqw] text-muted-foreground" />
                  <Text className="text-[2cqw]">{u}</Text>
                </div>
              </Reveal>
            ))}
          </div>
        )}
        {step === 3 && (
          <>
            <div className="rounded-[1cqw] bg-emerald-50 p-[1.4cqw] text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
              <Text className="text-[2cqw] font-medium">Your pre-order is ready</Text>
            </div>
            <Text className="text-[2cqw] tabular-nums">Pay the remaining balance: GHS 210</Text>
            <MockButton className="w-full" pressed={ph === 1}>
              <span data-cursor="balance">Copy number</span>
            </MockButton>
          </>
        )}
        {step === 4 && (
          <Card className="space-y-[1cqh]">
            <Text className="font-semibold">Don&apos;t see what you&apos;re looking for?</Text>
            <Text className="text-[1.9cqw] text-muted-foreground">Ask for something made just for you.</Text>
            <MockButton variant="success" className="w-full" pressed={ph === 1}>
              <span data-cursor="bespoke">Message on WhatsApp</span>
            </MockButton>
          </Card>
        )}
      </ShopPhone>
      <Cursor target={targets[step]} tap={ph === 1} />
    </Stage>
  );
}

export const SCENES: Record<string, (props: SceneProps) => ReactNode> = {
  "getting-started": GettingStarted,
  "phone-admin": PhoneAdmin,
  "add-products": AddProducts,
  "photo-drop": PhotoDrop,
  "team-sheet": TeamSheet,
  collections: Collections,
  orders: Orders,
  "record-order": RecordOrder,
  payments: Payments,
  preorders: Preorders,
  affiliates: Affiliates,
  storefront: Storefront,
  share: Share,
  team: Team,
  trust: Trust,
  "create-store": CreateStore,
  plans: Plans,
  "report-a-problem": ReportAProblem,
  "how-to-order": HowToOrder,
  "track-and-pay": TrackAndPay,
  "cancel-or-change": CancelOrChange,
  "preorders-and-custom": PreordersAndCustom,
};

export function GuideScene({ slug, step }: { slug: string; step: number }) {
  const Scene = SCENES[slug];
  return Scene ? <Scene step={step} /> : null;
}
