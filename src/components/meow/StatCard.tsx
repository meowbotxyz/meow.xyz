import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ className = "", children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-[14px] border border-border bg-card p-[22px]", className)}>{children}</section>;
}

export function StatCard({ icon, label, value, chip }: { icon: ReactNode; label: string; value: string; chip?: string }) {
  return (
    <div className="rounded-[14px] border border-border bg-card p-[18px]">
      <div className="flex items-center gap-3">
        <span className="grid size-[34px] shrink-0 place-items-center rounded-[10px] bg-muted text-muted-foreground">{icon}</span>
        <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{label}</span>
        {chip && <span className="shrink-0 rounded-[7px] bg-muted px-2 py-[3px] text-xs text-brand-soft">{chip}</span>}
      </div>
      <p className="mt-5 text-[24px] font-semibold leading-none">{value}</p>
    </div>
  );
}

export function Btn({ primary, children, ...p }: { primary?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-[10px] border px-3.5 text-[13px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-40",
        primary ? "border-primary bg-primary text-primary-foreground hover:bg-primary-hover" : "border-input bg-secondary hover:bg-secondary-hover",
        p.className,
      )}
    >
      {children}
    </button>
  );
}
