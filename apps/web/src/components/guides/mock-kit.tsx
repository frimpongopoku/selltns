"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Footprints,
  Gem,
  Shirt,
  ShoppingBag,
  Watch,
  Glasses,
  LayoutDashboard,
  Package,
  ClipboardList,
  Wallet,
  Image as ImageIcon,
  Layers,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Building blocks for the guide illustrations (see scenes.tsx). Everything
// here is a drawing of the real UI, not the real components, so the
// illustrations stay light and never need data. Sizes are in container
// query units (cqw/cqh) against the scene frame, so a scene looks the same
// in a narrow phone column and a wide desktop one.

const EASE_OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_IN_OUT = "cubic-bezier(0.77, 0, 0.175, 1)";

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

function useInView<T extends Element>(ref: React.RefObject<T | null>) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return inView;
}

/**
 * Plays a step's little sequence: phase 0 → count-1, one tick per
 * `interval`, holds the last phase for `hold`, then replays. Restarts when
 * the step changes, pauses off-screen, and jumps straight to the last phase
 * for reduced motion so the outcome still shows.
 */
export function useScenePhase(
  step: number,
  count: number,
  ref: React.RefObject<HTMLElement | null>,
  { interval = 900, hold = 2800 }: { interval?: number; hold?: number } = {},
) {
  const reduced = usePrefersReducedMotion();
  const inView = useInView(ref);
  const [phase, setPhase] = useState(0);
  // A new step replays from the start (adjusted during render, not in an effect).
  const [playing, setPlaying] = useState(step);
  if (playing !== step) {
    setPlaying(step);
    setPhase(0);
  }

  useEffect(() => {
    if (reduced || !inView) return;
    const t = window.setTimeout(
      () => setPhase((p) => (p >= count - 1 ? 0 : p + 1)),
      phase >= count - 1 ? hold : interval,
    );
    return () => window.clearTimeout(t);
  }, [phase, count, interval, hold, reduced, inView]);

  return reduced ? count - 1 : phase;
}

/** The scene's stage: a fixed-ratio box every scene draws inside. */
export function Stage({
  children,
  className,
  stageRef,
  label,
}: {
  children: ReactNode;
  className?: string;
  stageRef?: React.RefObject<HTMLDivElement | null>;
  label: string;
}) {
  return (
    <div
      ref={stageRef}
      role="img"
      aria-label={label}
      data-stage=""
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden rounded-2xl border bg-gradient-to-br from-muted/60 to-muted/20 select-none",
        className,
      )}
      style={{ containerType: "size" }}
    >
      <div aria-hidden className="absolute inset-0">
        {children}
      </div>
    </div>
  );
}

/** A desktop browser window holding a mini admin. */
export function BrowserFrame({
  children,
  url = "selltns.com/admin",
  className,
  style,
}: {
  children: ReactNode;
  url?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn(
        "absolute flex flex-col overflow-hidden rounded-[1.6cqw] border bg-background shadow-[0_2cqw_6cqw_-2cqw_rgb(0_0_0/0.18)]",
        className,
      )}
      style={{ inset: "7cqh 6cqw", ...style }}
    >
      <div className="flex items-center gap-[1cqw] border-b bg-muted/50 px-[2cqw] py-[1.6cqh]">
        <span className="size-[1.4cqw] rounded-full bg-red-400/70" />
        <span className="size-[1.4cqw] rounded-full bg-amber-400/70" />
        <span className="size-[1.4cqw] rounded-full bg-emerald-400/70" />
        <span className="ml-[2cqw] flex-1 truncate rounded-full bg-background px-[2cqw] py-[0.5cqh] text-[2.1cqw] text-muted-foreground">
          {url}
        </span>
      </div>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  );
}

/** A phone for the customer and team sides. */
export function PhoneFrame({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn(
        "absolute top-[6cqh] bottom-[6cqh] overflow-hidden rounded-[4cqw] border-[0.9cqw] border-foreground/85 bg-background shadow-[0_2cqw_6cqw_-2cqw_rgb(0_0_0/0.25)]",
        className,
      )}
      style={{ width: "30cqw", left: "35cqw", ...style }}
    >
      <div className="mx-auto mt-[1cqh] h-[2.2cqh] w-[10cqw] rounded-full bg-foreground/85" />
      <div className="relative h-[calc(100%-3.2cqh)] overflow-hidden">{children}</div>
    </div>
  );
}

const NAV: { key: string; icon: LucideIcon }[] = [
  { key: "dashboard", icon: LayoutDashboard },
  { key: "gallery", icon: ImageIcon },
  { key: "products", icon: Package },
  { key: "orders", icon: ClipboardList },
  { key: "collections", icon: Layers },
  { key: "payments", icon: Wallet },
  { key: "settings", icon: Settings },
];

/** Mini admin layout: icon sidebar + content. */
export function AdminLayout({ active, children }: { active?: string; children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex">
      <div className="flex w-[9cqw] flex-col items-center gap-[1.6cqh] border-r py-[2.5cqh]">
        <span className="mb-[1cqh] size-[4cqw] rounded-[1cqw] bg-gradient-to-br from-violet-500 to-fuchsia-500" />
        {NAV.map(({ key, icon: Icon }) => (
          <span
            key={key}
            className={cn(
              "flex size-[5cqw] items-center justify-center rounded-[1cqw] transition-colors duration-300",
              active === key ? "bg-primary text-primary-foreground" : "text-muted-foreground",
            )}
          >
            <Icon className="size-[2.6cqw]" />
          </span>
        ))}
      </div>
      <div className="relative min-w-0 flex-1 p-[3cqw]">{children}</div>
    </div>
  );
}

/** A skeleton text line. */
export function Line({ w = 60, className, strong }: { w?: number; className?: string; strong?: boolean }) {
  return (
    <span
      className={cn(
        "block h-[1.6cqh] rounded-full",
        strong ? "bg-foreground/70" : "bg-muted-foreground/20",
        className,
      )}
      style={{ width: `${w}%` }}
    />
  );
}

/** A small real-text label, for the words the guide refers to. */
export function Text({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("block truncate text-[2.3cqw] leading-tight", className)}>{children}</span>;
}

export function MockButton({
  children,
  variant = "primary",
  pressed,
  className,
}: {
  children: ReactNode;
  variant?: "primary" | "outline" | "success" | "danger";
  pressed?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center gap-[0.8cqw] rounded-[1cqw] px-[2cqw] py-[1.2cqh] text-[2.1cqw] font-medium whitespace-nowrap transition-[transform,background-color] duration-150",
        variant === "primary" && "bg-primary text-primary-foreground",
        variant === "outline" && "border bg-background",
        variant === "success" && "bg-emerald-600 text-white",
        variant === "danger" && "border border-destructive/40 text-destructive",
        pressed && "scale-[0.94]",
        className,
      )}
    >
      {children}
    </span>
  );
}

const THUMBS: { from: string; to: string; icon: LucideIcon }[] = [
  { from: "#f6c99b", to: "#e07a5f", icon: Shirt },
  { from: "#b8e0d2", to: "#4f9d8b", icon: ShoppingBag },
  { from: "#e8d3ff", to: "#9a6fd6", icon: Gem },
  { from: "#ffe29a", to: "#e3a93c", icon: Footprints },
  { from: "#c9dcff", to: "#5b82d6", icon: Watch },
  { from: "#ffd0dc", to: "#d9687f", icon: Glasses },
];

/** A product photo stand-in. */
export function Thumb({ i = 0, className, style }: { i?: number; className?: string; style?: CSSProperties }) {
  const t = THUMBS[i % THUMBS.length];
  const Icon = t.icon;
  return (
    <span
      className={cn("relative flex items-center justify-center overflow-hidden rounded-[1.2cqw]", className)}
      style={{ background: `linear-gradient(140deg, ${t.from}, ${t.to})`, ...style }}
    >
      <Icon className="size-[45%] text-white/85" strokeWidth={1.6} />
    </span>
  );
}

/** Fades and lifts its content in when `show` turns on. */
export function Reveal({
  show,
  children,
  className,
  from = "up",
  delay = 0,
  style,
}: {
  show: boolean;
  children: ReactNode;
  className?: string;
  from?: "up" | "down" | "left" | "right" | "scale";
  delay?: number;
  style?: CSSProperties;
}) {
  const hidden = {
    up: "translateY(2.5cqh)",
    down: "translateY(-2.5cqh)",
    left: "translateX(3cqw)",
    right: "translateX(-3cqw)",
    scale: "scale(0.94)",
  }[from];
  return (
    <div
      className={className}
      style={{
        opacity: show ? 1 : 0,
        transform: show ? "none" : hidden,
        transition: `opacity 320ms ${EASE_OUT} ${show ? delay : 0}ms, transform 420ms ${EASE_OUT} ${show ? delay : 0}ms`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/**
 * A pointer that glides to the element marked `data-cursor={target}` inside
 * the same <Stage> and shows a tap ring while `tap` is true. Aiming at
 * elements (not coordinates) keeps it on target at every size. Put it as a
 * direct child of <Stage>.
 */
export function Cursor({ target, tap, hidden }: { target?: string; tap?: boolean; hidden?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const stage = ref.current?.parentElement?.closest("[data-stage]") as HTMLElement | null;
    if (!stage || !target) return;
    const measure = () => {
      const el = stage.querySelector(`[data-cursor="${target}"]`) as HTMLElement | null;
      if (!el) return;
      const s = stage.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (!s.width || !s.height) return;
      setPos({
        x: ((r.left + r.width * 0.55 - s.left) / s.width) * 100,
        y: ((r.top + r.height * 0.6 - s.top) / s.height) * 100,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [target]);

  const p = pos ?? { x: 70, y: 80 };
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute top-0 left-0 z-20"
      style={{
        transform: `translate(${p.x}cqw, ${p.y}cqh)`,
        transition: `transform 700ms ${EASE_IN_OUT}, opacity 200ms ease`,
        opacity: hidden || !pos ? 0 : 1,
      }}
    >
      <span
        className="absolute -top-[3cqw] -left-[3cqw] size-[6cqw] rounded-full bg-primary/25"
        style={{
          transform: tap ? "scale(1)" : "scale(0.4)",
          opacity: tap ? 1 : 0,
          transition: `transform 260ms ${EASE_OUT}, opacity 260ms ${EASE_OUT}`,
        }}
      />
      <svg
        viewBox="0 0 24 24"
        className="relative -mt-[0.6cqw] -ml-[0.6cqw] size-[4.2cqw] drop-shadow-[0_0.4cqw_0.6cqw_rgb(0_0_0/0.3)]"
        style={{ transform: tap ? "scale(0.88)" : "none", transition: "transform 160ms ease-out" }}
      >
        <path
          d="M5 3l14 7.5-6.2 1.6L10 18.5z"
          className="fill-foreground stroke-background"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/** A small toast-style confirmation, bottom-centre of whatever holds it. */
export function MockToast({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <Reveal
      show={show}
      className="absolute right-0 bottom-[3cqh] left-0 z-10 flex justify-center"
    >
      <span className="rounded-full bg-foreground px-[2.4cqw] py-[1cqh] text-[2cqw] font-medium text-background shadow-lg">
        {children}
      </span>
    </Reveal>
  );
}

/** A status pill matching the admin's order statuses. */
export function StatusPill({ status }: { status: "Pending" | "Confirmed" | "Completed" | "Cancelled" | "Modified" }) {
  const tone = {
    Pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    Confirmed: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    Modified: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
    Completed: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    Cancelled: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  }[status];
  return (
    <span
      className={cn(
        "inline-block rounded-full px-[1.6cqw] py-[0.4cqh] text-[1.9cqw] font-medium transition-colors duration-300",
        tone,
      )}
    >
      {status}
    </span>
  );
}

export function Toggle({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "relative inline-block h-[2.8cqh] w-[5cqw] shrink-0 rounded-full transition-colors duration-200",
        on ? "bg-primary" : "bg-muted-foreground/30",
      )}
    >
      <span
        className="absolute top-1/2 left-[0.4cqw] size-[2cqw] rounded-full bg-background shadow"
        style={{
          transform: `translate(${on ? "2.2cqw" : "0"}, -50%)`,
          transition: `transform 220ms ${EASE_OUT}`,
        }}
      />
    </span>
  );
}

/** Wraps a scene so it can own a ref for useScenePhase. */
export function useStageRef() {
  return useRef<HTMLDivElement>(null);
}
