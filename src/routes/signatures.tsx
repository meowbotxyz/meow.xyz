import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check, Trash2 } from "lucide-react";
import { DashboardShell, customizeTabs } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { Btn } from "@/components/meow/StatCard";
import { cn } from "@/lib/utils";
import { readCustomize, saveCustomize } from "@/lib/meow-customize";
import { useMeowProfile } from "@/lib/meow-session";

export const Route = createFileRoute("/signatures")({
  head: () => ({ meta: [
    { title: "Chữ ký — meow.xyz" }, { name: "description", content: "Cho khách ký lên trang meow.xyz của bạn." },
    { property: "og:title", content: "Chữ ký — meow.xyz" }, { property: "og:description", content: "Cho khách ký lên trang meow.xyz của bạn." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <RequireUser>{(u) => <Signatures user={u} />}</RequireUser>,
});

type S = { show: boolean; auto: boolean; sig: string };
type GuestSignature = { id: string; name: string; image: string; at: number; approved: boolean };
const KEY = "meow_signatures";

function Toggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return <Btn role="switch" aria-checked={on} aria-label={label} onClick={onClick} className={cn("relative h-6 w-11 shrink-0 rounded-full border-0 p-0 transition-colors", on ? "bg-primary" : "bg-input")}><span className={cn("absolute top-0.5 size-5 rounded-full bg-foreground transition-all", on ? "left-[22px]" : "left-0.5")} /></Btn>;
}

function Pad({ onDone }: { onDone: (url: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [inked, setInked] = useState(false);
  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => { const r = e.currentTarget.getBoundingClientRect(); return [(e.clientX - r.left) * (400 / r.width), (e.clientY - r.top) * (160 / r.height)] as const; };
  return (<>
    <canvas ref={ref} width={400} height={160} className="w-full touch-none rounded-[12px] border border-input bg-secondary/40"
      onPointerDown={(e) => { const ctx = e.currentTarget.getContext("2d"); if (!ctx) return; drawing.current = true; setInked(true); const [x, y] = pos(e); e.currentTarget.setPointerCapture(e.pointerId); ctx.strokeStyle = "#f4f4f5"; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(x, y); }}
      onPointerMove={(e) => { if (!drawing.current) return; const ctx = e.currentTarget.getContext("2d"); const [x, y] = pos(e); ctx?.lineTo(x, y); ctx?.stroke(); }}
      onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }} />
    <div className="mt-4 flex justify-end gap-2">
      <Btn onClick={() => { const c = ref.current; c?.getContext("2d")?.clearRect(0, 0, 400, 160); setInked(false); }}>Xóa</Btn>
      <Btn primary disabled={!inked} onClick={() => { if (ref.current && inked) onDone(ref.current.toDataURL("image/png")); }}>Lưu chữ ký</Btn>
    </div>
  </>);
}

function Signatures({ user }: { user: string }) {
  const [s, setS] = useState<S>({ show: false, auto: false, sig: "" });
  const [profile] = useMeowProfile();
  const profileName = profile.u || user;
  const guestKey = `meow_guest_signatures_${profileName}`;
  const [entries, setEntries] = useState<GuestSignature[]>([]);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try {
      const settings = JSON.parse(localStorage.getItem(KEY) || "{}") as Partial<S>;
      const customize = readCustomize();
      const show = settings.show === true || customize.signatures;
      setS({ show, auto: settings.auto === true, sig: typeof settings.sig === "string" ? settings.sig : "" });
      if (show !== customize.signatures) saveCustomize({ ...customize, signatures: show });
      const savedEntries = JSON.parse(localStorage.getItem(guestKey) || "[]") as unknown;
      if (Array.isArray(savedEntries)) setEntries(savedEntries.filter((entry): entry is GuestSignature => Boolean(entry && typeof entry === "object" && "id" in entry && "name" in entry && "image" in entry && "approved" in entry)).slice(0, 100));
    } catch { /* keep the signature manager available without local storage */ }
  }, [guestKey]);
  const update = (p: Partial<S>) => setS((o) => {
    const n = { ...o, ...p };
    try {
      localStorage.setItem(KEY, JSON.stringify(n));
      if (p.show !== undefined) saveCustomize({ ...readCustomize(), signatures: p.show });
    } catch { /* keep the visual state when storage is unavailable */ }
    return n;
  });
  const updateEntry = (id: string, change: Partial<GuestSignature>) => setEntries((current) => {
    const next = current.map((entry) => entry.id === id ? { ...entry, ...change } : entry);
    try { localStorage.setItem(guestKey, JSON.stringify(next)); } catch { /* keep this view updated */ }
    return next;
  });
  const removeEntry = (id: string) => setEntries((current) => {
    const next = current.filter((entry) => entry.id !== id);
    try { localStorage.setItem(guestKey, JSON.stringify(next)); } catch { /* keep this view updated */ }
    return next;
  });
  const visibleEntries = entries.filter((entry) => entry.approved);
  const pendingEntries = entries.filter((entry) => !entry.approved);
  const card = "rounded-[14px] border border-border p-5";
  return (
    <DashboardShell user={user} crumbs={["Tùy chỉnh", "Chữ ký"]} title="Liên kết Bio" subtitle="Cho khách ký lên trang của bạn và chọn chữ ký nào được hiển thị." tabs={customizeTabs}>
      <div className="flex max-w-[920px] flex-col gap-4">
        <section className={card}>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4"><div><p className="font-semibold">Hiện chữ ký trên trang của tôi</p><p className="text-sm text-muted-foreground">Mặc định tắt. Khi bật, khách thấy nút Chữ ký trên trang của bạn.</p></div><Toggle label="Hiện chữ ký" on={s.show} onClick={() => update({ show: !s.show })} /></div>
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4"><div><p className="font-semibold">Tự động duyệt</p><p className="text-sm text-muted-foreground">Chữ ký mới lên trang ngay. Tắt để tự duyệt từng chữ ký.</p></div><Toggle label="Tự động duyệt" on={s.auto} onClick={() => update({ auto: !s.auto })} /></div>
          <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4 sm:flex-row sm:items-center">
            <div className="grid h-16 w-40 shrink-0 place-items-center rounded-[12px] border border-input text-sm text-muted-foreground">{s.sig ? <img src={s.sig} alt="Chữ ký của bạn" className="h-full w-full object-contain" /> : "Chưa vẽ"}</div>
            <div className="min-w-0 flex-1"><p className="font-semibold">Chữ ký của bạn</p><p className="text-sm text-muted-foreground">Tự điền sẵn khi bạn ký trang của người khác.</p></div>
            <Btn onClick={() => setOpen(true)}>Vẽ</Btn>
          </div>
        </section>
        <section className="grid rounded-[14px] border border-border sm:grid-cols-2">
          <div className="p-5"><p className="text-2xl font-semibold">{visibleEntries.length}</p><p className="text-sm text-muted-foreground">trên 100 chữ ký hiện trên trang</p></div>
          <div className="border-t border-border p-5 sm:border-l sm:border-t-0"><p className="text-2xl font-semibold">{pendingEntries.length}</p><p className="text-sm text-muted-foreground">Đang chờ bạn duyệt</p></div>
        </section>
        <section className={card}><div className="flex justify-between gap-3"><p className="font-semibold">Trên trang của bạn</p><p className="text-sm text-muted-foreground">Chữ ký ghim hiện trước</p></div>{entries.length ? <div className="mt-4 space-y-2">{entries.map((entry) => <div key={entry.id} className="flex items-center gap-3 rounded-xl border border-border p-3"><img src={entry.image} alt={`Chữ ký của ${entry.name}`} className="h-12 min-w-0 flex-1 object-contain object-left" /><span className="shrink-0 text-sm">{entry.name}</span><span className="shrink-0 rounded-md border border-border px-2 py-1 text-[10px] text-muted-foreground">{entry.approved ? "Đang hiện" : "Chờ duyệt"}</span>{!entry.approved && <button type="button" aria-label={`Duyệt chữ ký của ${entry.name}`} title="Duyệt" className="rounded-md p-2 text-success hover:bg-secondary" onClick={() => updateEntry(entry.id, { approved: true })}><Check size={15} /></button>}<button type="button" aria-label={`Xóa chữ ký của ${entry.name}`} title="Xóa" className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-foreground" onClick={() => removeEntry(entry.id)}><Trash2 size={15} /></button></div>)}</div> : <p className="mt-6 text-sm text-muted-foreground">Chưa có chữ ký nào. Khách có thể ký trên trang khi bạn bật tính năng này.</p>}</section>
        <section className={card}><div className="flex justify-between gap-3"><p className="font-semibold">Bạn đã ký</p><p className="text-sm text-muted-foreground">Ở các trang khác</p></div><p className="mt-6 text-sm text-muted-foreground">Bạn chưa ký trang nào.</p></section>
      </div>
      <MeowDialog open={open} onOpenChange={setOpen} title="Vẽ chữ ký" description="Dùng chuột hoặc ngón tay để ký.">
        <Pad onDone={(url) => { update({ sig: url }); setOpen(false); }} />
      </MeowDialog>
    </DashboardShell>
  );
}
