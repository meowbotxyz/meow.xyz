import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Monitor, Pencil, Plus, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/meow/DashboardShell";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { MeowLogo } from "@/components/meow/Logo";
import { RequireUser } from "@/components/meow/RequireUser";
import { Btn, Card } from "@/components/meow/StatCard";
import { canCreateProfile, readDemoProfileLimit, readDemoProfiles, saveDemoProfileLimit, saveDemoProfiles, type DemoProfile } from "@/lib/meow-profiles";

export const Route = createFileRoute("/profiles")({
  head: () => ({
    meta: [
      { title: "Hồ sơ • meow.xyz" },
      { name: "description", content: "Tạo thêm hồ sơ, chọn hồ sơ cho điện thoại và máy tính." },
      { property: "og:title", content: "Hồ sơ • meow.xyz" },
      { property: "og:description", content: "Tạo thêm hồ sơ, chọn hồ sơ cho điện thoại và máy tính." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <RequireUser>{(u) => <Profiles user={u} />}</RequireUser>,
});

type ProfileRow = DemoProfile;
type ProfileDialog = { mode: "create" | "edit" | "slot"; id?: number } | null;

function Profiles({ user }: { user: string }) {
  const [profiles, setProfiles] = useState<ProfileRow[]>(readDemoProfiles);
  const [limit, setLimit] = useState(readDemoProfileLimit);
  const [dialog, setDialog] = useState<ProfileDialog>(null);
  const [draft, setDraft] = useState("");

  const openCreate = () => {
    if (!canCreateProfile(profiles.length, limit)) { toast.error("Bạn đã dùng hết chỗ hồ sơ"); return; }
    setDraft(""); setDialog({ mode: "create" });
  };
  const openEdit = (profile: ProfileRow) => { setDraft(profile.name); setDialog({ mode: "edit", id: profile.id }); };
  const submit = () => {
    const name = draft.trim();
    if (!name || !dialog || dialog.mode === "slot") return;
    if (dialog.mode === "create") {
      if (!canCreateProfile(profiles.length, limit)) { toast.error("Bạn đã dùng hết chỗ hồ sơ"); return; }
      const next = [...profiles, { id: Date.now(), name }];
      setProfiles(next); saveDemoProfiles(next);
      toast.success("Đã tạo hồ sơ demo");
    } else {
      const next = profiles.map((profile) => profile.id === dialog.id ? { ...profile, name } : profile);
      setProfiles(next); saveDemoProfiles(next);
      toast.success("Đã đổi tên hồ sơ");
    }
    setDialog(null);
  };

  return (
    <DashboardShell user={user} crumbs={["Tài khoản", "Hồ sơ"]} subtitle="Tạo thêm hồ sơ, chọn hồ sơ cho điện thoại và máy tính, và đổi hồ sơ đang sửa.">
      <Card className="p-0 overflow-hidden">
        <div className="flex flex-wrap items-start justify-between gap-4 p-[22px] pb-5">
          <div><h2 className="text-xl font-semibold">Hồ sơ tài khoản</h2><p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">Mọi hồ sơ dùng chung link của bạn. Chọn một hồ sơ cho điện thoại, một hồ sơ cho máy tính và đổi hồ sơ bạn đang sửa.</p></div>
          <Btn onClick={openCreate}><Plus size={15} />Tạo hồ sơ</Btn>
        </div>
        <div className="px-[22px] pb-[22px]">
          <p className="text-sm"><strong>Đã dùng {profiles.length} / {limit} hồ sơ</strong> <span className="ml-2 text-muted-foreground">Tài khoản demo có {limit} hồ sơ. Bạn có thể thêm chỗ trống để thử bố cục.</span></p>
          <div className="mt-4 overflow-x-auto rounded-[12px] border border-input/60">
            <table className="w-full min-w-[790px] border-collapse text-left text-sm">
              <thead><tr className="border-b border-input/60 text-xs text-muted-foreground"><th className="px-4 py-3 font-medium">Hồ sơ</th><th className="px-4 py-3 font-medium">Trạng thái</th><th className="px-4 py-3 font-medium">Liên kết</th><th className="px-4 py-3 font-medium">Widget</th><th className="px-4 py-3 font-medium">Mạng xã hội</th><th className="px-4 py-3 font-medium">Thao tác</th></tr></thead>
              <tbody>
                {profiles.map((profile) => (
                  <tr key={profile.id} className="border-b border-input/60 last:border-0">
                    <td className="px-4 py-4"><div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-full bg-bar text-brand-soft"><MeowLogo size={18} /></span><span className="font-semibold">{profile.name}</span>{profile.primary && <span className="rounded-md border border-input px-2 py-0.5 text-xs text-muted-foreground">Chính</span>}</div></td>
                    <td className="px-4 py-4"><div className="flex flex-wrap gap-1.5">{profile.primary && <span className="inline-flex items-center gap-1 rounded-full bg-bar px-2.5 py-1 text-xs text-brand-soft"><Check size={12} />Đang sửa</span>}<span className="inline-flex items-center gap-1 rounded-full border border-input px-2.5 py-1 text-xs text-muted-foreground"><Smartphone size={11} />Điện thoại</span><span className="inline-flex items-center gap-1 rounded-full border border-input px-2.5 py-1 text-xs text-muted-foreground"><Monitor size={11} />Máy tính</span></div></td>
                    <td className="px-4 py-4">0</td><td className="px-4 py-4">0</td><td className="px-4 py-4">{profile.primary ? 3 : 0}</td>
                    <td className="px-4 py-4"><button aria-label={`Sửa ${profile.name}`} onClick={() => openEdit(profile)} className="grid size-9 place-items-center rounded-[9px] border border-input bg-secondary hover:bg-secondary-hover"><Pencil size={14} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {profiles.length < limit && <div className="mt-3 flex items-center gap-4 rounded-[12px] border border-dashed border-input px-4 py-3"><span className="grid size-9 place-items-center rounded-[10px] border border-dashed border-input text-muted-foreground"><Plus size={15} /></span><span className="flex-1 text-sm text-muted-foreground">Slot trống</span><Btn onClick={openCreate}><Plus size={14} />Tạo hồ sơ</Btn></div>}
          <div className="mt-3 flex items-center gap-4 rounded-[12px] border border-input/60 px-4 py-3"><span className="flex-1 text-sm text-muted-foreground">Cần thêm?</span><Btn onClick={() => setDialog({ mode: "slot" })}>Mua slot · 2€/slot</Btn></div>
        </div>
      </Card>

      <MeowDialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)} title={dialog?.mode === "edit" ? "Đổi tên hồ sơ" : dialog?.mode === "slot" ? "Thêm chỗ hồ sơ" : "Tạo hồ sơ mới"} description={dialog?.mode === "slot" ? "Mỗi slot bổ sung trong ảnh mẫu có giá 2€. Bản demo chỉ thêm chỗ hiển thị, không thu tiền." : "Tên hồ sơ giúp bạn phân biệt các phiên bản trên tài khoản demo."}>
        {dialog?.mode === "slot" ? <div className="flex justify-end gap-2"><Btn onClick={() => setDialog(null)}>Hủy</Btn><Btn primary onClick={() => { const next = limit + 1; setLimit(next); saveDemoProfileLimit(next); setDialog(null); toast.success("Đã thêm một slot demo"); }}>Thêm slot demo</Btn></div> : (
          <form onSubmit={(event) => { event.preventDefault(); submit(); }}>
            <label htmlFor="profile-name" className="text-sm font-medium">Tên hồ sơ</label>
            <input id="profile-name" autoFocus required maxLength={40} value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ví dụ: Hồ sơ công việc" className="mt-2 h-11 w-full rounded-[10px] border border-input bg-background px-3.5 text-sm outline-none placeholder:text-muted-foreground focus:border-primary" />
            <div className="mt-5 flex justify-end gap-2"><Btn type="button" onClick={() => setDialog(null)}>Hủy</Btn><Btn primary type="submit">{dialog?.mode === "edit" ? "Lưu tên" : "Tạo hồ sơ"}</Btn></div>
          </form>
        )}
      </MeowDialog>
    </DashboardShell>
  );
}
