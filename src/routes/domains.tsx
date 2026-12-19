import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowUpRight, Copy, ExternalLink, Heart, Plus } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/meow/DashboardShell";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { RequireUser } from "@/components/meow/RequireUser";
import { Btn, Card } from "@/components/meow/StatCard";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/domains")({
  head: () => ({
    meta: [
      { title: "Tên miền • meow.xyz" },
      { name: "description", content: "Nhận và theo dõi tên miền riêng trỏ về hồ sơ meow.xyz của bạn." },
      { property: "og:title", content: "Tên miền • meow.xyz" },
      { property: "og:description", content: "Nhận và theo dõi tên miền riêng trỏ về hồ sơ meow.xyz của bạn." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <RequireUser>{(u) => <Domains user={u} />}</RequireUser>,
});

const community = [
  { domain: "bio.zyo.example", owner: "meow.xyz", age: "43 ngày trước", likes: 44, newest: 3 },
  { domain: "hello.zyo.example", owner: "Community", age: "42 ngày trước", likes: 20, newest: 2 },
  { domain: "social.zyo.example", owner: "Community", age: "41 ngày trước", likes: 14, newest: 1 },
];

function Domains({ user }: { user: string }) {
  const [sort, setSort] = useState<"likes" | "new">("likes");
  const [liked, setLiked] = useState<Set<string>>(() => new Set());
  const [dialog, setDialog] = useState<"buy" | "unleash" | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [domainDraft, setDomainDraft] = useState("");
  const [domainMessage, setDomainMessage] = useState("");

  const rows = useMemo(() => [...community].sort((a, b) => {
    if (sort === "new") return b.newest - a.newest;
    const likeA = a.likes + (liked.has(a.domain) ? 1 : 0);
    const likeB = b.likes + (liked.has(b.domain) ? 1 : 0);
    return likeB - likeA;
  }), [sort, liked]);

  const toggleLike = (domain: string) => setLiked((current) => {
    const next = new Set(current);
    if (next.has(domain)) next.delete(domain); else next.add(domain);
    return next;
  });
  const checkDomain = () => {
    const value = domainDraft.trim().toLowerCase();
    if (!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(value)) { setDomainMessage("Hãy nhập một tên miền hợp lệ, ví dụ: tenban.example."); return; }
    setDomainMessage(`${value} là tên miền demo hợp lệ. Bản dựng này chưa kết nối dịch vụ mua tên miền.`);
  };
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(`https://${value}`); toast.success("Đã sao chép địa chỉ demo"); } catch { toast.error("Không sao chép được"); }
  };

  return (
    <DashboardShell user={user} crumbs={["Tài khoản", "Tên miền"]} subtitle="Nhận, mua và theo dõi tên miền riêng trỏ về hồ sơ của bạn.">
      <div className="mx-auto max-w-[960px] space-y-6">
        <Card className="px-5 py-7 text-center sm:px-8">
          <h2 className="text-lg font-semibold">Chưa có tên miền riêng</h2>
          <p className="mt-3 text-sm text-muted-foreground">Mua tên miền, dùng số dư hoặc nhận tên miền miễn phí bên dưới.</p>
          <Btn className="mx-auto mt-5" onClick={() => { setDialog("buy"); setDomainMessage(""); }}><Plus size={15} />Mua tên miền</Btn>
          <p className="mt-5 text-sm text-muted-foreground">Thành viên Unleash được tặng tên miền riêng miễn phí vĩnh viễn. <button onClick={() => setDialog("unleash")} className="font-medium text-success hover:underline">Xem Unleash</button></p>
          <button onClick={() => { setDialog("buy"); setDomainMessage(""); }} className="mt-7 flex w-full items-center gap-3 rounded-[14px] border border-dashed border-success/35 bg-success/5 px-5 py-4 text-left transition-colors hover:bg-success/10">
            <span className="grid size-8 place-items-center rounded-full bg-success/10 text-success"><Plus size={15} /></span><span className="flex-1 text-sm font-semibold">Mua tên miền</span><span className="text-xs text-muted-foreground">đã dùng 0/1</span>
          </button>
        </Card>

        <Card className="p-0 overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-4 p-[22px] pb-4">
            <div><h2 className="text-xl font-semibold">Tên miền cộng đồng</h2><p className="mt-1 text-sm text-muted-foreground">Các domain demo được cộng đồng chia sẻ. Thích domain bạn dùng để đẩy nó lên top.</p></div>
            <div className="flex gap-1 rounded-[10px] bg-secondary p-1">
              <button onClick={() => setSort("likes")} className={cn("rounded-lg px-3 py-1.5 text-sm text-muted-foreground", sort === "likes" && "bg-background text-foreground shadow-sm")}>Nhiều like</button>
              <button onClick={() => setSort("new")} className={cn("rounded-lg px-3 py-1.5 text-sm text-muted-foreground", sort === "new" && "bg-background text-foreground shadow-sm")}>Mới nhất</button>
            </div>
          </div>
          <div className="space-y-2.5 px-[22px] pb-[22px]">
            {rows.map((row, index) => {
              const isLiked = liked.has(row.domain);
              return (
                <div key={row.domain} className="flex flex-wrap items-center gap-3 rounded-[13px] border border-input/60 bg-background/35 p-3 sm:flex-nowrap">
                  <span className="w-7 shrink-0 text-center text-xs font-semibold text-brand-soft">#{index + 1}</span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-bar text-xs font-semibold text-brand-soft">{row.owner.charAt(0)}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-brand-soft">{row.domain}</p><p className="mt-0.5 truncate text-xs text-muted-foreground">bởi {row.owner} · {row.age}</p></div>
                  <div className="ml-auto flex items-center gap-2">
                    <Btn className="border-success/20 text-success hover:bg-success/10" onClick={() => setPreview(row.domain)}>Mở link</Btn>
                    <button aria-label={`${isLiked ? "Bỏ thích" : "Thích"} ${row.domain}`} aria-pressed={isLiked} onClick={() => toggleLike(row.domain)} className={cn("flex h-9 items-center gap-1.5 rounded-[10px] border border-input bg-secondary px-3 text-sm text-muted-foreground hover:bg-secondary-hover", isLiked && "text-brand-soft")}><Heart size={14} fill={isLiked ? "currentColor" : "none"} />{row.likes + (isLiked ? 1 : 0)}</button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <MeowDialog open={dialog === "buy"} onOpenChange={(open) => !open && setDialog(null)} title="Mua tên miền" description="Nhập tên miền bạn muốn dùng cho hồ sơ meow.xyz.">
        <form onSubmit={(event) => { event.preventDefault(); checkDomain(); }}>
          <label htmlFor="domain-name" className="text-sm font-medium">Tên miền</label>
          <input id="domain-name" value={domainDraft} onChange={(event) => setDomainDraft(event.target.value)} placeholder="tenban.example" className="mt-2 h-11 w-full rounded-[10px] border border-input bg-background px-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary" />
          {domainMessage && <p className="mt-3 rounded-[10px] bg-secondary p-3 text-sm leading-6 text-muted-foreground">{domainMessage}</p>}
          <Btn primary type="submit" className="mt-5 w-full">Kiểm tra tên miền demo</Btn>
        </form>
      </MeowDialog>
      <MeowDialog open={dialog === "unleash"} onOpenChange={(open) => !open && setDialog(null)} title="Unleash" description="Gói mở rộng dành cho hồ sơ meow.xyz.">
        <div className="rounded-[12px] bg-secondary p-4 text-sm leading-6 text-muted-foreground">Quyền lợi tên miền trong ảnh mẫu được giữ để trình diễn giao diện. Bản demo chưa mở bán gói Unleash.</div><Btn primary className="mt-5 w-full" onClick={() => setDialog(null)}>Đóng</Btn>
      </MeowDialog>
      <MeowDialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)} title="Xem tên miền cộng đồng" description="Đây là địa chỉ .example dùng cho dữ liệu trình diễn, không dẫn tới website thật.">
        <div className="flex items-center gap-3 rounded-[12px] border border-input bg-background p-4"><ExternalLink size={18} className="shrink-0 text-brand-soft" /><p className="min-w-0 flex-1 truncate text-sm font-semibold">{preview}</p><ArrowUpRight size={16} className="text-muted-foreground" /></div>
        <Btn primary className="mt-5 w-full" onClick={() => preview && copy(preview)}><Copy size={14} />Sao chép địa chỉ</Btn>
      </MeowDialog>
    </DashboardShell>
  );
}
