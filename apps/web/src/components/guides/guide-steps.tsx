"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { GuideStep } from "@/lib/guides";
import { GuideScene } from "./scenes";

// A guide's steps beside one sticky illustration (desktop), or each step
// with its own illustration under it (phone). On desktop the illustration
// follows whichever step is in the middle of the screen, and clicking a
// step jumps the illustration to it.

export function GuideSteps({ slug, steps }: { slug: string; steps: GuideStep[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (!visible.length) return;
        const top = visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        const i = refs.current.indexOf(top.target as HTMLElement);
        if (i >= 0) setActive(i);
      },
      // A band across the middle of the screen: the step crossing it is "current".
      { rootMargin: "-40% 0px -50% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [steps.length]);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-12">
      <ol className="flex flex-col gap-4 lg:gap-2 lg:pb-[30vh]">
        {steps.map((step, i) => (
          <li
            key={step.title}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="scroll-mt-24"
          >
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-current={active === i ? "step" : undefined}
              className={cn(
                "group w-full rounded-2xl border p-5 text-left transition-[background-color,border-color] duration-200 lg:border-transparent",
                active === i ? "lg:border-border lg:bg-muted/50" : "lg:hover:bg-muted/30",
              )}
            >
              <div className="flex items-start gap-4">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors duration-200",
                    active === i && "border-primary bg-primary text-primary-foreground",
                  )}
                >
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-pretty">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-pretty text-muted-foreground">{step.body}</p>
                  {step.points && (
                    <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                      {step.points.map((p) => (
                        <li key={p} className="flex gap-2">
                          <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-muted-foreground/60" />
                          <span className="text-pretty">{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </button>
            {/* Phones: each step carries its own illustration. */}
            <div className="mt-3 lg:hidden">
              <GuideScene slug={slug} step={i} />
            </div>
          </li>
        ))}
      </ol>
      <div className="hidden lg:block">
        <div className="sticky top-24">
          <GuideScene slug={slug} step={active} />
          <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
            {steps.map((s, i) => (
              <span
                key={s.title}
                className={cn(
                  "h-1.5 rounded-full transition-[width,background-color] duration-300",
                  i === active ? "w-5 bg-foreground" : "w-1.5 bg-muted-foreground/30",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
