import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, GripVertical, Heart, PanelTop, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/meow/DashboardShell";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { MeowLogo } from "@/components/meow/Logo";
import { RequireUser } from "@/components/meow/RequireUser";
import { Btn } from "@/components/meow/StatCard";

export const Route = createFileRoute("/badge")({
  head: () => ({
    meta: [
      { title: "Huy hiệu • meow.xyz" },
      { name: "description", content: "Xem và bật các huy hiệu hiển thị trên hồ sơ meow.xyz." },
      { property: "og:title", content: "Huy hiệu • meow.xyz" },
      { property: "og:description", content: "Xem và bật các huy hiệu hiển thị trên hồ sơ meow.xyz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <RequireUser>{(u) => <Badges user={u} />}</RequireUser>,
});

type BadgeItem = { name: string; note: string; icon: string; action?: string };
type BadgeGroup = { id: string; title: string; total: number; items: BadgeItem[] };

const groups: BadgeGroup[] = [
  {
    id: "plans", title: "Gói đăng ký", total: 4, items: [
      { name: "Premium", note: "Mở gói Premium để nhận huy hiệu này.", icon: "🏅", action: "Bảng giá" },
      { name: "Verified", note: "Xác minh hồ sơ hoặc mở huy hiệu riêng.", icon: "✅", action: "Bảng giá" },
      { name: "Unleash", note: "Mở gói Unleash Customize để nhận.", icon: "🧩", action: "Bảng giá" },
      { name: "Image Host", note: "Mở Image Host để nhận huy hiệu.", icon: "🗂️", action: "Bảng giá" },
    ],
  },
  {
    id: "rewards", title: "Nhận thưởng", total: 8, items: [
      { name: "Bug Hunter", note: "Dành cho người phát hiện và báo lỗi.", icon: "🐛", action: "Báo lỗi" },
      { name: "Booster", note: "Dành cho người đồng hành cùng cộng đồng meow.xyz.", icon: "🚀", action: "Discord" },
      { name: "Link Sharer", note: "Chia sẻ tên miền tùy chỉnh của bạn.", icon: "🔗", action: "Domains" },
      { name: "Gift", note: "Tặng hoặc nhận một món quà.", icon: "🎁", action: "Bảng giá" },
      { name: "Guild Tag", note: "Dùng thẻ meow.xyz trong cộng đồng Discord.", icon: "🛡️", action: "Nhận" },
      { name: "Anniversary", note: "Đồng hành cùng meow.xyz trên một năm.", icon: "🎊", action: "Nhận" },
      { name: "Gem", note: "Được đội ngũ meow.xyz lựa chọn.", icon: "💎" },
      { name: "Spotlight", note: "Dành cho những hồ sơ nổi bật nhất.", icon: "🌟" },
    ],
  },
  {
    id: "events", title: "Sự kiện", total: 17, items: [
      { name: "Lover", note: "Valentine 2025.", icon: "❤️" },
      { name: "Candy", note: "Halloween 2025.", icon: "🍬", action: "Mua 2.50€" },
      { name: "Pumpkin", note: "Huy hiệu sự kiện Halloween 2025.", icon: "🎃", action: "Mua 2.50€" },
      { name: "Lantern", note: "Huy hiệu sự kiện Halloween 2025.", icon: "🏮", action: "Mua 2.50€" },
      { name: "Moon", note: "Huy hiệu sự kiện Halloween 2025.", icon: "🌙", action: "Mua 2.50€" },
      { name: "Education", note: "Mùa tuyển sinh 2026.", icon: "🎓", action: "Mua 2.50€" },
      { name: "Witch Hat", note: "Halloween 2026, Premium & Unleash.", icon: "🧙", action: "Mua 2.50€" },
      { name: "Cauldron", note: "Halloween 2026, Premium & Unleash.", icon: "⚗️", action: "Mua 2.50€" },
      { name: "Tombstone", note: "Halloween 2026.", icon: "🪦", action: "Mua 2.50€" },
      { name: "Snowman", note: "Nhận miễn phí đến hết 31/12.", icon: "⛄", action: "Nhận" },
      { name: "Christmas Tree", note: "Nhận miễn phí đến hết 31/12.", icon: "🎄", action: "Nhận" },
      { name: "Gingerbread", note: "Tặng quà cho bạn bè trước 31/12.", icon: "🍪", action: "Bảng giá" },
      { name: "Sleigh", note: "Mở khi mua món đồ trong shop trước 31/12.", icon: "🛷", action: "Bảng giá" },
      { name: "Birthday Cake", note: "Huy hiệu sinh nhật meow.xyz tháng 12.", icon: "🎂" },
      { name: "Balloon", note: "Huy hiệu sinh nhật meow.xyz tháng 12.", icon: "🎈" },
      { name: "Crown", note: "Dành cho thành viên đồng hành đặc biệt.", icon: "👑" },
      { name: "Party Popper", note: "Mở trong sự kiện sinh nhật meow.xyz.", icon: "🎉" },
    ],
  },
  {
    id: "team", title: "Đội ngũ & kỷ niệm", total: 5, items: [
      { name: "OG", note: "Dành cho những người dùng đầu tiên.", icon: "⚡" },
      { name: "Donator", note: "Ủng hộ meow.xyz, huy hiệu đổi theo mức.", icon: "💰", action: "Ủng hộ" },
      { name: "Developer", note: "Người xây dựng website và bot.", icon: "💻" },
      { name: "Staff", note: "Dành cho đội ngũ vận hành meow.xyz.", icon: "🛠️" },
      { name: "Support", note: "Dành cho đội ngũ hỗ trợ meow.xyz.", icon: "🎧" },
    ],
  },
];

function BadgeCard({ item, owned, onAction }: { item: BadgeItem; owned: boolean; onAction: (item: BadgeItem) => void }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-[14px] border border-input/70 bg-card/40 p-3.5">
      <span className="grid size-11 shrink-0 place-items-center rounded-[11px] bg-secondary text-[22px]" aria-hidden="true">{item.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{item.name}</p>
        <p className="mt-0.5 truncate text-[12px] text-muted-foreground" title={item.note}>{item.note}</p>
      </div>
      {owned ? (
        <span className="shrink-0 rounded-lg bg-bar px-2.5 py-1.5 text-[11px] font-medium text-brand-soft">Đã sở hữu</span>
      ) : item.action ? (
        <button onClick={() => onAction(item)} className="h-8 shrink-0 rounded-[9px] border border-input bg-secondary px-3 text-xs font-semibold transition-colors hover:bg-secondary-hover">{item.action}</button>
      ) : null}
    </div>
  );
}

function Badges({ user }: { user: string }) {
  const [owned, setOwned] = useState<string[]>(["Lover"]);
  const [enabled, setEnabled] = useState<string[]>(["Lover"]);
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [selected, setSelected] = useState<BadgeItem | null>(null);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("meow_badges") ?? "null") as unknown;
      const visible = JSON.parse(localStorage.getItem("meow_badges_enabled") ?? "null") as unknown;
      if (Array.isArray(saved) && saved.every((x) => typeof x === "string")) setOwned(saved);
      if (Array.isArray(visible) && visible.every((x) => typeof x === "string")) setEnabled(visible);
    } catch { /* keep the default demo badge */ }
  }, []);

  const ownedSet = useMemo(() => new Set(owned), [owned]);
  const enabledSet = useMemo(() => new Set(enabled), [enabled]);
  const saveOwned = (next: string[]) => {
    setOwned(next);
    try { localStorage.setItem("meow_badges", JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const saveEnabled = (next: string[]) => {
    setEnabled(next);
    try { localStorage.setItem("meow_badges_enabled", JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  const action = (item: BadgeItem) => {
    if (item.action === "Nhận") {
      if (!ownedSet.has(item.name)) saveOwned([...owned, item.name]);
      if (!enabledSet.has(item.name)) saveEnabled([...enabled, item.name]);
      toast.success(`Đã nhận huy hiệu ${item.name}`);
      return;
    }
    setSelected(item);
  };

  return (
    <DashboardShell user={user} crumbs={["Tài khoản", "Huy hiệu"]} subtitle="Xem và bật các huy hiệu hiển thị trên hồ sơ.">
      <div>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Huy hiệu</h2>
          <p className="text-sm text-muted-foreground">Đã có {owned.length}/34</p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${Math.min(100, (owned.length / 34) * 100)}%` }} />
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {groups.map((group) => {
          const isOpen = !collapsed.includes(group.id);
          const count = group.items.filter((item) => ownedSet.has(item.name)).length;
          return (
            <section key={group.id}>
              <button className="flex w-full items-center gap-2 text-left" onClick={() => setCollapsed((current) => isOpen ? [...current, group.id] : current.filter((id) => id !== group.id))} aria-expanded={isOpen}>
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{group.title} <span className="ml-1 opacity-70">{count}/{group.total}</span></span>
                <ChevronDown size={14} className={`ml-auto text-muted-foreground transition-transform ${isOpen ? "" : "-rotate-90"}`} />
              </button>
              {isOpen && <div className="mt-3 grid gap-2.5 lg:grid-cols-2">{group.items.map((item) => <BadgeCard key={item.name} item={item} owned={ownedSet.has(item.name)} onAction={action} />)}</div>}
            </section>
          );
        })}

        <section>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Huy hiệu tùy chỉnh</h3>
            <button onClick={() => setSelected({ name: "Huy hiệu tùy chỉnh", note: "Tạo một huy hiệu riêng cho hồ sơ meow.xyz của bạn.", icon: "✨", action: "Mua lượt huy hiệu tùy chỉnh (5€)" })} className="rounded-[9px] border border-input bg-secondary px-3 py-2 text-xs font-semibold hover:bg-secondary-hover">Mua lượt huy hiệu tùy chỉnh (5€)</button>
          </div>
          <p className="mt-3 rounded-[14px] border border-dashed border-input px-4 py-4 text-center text-sm text-muted-foreground">Chưa có huy hiệu tùy chỉnh.</p>
        </section>
      </div>

      <div className="mt-7 flex items-center gap-3 border-t border-border pt-5">
        <h3 className="shrink-0 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Huy hiệu của bạn ({owned.length})</h3>
        <span className="h-px flex-1 bg-input/60" />
        <button aria-label="Sắp xếp huy hiệu" className="grid size-10 place-items-center rounded-full border border-input bg-secondary hover:bg-secondary-hover" onClick={() => toast.info("Kéo các huy hiệu để thay đổi thứ tự trong bản đầy đủ.")}><SlidersHorizontal size={16} /></button>
      </div>
      <div className="mt-4 space-y-2.5">
        {owned.map((name) => {
          const item = groups.flatMap((g) => g.items).find((badge) => badge.name === name);
          const isEnabled = enabledSet.has(name);
          return (
            <div key={name} className="flex items-center gap-3 rounded-[14px] border border-input/70 bg-card/40 px-4 py-3">
              <GripVertical size={15} className="text-muted-foreground" />
              <span aria-hidden="true">{item?.icon ?? "🏷️"}</span>
              <span className="flex-1 text-sm font-medium">{name}</span>
              <button role="switch" aria-checked={isEnabled} aria-label={`Hiển thị huy hiệu ${name}`} onClick={() => saveEnabled(isEnabled ? enabled.filter((x) => x !== name) : [...enabled, name])} className={`relative h-6 w-11 rounded-full p-0.5 transition-colors ${isEnabled ? "bg-primary" : "bg-secondary"}`}>
                <span className={`block size-5 rounded-full bg-primary-foreground shadow-sm transition-transform ${isEnabled ? "translate-x-5" : "translate-x-0"}`} />
              </button>
            </div>
          );
        })}
        {owned.length === 0 && <p className="rounded-[14px] border border-dashed border-input px-4 py-5 text-center text-sm text-muted-foreground">Bạn chưa bật huy hiệu nào.</p>}
      </div>

      <Btn className="fixed bottom-5 right-5 z-20 shadow-xl" onClick={() => setPreview(true)}><PanelTop size={15} /> Xem trước</Btn>

      <MeowDialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)} title={selected?.name ?? "Huy hiệu"} description={selected?.note}>
        <div className="flex items-center gap-3 rounded-[12px] bg-secondary p-4"><span className="text-3xl">{selected?.icon}</span><p className="text-sm text-muted-foreground">Thao tác <strong className="text-foreground">{selected?.action}</strong> là nội dung trình diễn; bản demo chưa kết nối thanh toán hoặc dịch vụ bên ngoài.</p></div>
        <Btn className="mt-5 w-full" primary onClick={() => setSelected(null)}>Đã hiểu</Btn>
      </MeowDialog>
      <MeowDialog open={preview} onOpenChange={setPreview} title="Xem trước hồ sơ" description="Các huy hiệu đang bật sẽ xuất hiện bên cạnh tên của bạn.">
        <div className="rounded-[14px] border border-input bg-background p-5 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-bar text-brand-soft"><MeowLogo size={30} /></span>
          <p className="mt-3 text-lg font-semibold">{user}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">{enabled.map((name) => <span key={name} className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs"><Heart size={12} className="text-brand-soft" />{name}</span>)}</div>
        </div>
      </MeowDialog>
    </DashboardShell>
  );
}
