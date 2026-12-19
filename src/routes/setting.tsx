import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { AtSign, CalendarDays, Copy, Eye, IdCard, KeyRound, Link2, LogIn, Mail, Pencil, Settings2, ShieldCheck, Star, User, UserRound } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/meow/DashboardShell";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { MeowLogo } from "@/components/meow/Logo";
import { RequireUser } from "@/components/meow/RequireUser";
import { Btn, Card } from "@/components/meow/StatCard";
import { saveProfile, useMeowProfile } from "@/lib/meow-session";

export const Route = createFileRoute("/setting")({
  head: () => ({
    meta: [
      { title: "Cài đặt — meow.xyz" },
      { name: "description", content: "Quản lý hồ sơ tài khoản, tên miền, mật khẩu và các phiên đăng nhập." },
      { property: "og:title", content: "Cài đặt — meow.xyz" },
      { property: "og:description", content: "Quản lý hồ sơ tài khoản, tên miền, mật khẩu và các phiên đăng nhập." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <RequireUser>{(u) => <Settings user={u} />}</RequireUser>,
});

function SectionTitle({ icon, title, note }: { icon: ReactNode; title: string; note?: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-5">
      <h2 className="flex items-center gap-2.5 text-lg font-semibold"><span className="text-brand-soft">{icon}</span>{title}</h2>
      {note && <p className="text-sm text-muted-foreground">{note}</p>}
    </div>
  );
}

function SettingRow({ icon, label, value, action, onClick }: { icon: ReactNode; label: string; value: string; action?: string; onClick?: () => void }) {
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-[14px] border border-input/60 bg-background/35 p-3.5">
      <span className="grid size-11 shrink-0 place-items-center rounded-[11px] bg-bar/70 text-brand-soft">{icon}</span>
      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{label}</p><p className="mt-0.5 truncate text-[13px] text-muted-foreground">{value}</p></div>
      {action && <Btn onClick={onClick}><Pencil size={13} />{action}</Btn>}
    </div>
  );
}

type DialogState = { title: string; description: string; kind: "edit" | "info"; field?: "u" | "t" | "email" };

function Settings({ user }: { user: string }) {
  const [profile, setProfile] = useMeowProfile();
  const [email, setEmail] = useState("Chưa cập nhật");
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [draft, setDraft] = useState("");
  const handle = profile.u || "username";

  useEffect(() => {
    try { setEmail(localStorage.getItem("meow_demo_email") || "Chưa cập nhật"); } catch { /* storage unavailable */ }
  }, []);

  const openEdit = (field: "u" | "t" | "email", title: string, value: string) => {
    setDraft(value === "Chưa cập nhật" ? "" : value);
    setDialog({ title: `Đổi ${title.toLowerCase()}`, description: "Thông tin này chỉ được lưu trong bản demo trên trình duyệt của bạn.", kind: "edit", field });
  };
  const openInfo = (title: string, description: string) => setDialog({ title, description, kind: "info" });
  const save = () => {
    const value = draft.trim();
    if (!value || !dialog?.field) return;
    if (dialog.field === "email") {
      setEmail(value);
      try { localStorage.setItem("meow_demo_email", value); } catch { /* storage unavailable */ }
    } else {
      const next = { ...profile, [dialog.field]: value };
      saveProfile(next);
      setProfile(next);
    }
    toast.success("Đã lưu thay đổi");
    setDialog(null);
  };
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); toast.success("Đã sao chép URL"); } catch { toast.error("Không sao chép được URL"); }
  };

  const domains = ["meow.xyz", "profile.meow.xyz", "bio.meow.xyz", "card.meow.xyz", "hello.meow.xyz", "page.meow.xyz", "m.meow.xyz"];
  const urls = domains.map((domain, index) => index === 1 ? `https://${handle}.${domain}/` : `https://${domain}/${handle}`);

  return (
    <DashboardShell user={user} crumbs={["Tài khoản", "Cài đặt"]} subtitle="Quản lý hồ sơ tài khoản, tên miền chính thức, mật khẩu và các phiên trình duyệt đang hoạt động.">
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(330px,1fr)]">
        <div className="min-w-0 space-y-4">
          <Card>
            <SectionTitle icon={<IdCard size={19} />} title="Thông tin hồ sơ" note="Danh tính và thông tin liên hệ" />
            <div className="mt-5 space-y-2.5">
              <SettingRow icon={<UserRound size={19} />} label="Tên người dùng" value={profile.u || "Chưa đặt"} action="Đổi" onClick={() => openEdit("u", "Tên người dùng", profile.u)} />
              <SettingRow icon={<IdCard size={19} />} label="Tên hiển thị" value={profile.t || user} action="Đổi" onClick={() => openEdit("t", "Tên hiển thị", profile.t || user)} />
              <SettingRow icon={<AtSign size={19} />} label="Alias hồ sơ" value="0 alias đã dùng" action="Quản lý" onClick={() => openInfo("Quản lý alias", "Bạn chưa dùng alias nào. Alias giúp hồ sơ có thêm một đường dẫn dễ nhớ.")} />
              <SettingRow icon={<Mail size={19} />} label="Địa chỉ email" value={email} action="Đổi" onClick={() => openEdit("email", "Địa chỉ email", email)} />
            </div>
          </Card>

          <Card>
            <div className="border-b border-border pb-4">
              <h2 className="flex items-center gap-2.5 text-lg font-semibold"><Link2 size={18} className="text-brand-soft" />Tên miền & URL hồ sơ</h2>
              <p className="mt-1 text-sm text-muted-foreground">Quản lý các URL công khai trỏ đến hồ sơ của bạn.</p>
            </div>
            <div className="mt-5">
              <h3 className="text-sm font-semibold">URL hồ sơ chính thức</h3>
              <p className="mt-1 text-[13px] text-muted-foreground">Dùng bất kỳ liên kết nào dưới đây để chia sẻ hồ sơ.</p>
              <div className="mt-4 space-y-2.5">
                {urls.map((url) => <div key={url} className="flex items-center gap-3 rounded-[12px] border border-input/60 bg-background/35 p-2.5 pl-4"><p className="min-w-0 flex-1 truncate text-[13px] font-medium">{url}</p><Btn onClick={() => copy(url)}><Copy size={13} />Sao chép</Btn></div>)}
              </div>
            </div>
          </Card>
        </div>

        <div className="min-w-0 space-y-4">
          <Card>
            <SectionTitle icon={<User size={19} />} title="Thông tin tài khoản" />
            <div className="mt-5 space-y-2.5">
              <SettingRow icon={<Star size={19} />} label="Premium" value="Không hoạt động" />
              <SettingRow icon={<CalendarDays size={19} />} label="Tham gia từ" value="Bản demo meow.xyz" />
              <Link to="/u/$username" params={{ username: handle }} className="flex h-9 w-full items-center justify-center gap-2 rounded-[10px] border border-input bg-secondary text-[13px] font-medium hover:bg-secondary-hover"><Eye size={15} />Xem hồ sơ công khai</Link>
            </div>
          </Card>
          <Card>
            <SectionTitle icon={<Settings2 size={19} />} title="Thao tác nhanh" />
            <div className="mt-5 space-y-3">
              <button className="flex w-full items-center gap-3 text-left" onClick={() => openInfo("Đổi mật khẩu", "Đăng nhập meow.xyz hiện là bản demo, nên không có mật khẩu tài khoản thật để thay đổi.")}>
                <span className="grid size-11 shrink-0 place-items-center rounded-[11px] bg-bar/70 text-brand-soft"><KeyRound size={19} /></span>
                <span><span className="block text-sm font-semibold">Đổi mật khẩu</span><span className="mt-0.5 block text-[13px] text-muted-foreground">Cập nhật mật khẩu tài khoản</span></span>
              </button>
              <button className="flex w-full items-center gap-3 text-left" onClick={() => openInfo("Quản lý phiên", "Có 1 phiên demo đang hoạt động trên trình duyệt này.")}>
                <span className="grid size-11 shrink-0 place-items-center rounded-[11px] bg-bar/70 text-brand-soft"><LogIn size={19} /></span>
                <span><span className="block text-sm font-semibold">Quản lý phiên</span><span className="mt-0.5 block text-[13px] text-muted-foreground">1 phiên đang hoạt động</span></span>
              </button>
            </div>
          </Card>
        </div>
      </div>

      <MeowDialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)} title={dialog?.title ?? "Cài đặt"} description={dialog?.description}>
        {dialog?.kind === "edit" ? (
          <form onSubmit={(event) => { event.preventDefault(); save(); }}>
            <label className="text-sm font-medium" htmlFor="setting-value">Nội dung mới</label>
            <input id="setting-value" autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} type={dialog.field === "email" ? "email" : "text"} required maxLength={80} className="mt-2 h-11 w-full rounded-[10px] border border-input bg-background px-3.5 text-sm outline-none transition-colors focus:border-primary" />
            <div className="mt-5 flex justify-end gap-2"><Btn type="button" onClick={() => setDialog(null)}>Hủy</Btn><Btn primary type="submit">Lưu thay đổi</Btn></div>
          </form>
        ) : (
          <div>
            <div className="flex items-center gap-3 rounded-[12px] bg-secondary p-4"><span className="grid size-11 place-items-center rounded-full bg-bar text-brand-soft">{dialog?.title === "Hồ sơ công khai" ? <MeowLogo size={25} /> : <ShieldCheck size={20} />}</span><p className="text-sm text-muted-foreground">Thông tin được hiển thị trong chế độ demo, không thay đổi tài khoản bên ngoài.</p></div>
            <Btn primary className="mt-5 w-full" onClick={() => setDialog(null)}>Đóng</Btn>
          </div>
        )}
      </MeowDialog>
    </DashboardShell>
  );
}
