"use client";

import { useEffect, useState } from "react";
import {
  BellOff,
  CalendarDays,
  CheckCheck,
  ExternalLink,
  MessageCircle,
  Settings2,
  Webhook,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { personById, projectById, type WeeklyEntry } from "../_data/fixtures";
import {
  TEMPLATES,
  TEMPLATE_BUTTON,
  WA_EVENTS,
  maskedPhone,
  messageBody,
  type WaSend,
} from "../_data/whatsapp";

/* WhatsApp's own light-mode chat colours. The phone is the one surface in
   the demo that is not RicherTask's UI, so it does not use the demo's tokens. */
const WA = {
  chat: "bg-[#efeae2]",
  bar: "bg-[#f0f2f5]",
  bubble: "bg-white shadow-[0_1px_0.5px_rgb(11_20_26/0.13)]",
  text: "text-[#111b21]",
  meta: "text-[#667781]",
  link: "text-[#027eb5]",
} as const;

/**
 * 0 the event fires in RicherTask · 1 HookMyApp takes it · 2 Meta's Cloud API
 * sends it · 3 delivered, the message lands. Mount with a fresh `key` to replay.
 */
function usePhase(): number {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const marks = reduce ? [0, 0, 0] : [380, 820, 1250];
    const timers = marks.map((ms, i) => setTimeout(() => setPhase(i + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, []);
  return phase;
}

function clock(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function Node({
  reached,
  icon: Icon,
  label,
  sub,
}: {
  reached: boolean;
  icon: typeof Webhook;
  label: string;
  sub: React.ReactNode;
}) {
  return (
    <li className="relative z-10 flex flex-col items-center gap-1 text-center">
      <span
        className={cn(
          "grid size-6 place-items-center rounded-full border transition-colors duration-300",
          reached
            ? "border-healthy/70 bg-ink-900 text-healthy"
            : "border-ink-600 bg-ink-900 text-faint",
        )}
      >
        <Icon className="size-3" />
      </span>
      <span
        dir="ltr"
        className={cn(
          "text-[10.5px] leading-none font-medium transition-colors duration-300",
          reached ? "text-fg" : "text-faint",
        )}
      >
        {label}
      </span>
      <span className="text-[10px] leading-tight text-muted-foreground">
        {sub}
      </span>
    </li>
  );
}

export function WhatsAppSend({
  send,
  compact = false,
}: {
  send: WaSend;
  compact?: boolean;
}) {
  const phase = usePhase();
  const [time] = useState(clock);
  const delivered = phase >= 3;
  const first = personById(send.to[0] ?? "");
  const eventLabel = WA_EVENTS.find((e) => e.id === send.event)?.label;

  return (
    <div className="space-y-3">
      {/* -------------------------------------------------------- pipeline */}
      <ol className="relative grid grid-cols-3" aria-hidden>
        <span className="absolute inset-x-[16.67%] top-3 h-px bg-ink-700" />
        <span
          className={cn(
            "absolute inset-x-[16.67%] top-3 h-px origin-right bg-healthy transition-transform duration-500 ease-out-expo motion-reduce:transition-none",
            phase === 0
              ? "scale-x-0"
              : phase === 1
                ? "scale-x-50"
                : "scale-x-100",
          )}
        />
        <Node reached icon={CalendarDays} label="RicherTask" sub={eventLabel} />
        <Node
          reached={phase >= 1}
          icon={Webhook}
          label="HookMyApp"
          sub="Cloud API"
        />
        <Node
          reached={phase >= 2}
          icon={MessageCircle}
          label="WhatsApp"
          sub={
            delivered ? (
              <span className="inline-flex items-center gap-0.5 text-healthy">
                <CheckCheck className="size-3" />
                נמסר
              </span>
            ) : (
              "נשלח…"
            )
          }
        />
      </ol>

      {/* ------------------------------------------------------ recipients */}
      <ul className="flex flex-wrap gap-1.5">
        {send.to.map((id, i) => {
          const person = personById(id);
          if (!person) return null;
          return (
            <li
              key={id}
              className="flex items-center gap-1.5 rounded-md border border-border bg-ink-900 py-0.5 ps-0.5 pe-2 text-[11px]"
            >
              <span className="grid size-5 place-items-center rounded-full bg-muted text-[9.5px]">
                {person.initials}
              </span>
              <span>{person.name}</span>
              {!compact && (
                <span dir="ltr" className="tabular-nums text-[10px] text-faint">
                  {maskedPhone(id)}
                </span>
              )}
              <CheckCheck
                aria-hidden
                style={{ transitionDelay: delivered ? `${i * 120}ms` : "0ms" }}
                className={cn(
                  "size-3 text-healthy transition-opacity duration-300 motion-reduce:transition-none",
                  delivered ? "opacity-100" : "opacity-0",
                )}
              />
            </li>
          );
        })}
      </ul>

      {/* ----------------------------------------------------------- phone */}
      <div
        className={cn(
          "overflow-hidden rounded-lg border border-ink-700",
          WA.chat,
        )}
      >
        {!compact && (
          <div className={cn("flex items-center gap-2 px-3 py-1.5", WA.bar)}>
            <span className="grid size-6 place-items-center rounded-full bg-brand/15 text-[11px] font-bold text-brand">
              ר
            </span>
            <div className="min-w-0 leading-tight">
              <p
                dir="ltr"
                className={cn("text-right text-[12px] font-medium", WA.text)}
              >
                RicherTask
              </p>
              <p className={cn("text-[10px]", WA.meta)}>חשבון עסקי</p>
            </div>
            {first && (
              <p className={cn("ms-auto truncate text-[10px]", WA.meta)}>
                בטלפון של {first.name}
              </p>
            )}
          </div>
        )}

        <div className={cn("px-3", compact ? "py-2.5" : "py-3.5")}>
          <div
            className={cn(
              "max-w-[88%] origin-top-right rounded-lg rounded-ss-none transition-[opacity,transform,filter] duration-500 ease-out-expo motion-reduce:transition-none",
              WA.bubble,
              delivered
                ? "blur-0 translate-y-0 scale-100 opacity-100"
                : "translate-y-2 scale-[0.97] opacity-0 blur-[3px]",
            )}
          >
            <p
              className={cn(
                "px-2.5 pt-2 whitespace-pre-line",
                WA.text,
                compact
                  ? "text-[11.5px] leading-[1.35]"
                  : "text-[12.5px] leading-[1.45]",
              )}
            >
              {messageBody(send.event, send.entry)}
            </p>
            <p
              dir="ltr"
              className={cn(
                "px-2.5 pt-0.5 pb-1.5 text-left tabular-nums text-[10px]",
                WA.meta,
              )}
            >
              {time}
            </p>
            <span
              className={cn(
                "flex items-center justify-center gap-1.5 border-t border-black/10 py-1.5 text-[12px] font-medium",
                WA.link,
              )}
            >
              <ExternalLink aria-hidden className="size-3.5" />
              {TEMPLATE_BUTTON}
            </span>
          </div>
        </div>
      </div>

      {!compact && (
        <p className="text-[10.5px] text-muted-foreground">
          תבנית מאושרת ב-Meta:{" "}
          <span dir="ltr" className="font-mono text-faint">
            {TEMPLATES[send.event].name}
          </span>
        </p>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- toast */

export type WaToast =
  | { kind: "sent"; send: WaSend }
  | {
      kind: "skipped";
      key: number;
      entry: WeeklyEntry;
      reason: "off" | "nobody";
    };

export function WhatsAppToast({
  toast,
  onClose,
  onOpenSettings,
}: {
  toast: WaToast;
  onClose: () => void;
  onOpenSettings: (projectId: string) => void;
}) {
  const [shown, setShown] = useState(false);
  const [held, setHeld] = useState(false);
  const entry = toast.kind === "sent" ? toast.send.entry : toast.entry;
  const project = projectById(entry.projectId);

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (held) return;
    const t = setTimeout(onClose, toast.kind === "sent" ? 9000 : 6000);
    return () => clearTimeout(t);
  }, [held, onClose, toast.kind]);

  return (
    <div
      role="status"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className={cn(
        "fixed end-4 bottom-4 z-50 w-[min(360px,calc(100vw-2rem))] rounded-lg border border-ink-700 bg-ink-900 p-3 shadow-[0_8px_24px_rgb(24_24_27/0.12)] transition-[opacity,transform] duration-300 ease-out-expo motion-reduce:transition-none",
        shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
      )}
    >
      <div className="mb-2.5 flex items-start gap-2">
        {toast.kind === "sent" ? (
          <MessageCircle className="mt-0.5 size-4 shrink-0 text-healthy" />
        ) : (
          <BellOff className="mt-0.5 size-4 shrink-0 text-warn" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[12.5px] leading-snug font-medium">
            {toast.kind === "sent"
              ? `נשלחה הודעת WhatsApp ל-${toast.send.to.length === 1 ? "נמען אחד" : `${toast.send.to.length} נמענים`}`
              : "לא נשלחה הודעת WhatsApp"}
          </p>
          <p className="truncate text-[10.5px] text-muted-foreground">
            {toast.kind === "sent"
              ? `פרויקט: ${project?.name ?? ""}`
              : toast.reason === "off"
                ? `ההתראה "משימה הושלמה" כבויה בפרויקט ${project?.name ?? ""}`
                : `אין נמענים בפרויקט ${project?.name ?? ""}`}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="סגור"
          className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted/60 hover:text-fg"
        >
          <X className="size-3.5" />
        </button>
      </div>

      {toast.kind === "sent" && <WhatsAppSend send={toast.send} compact />}

      <button
        type="button"
        onClick={() => onOpenSettings(entry.projectId)}
        className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] text-subtle underline-offset-4 transition-colors hover:text-fg hover:underline"
      >
        <Settings2 className="size-3.5" />
        מי מקבל הודעות בפרויקט הזה
      </button>
    </div>
  );
}
