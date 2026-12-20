"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Role } from "@/lib/types";
import { useStoredFlag } from "@/lib/use-stored-flag";

// The first-visit walkthrough of the admin. It points at real elements
// marked with data-tour="…" (sidebar links, the storefront card, the
// dashboard checklist), so it moves with the layout instead of guessing
// coordinates. A step whose element isn't on screen falls back to its
// `fallback` element (the phone tab bar's More tab) or is skipped.
//
// It plays once per person, per browser, on the dashboard, and can be
// replayed from the sidebar or the Getting started checklist.

interface TourStep {
  id: string;
  title: string;
  body: string;
  /** data-tour value to spotlight. None = a centred card. */
  target?: string;
  /** Used when `target` isn't visible, e.g. sidebar links on a phone. */
  fallback?: string;
  roles?: Role[];
}

const OM: Role[] = ["OWNER", "MANAGER"];

function stepsFor(role: Role, shopName: string): TourStep[] {
  const all: TourStep[] = [
    {
      id: "welcome",
      title: `Welcome to ${shopName}`,
      body: "This is where you run your shop. Here's a one-minute look at what matters. You can skip any time.",
    },
    {
      id: "checklist",
      target: "checklist",
      title: "Start here",
      body: "These steps get your shop ready to sell. Each one takes you to the right page and ticks itself off when it's done.",
      roles: OM,
    },
    {
      id: "products",
      target: "nav:/admin/products",
      fallback: "menu",
      title: "Products",
      body: "Everything you sell. Add one at a time, add several at once, or let your team send photos with Photo Drop.",
    },
    {
      id: "orders",
      target: "nav:/admin/orders",
      fallback: "menu",
      title: "Orders",
      body: "Customers send you order requests. Confirm one to unlock payment for them, and mark it completed once you've been paid.",
    },
    {
      id: "payments",
      target: "nav:/admin/payments",
      fallback: "menu",
      title: "Payment methods",
      body: "Add your Mobile Money or bank details. Customers pay you directly. The money never passes through us.",
      roles: OM,
    },
    {
      id: "gallery",
      target: "nav:/admin/gallery",
      fallback: "menu",
      title: "Gallery and Photo Drop",
      body: "Every photo you upload lives here. Photo Drop, inside the Gallery, gives your team a link to send in product photos.",
      roles: OM,
    },
    {
      id: "collections",
      target: "nav:/admin/collections",
      fallback: "menu",
      title: "Collections",
      body: "Group products into sets like New arrivals, or take pre-orders with deposits.",
      roles: OM,
    },
    {
      id: "settings",
      target: "nav:settings",
      fallback: "menu",
      title: "Settings",
      body: "Your store profile, theme, QR code, team and domain all live here.",
      roles: OM,
    },
    {
      id: "storefront",
      target: "storefront",
      fallback: "menu",
      title: "Your shop",
      body: "This is what your customers see. Open it, copy the link and share it everywhere.",
    },
    {
      id: "help",
      target: "help",
      fallback: "menu",
      title: "Guides, any time",
      body: "Step-by-step guides for every feature are here, and you can replay this tour whenever you like.",
    },
  ];
  return all.filter((s) => !s.roles || s.roles.includes(role));
}

const TourContext = createContext<{ start: () => void } | null>(null);

export function useTour() {
  return useContext(TourContext);
}


function findVisible(name?: string): HTMLElement | null {
  if (!name) return null;
  const els = document.querySelectorAll<HTMLElement>(`[data-tour="${CSS.escape(name)}"]`);
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

export function TourProvider({
  role,
  userId,
  shopName,
  children,
}: {
  role: Role;
  userId: string;
  shopName: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  // When storage is blocked, act as if it's been seen, so it doesn't
  // pop up on every single visit.
  const [seen, markSeen] = useStoredFlag(`selltns:tour:v1:${userId}`, { whenBlocked: true });

  // First visit: start on the dashboard once it has painted.
  useEffect(() => {
    if (pathname !== "/admin" || seen !== false) return;
    const t = window.setTimeout(() => setOpen(true), 700);
    return () => window.clearTimeout(t);
  }, [pathname, seen]);

  const start = useCallback(() => setOpen(true), []);
  const close = useCallback(() => {
    markSeen();
    setOpen(false);
  }, [markSeen]);

  const value = useMemo(() => ({ start }), [start]);

  return (
    <TourContext.Provider value={value}>
      {children}
      {open && <Tour steps={stepsFor(role, shopName)} onClose={close} />}
    </TourContext.Provider>
  );
}

type Rect = { top: number; left: number; width: number; height: number };

const PAD = 6;
const GAP = 14;
const CARD_W = 340;

function Tour({ steps: allSteps, onClose }: { steps: TourStep[]; onClose: () => void }) {
  // Steps whose element isn't on this page (e.g. the checklist when the
  // tour is replayed from another page) are dropped up front, so the
  // count in the corner is honest.
  const [steps] = useState(() =>
    allSteps.filter((s) => !s.target || findVisible(s.target) || findVisible(s.fallback)),
  );
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [card, setCard] = useState<{ top: number; left: number; width: number } | null>(null);
  const [shown, setShown] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const step = steps[index];
  const last = index === steps.length - 1;

  const measure = useCallback(() => {
    if (!step) return;
    let el = findVisible(step.target);
    let fb = false;
    if (!el && step.fallback) {
      el = findVisible(step.fallback);
      fb = !!el;
    }
    setUsingFallback(fb);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(CARD_W, vw - 32);
    const cardH = cardRef.current?.offsetHeight ?? 200;

    if (!el) {
      setRect(null);
      setCard({ width, left: (vw - width) / 2, top: Math.max(16, (vh - cardH) / 2) });
      return;
    }
    const r = el.getBoundingClientRect();
    const spot = { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 };
    setRect(spot);

    let left: number;
    let top: number;
    if (vw < 640) {
      // Phones: dock the card at whichever edge is away from the spotlight.
      left = 16;
      top = spot.top + spot.height / 2 > vh / 2 ? 16 : vh - cardH - 16;
    } else if (spot.left + spot.width + GAP + width <= vw - 16 && spot.width < vw / 3) {
      // Narrow things on the left (sidebar): to the right of them.
      left = spot.left + spot.width + GAP;
      top = spot.top + spot.height / 2 - cardH / 2;
    } else if (spot.top + spot.height + GAP + cardH <= vh - 16) {
      left = spot.left;
      top = spot.top + spot.height + GAP;
    } else {
      left = spot.left;
      top = spot.top - GAP - cardH;
    }
    left = Math.min(Math.max(16, left), vw - width - 16);
    top = Math.min(Math.max(16, top), vh - cardH - 16);
    setCard({ width: vw < 640 ? vw - 32 : width, left, top });
  }, [step]);

  // Bring the step's element into view, then place everything.
  useLayoutEffect(() => {
    const el = findVisible(step?.target) ?? findVisible(step?.fallback);
    // "nearest" also scrolls inner containers (the sidebar's own scroll),
    // and leaves things alone when they're already in view.
    el?.scrollIntoView({ block: "nearest" });
    // Placing the spotlight means reading the DOM, so it happens here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    measure();
    // The card's height depends on its text; measure again once it's laid out.
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [measure, step]);

  useEffect(() => {
    const on = () => measure();
    window.addEventListener("resize", on);
    window.addEventListener("scroll", on, true);
    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("scroll", on, true);
    };
  }, [measure]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true });
  }, [index]);

  const next = useCallback(() => {
    if (last) onClose();
    else setIndex((i) => i + 1);
  }, [last, onClose]);
  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") back();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, back, onClose]);

  if (!step) return null;

  const body =
    usingFallback && step.fallback === "menu" ? `${step.body} You'll find it under More.` : step.body;

  return (
    <div className="fixed inset-0 z-[100]" aria-live="polite">
      {/* Dimmed page with a hole over the step's element. */}
      <div
        className="tour-spot pointer-events-none fixed rounded-xl"
        style={
          rect
            ? {
                top: 0,
                left: 0,
                width: rect.width,
                height: rect.height,
                transform: `translate(${rect.left}px, ${rect.top}px)`,
                boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.55)",
                opacity: shown ? 1 : 0,
              }
            : {
                top: 0,
                left: 0,
                width: 0,
                height: 0,
                transform: `translate(${(typeof window !== "undefined" ? window.innerWidth : 0) / 2}px, ${(typeof window !== "undefined" ? window.innerHeight : 0) / 2}px)`,
                boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.55)",
                opacity: shown ? 1 : 0,
              }
        }
      />
      {rect && (
        <div
          className="tour-ring pointer-events-none fixed rounded-xl ring-2 ring-white/90"
          style={{
            top: 0,
            left: 0,
            width: rect.width,
            height: rect.height,
            transform: `translate(${rect.left}px, ${rect.top}px)`,
          }}
        />
      )}
      {/* Clicks outside the card do nothing, so nobody leaves the tour by accident. */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />

      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className="tour-card fixed rounded-2xl border bg-popover p-5 text-popover-foreground shadow-2xl"
        style={{
          top: 0,
          left: 0,
          width: card?.width ?? CARD_W,
          transform: card
            ? `translate(${card.left}px, ${card.top}px) scale(${shown ? 1 : 0.96})`
            : "translate(-9999px, 0)",
          opacity: shown && card ? 1 : 0,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-muted-foreground tabular-nums">
            {index + 1} of {steps.length}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close the tour"
            className="-mt-1.5 -mr-1.5 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
        {/* Keyed so the text swaps with a short fade instead of jumping. */}
        <div key={step.id} className="tour-text">
          <h2 id="tour-title" className="mt-1 font-heading text-lg font-semibold text-balance">
            {step.title}
          </h2>
          <p id="tour-body" className="mt-1.5 text-sm leading-relaxed text-pretty text-muted-foreground">
            {body}
          </p>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-3">
          <div className="flex gap-1" aria-hidden>
            {steps.map((s, i) => (
              <span
                key={s.id}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${
                  i === index ? "w-4 bg-foreground" : "w-1.5 bg-muted-foreground/30"
                }`}
              />
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            {index === 0 ? (
              <Button variant="ghost" size="sm" onClick={onClose}>
                Skip
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={back}>
                Back
              </Button>
            )}
            <Button ref={nextRef} size="sm" onClick={next}>
              {index === 0 ? "Show me around" : last ? "Done" : "Next"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
