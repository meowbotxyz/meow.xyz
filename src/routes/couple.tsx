import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Calendar, Heart, PenLine } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, customizeTabs } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";
import { cn } from "@/lib/utils";
import { Btn } from "@/components/meow/StatCard";
import { MeowLogo } from "@/components/meow/Logo";
import { bioBackground } from "@/lib/meow-public";

export const Route = createFileRoute("/couple")({
  head: () => ({ meta: [
    { title: "Couple — meow.xyz" }, { name: "description", content: "Ghép đôi hồ sơ meow.xyz với người ấy." },
    { property: "og:title", content: "Couple — meow.xyz" }, { property: "og:description", content: "Ghép đôi hồ sơ meow.xyz với người ấy." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <RequireUser>{(u) => <Couple user={u} />}</RequireUser>,
});

type C = { on: boolean; date: string; partner: string; note: string; mine: string; theirs: string; heart?: string; background?: string };
const KEY = "meow_couple";
const field = "h-11 w-full rounded-[12px] border border-input bg-secondary/50 px-3 text-sm outline-hidden";

function AvatarPick({ label, value, onPick }: { label: string; value: string; onPick: (v: string) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-[12px] border border-input p-3">
      {value ? <img src={value} alt="" className="size-14 shrink-0 rounded-full object-cover" /> : <span className="grid size-14 shrink-0 place-items-center rounded-full bg-secondary"><MeowLogo size={26} /></span>}
      <span className="min-w-0"><b className="text-sm">{label}</b><span className="block text-xs text-muted-foreground">PNG, JPG, WEBP hoặc GIF · tối đa 5 MB</span></span>
      <input type="file" accept="image/*" className="hidden" onChange={(e) => {
        const f = e.target.files?.[0]; if (!f) return;
        if (f.size > 5 * 1024 * 1024) { toast.error("Ảnh vượt quá 5 MB"); return; }
        const r = new FileReader(); r.onload = () => onPick(String(r.result)); r.readAsDataURL(f);
      }} />
    </label>
  );
}

function Couple({ user }: { user: string }) {
  const [c, setC] = useState<C>({ on: false, date: "", partner: "", note: "", mine: "", theirs: "" });
  const [entered, setEntered] = useState(false);
  useEffect(() => { try { const r = localStorage.getItem(KEY); if (r) setC(JSON.parse(r) as C); } catch { /* ignore */ } }, []);
  const set = (p: Partial<C>) => setC((o) => ({ ...o, ...p }));
  const save = (next: C) => { try { localStorage.setItem(KEY, JSON.stringify(next)); toast.success("Đã lưu Bio Couple"); } catch { toast.error("Ảnh quá lớn để lưu trong trình duyệt"); } };
  return (
    <DashboardShell user={user} crumbs={["Tùy chỉnh", "Couple"]} title="Liên kết Bio" subtitle="Ghép đôi hồ sơ với người ấy và hiển thị trên bio của bạn." tabs={customizeTabs}>
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,600px)_minmax(240px,1fr)]">
      <section className="min-w-0 border-t border-border pt-5">
        <h2 className="font-semibold">Bio Couple</h2>
        <p className="mt-1 text-sm text-muted-foreground">Kết nối với người thương và hiển thị mối quan hệ trên hồ sơ.</p>
        <Btn onClick={() => { const n = { ...c, on: !c.on }; setC(n); save(n); }} className={cn("mt-4 h-11 w-full rounded-lg border text-sm font-semibold", c.on ? "border-success/50 bg-success/10 text-success" : "border-destructive/60 bg-destructive/15 text-destructive")}>
          {c.on ? "Đã bật Bio Couple — bấm để tắt" : "Bật Bio Couple"}
        </Btn>
        <p className="mt-5 text-sm font-medium">Ngày bắt đầu</p>
        <label className={cn(field, "mt-2 flex items-center gap-2")}><Calendar size={16} /><input type="date" value={c.date} onChange={(e) => set({ date: e.target.value })} className="flex-1 bg-transparent outline-hidden" /></label>
        <p className="mt-4 text-sm font-medium">Username / UID người ấy</p>
        <label className={cn(field, "mt-2 flex items-center gap-2")}><PenLine size={16} /><input value={c.partner} onChange={(e) => set({ partner: e.target.value })} placeholder="username zyo hoặc uid:123" className="flex-1 bg-transparent outline-hidden" /></label>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div><p className="mb-2 text-sm font-medium">Avatar của bạn</p><AvatarPick label="Tải avatar lên" value={c.mine} onPick={(v) => set({ mine: v })} /></div>
          <div><p className="mb-2 text-sm font-medium">Avatar người ấy</p><AvatarPick label="Tải avatar lên" value={c.theirs} onPick={(v) => set({ theirs: v })} /></div>
        </div>
        <p className="mt-4 text-sm font-medium">Lời nhắn</p>
        <input aria-label="Lời nhắn" value={c.note} onChange={(e) => set({ note: e.target.value })} placeholder="lời nhắn" maxLength={120} className={cn(field, "mt-2")} />
        <p className="mt-4 text-sm font-medium">Icon trái tim</p>
        <div className="mt-2 flex gap-2">{["❤️", "💕", "💗", "💘"].map((heart) => <Btn key={heart} aria-label={`Chọn ${heart}`} aria-pressed={(c.heart || "❤️") === heart} onClick={() => set({ heart })} className={cn("size-11 px-0 text-xl", (c.heart || "❤️") === heart && "border-primary bg-bar")}>{heart}</Btn>)}</div>
        <p className="mt-4 text-sm font-medium">Ảnh nền Couple</p>
        <div className="mt-2"><AvatarPick label="Tải ảnh nền lên" value={c.background || ""} onPick={(background) => set({ background })} /></div>
        {c.on && c.partner && (
          <div className="mt-5 flex items-center justify-center gap-3 rounded-[12px] border border-input p-4 text-sm">
            <b>{user}</b><Heart size={18} className="fill-destructive text-destructive" /><b>{c.partner}</b>
            {c.date && <span className="text-muted-foreground">· từ {c.date}</span>}
          </div>
        )}
        <Btn primary onClick={() => save(c)} className="mt-5 h-11 w-full">Lưu</Btn>
      </section>
      <aside className="mx-auto w-full max-w-[290px] xl:sticky xl:top-6">
        <p className="mb-4 text-center text-sm text-muted-foreground">Xem trước</p>
        <div className="relative flex aspect-[9/17] items-center justify-center overflow-hidden rounded-[32px] border-4 border-input bg-secondary p-5">
          <img src={c.background || bioBackground} alt="Ảnh nền xem trước" className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute left-1/2 top-2 h-5 w-24 -translate-x-1/2 rounded-full bg-background" />
          {!entered ? <Btn className="absolute inset-0 h-full w-full rounded-none border-0 bg-background/65 font-semibold backdrop-blur-md" onClick={() => setEntered(true)}>click to enter...</Btn> : <div className="relative w-full rounded-lg bg-background/60 p-4 text-center backdrop-blur-md"><div className="flex items-center justify-center gap-2">{c.mine ? <img src={c.mine} alt="Avatar của bạn" className="size-14 rounded-full object-cover" /> : <MeowLogo size={42} />}<span className="text-2xl">{c.heart || "❤️"}</span>{c.theirs ? <img src={c.theirs} alt="Avatar người ấy" className="size-14 rounded-full object-cover" /> : <MeowLogo size={42} />}</div><p className="mt-4 break-words text-sm font-semibold">{c.partner || "Người ấy"}</p><p className="mt-2 break-words text-xs leading-5">{c.note}</p>{c.date && <p className="mt-3 text-xs text-brand-soft">{c.date}</p>}</div>}
        </div>
      </aside>
      </div>
    </DashboardShell>
  );
}
