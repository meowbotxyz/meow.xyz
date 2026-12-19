import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ExternalLink, Globe2, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, customizeTabs } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";
import { Btn, Card } from "@/components/meow/StatCard";
import { bioBackground } from "@/lib/meow-public";
import { defaultCustomize, readCustomize, saveCustomize, type CustomizeState } from "@/lib/meow-customize";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/metadata")({ component: () => <RequireUser>{(user) => <Metadata user={user} />}</RequireUser> });

const field = "mt-2 h-10 w-full rounded-[10px] border border-input bg-secondary px-3 text-sm outline-none focus:border-primary";

function Metadata({ user }: { user: string }) {
  const [state, setState] = useState<CustomizeState>(defaultCustomize);
  useEffect(() => setState(readCustomize()), []);

  const update = (patch: Partial<CustomizeState>) => setState((current) => ({ ...current, ...patch }));
  const save = () => {
    const saved = saveCustomize(state);
    toast[saved ? "success" : "error"](saved ? "Đã lưu metadata" : "Không lưu được metadata");
  };

  const title = state.siteTitle.trim() || state.displayName.trim() || user;
  const previewTitle = /\|\s*zyo\.lol$/i.test(title) ? title : `${title} | meow.xyz`;
  const description = state.bio.trim() || "Giữ những điều nhỏ bé làm mình hạnh phúc.";
  const image = state.embedImage.trim() || state.wallpaper || bioBackground;
  const compact = state.embed === "Compact";
  const imageTreatment = state.embedSize === "Nền mờ"
    ? "scale(1.04)"
    : state.embedSize === "Phóng to" ? "scale(1.15)" : "scale(1)";

  return <DashboardShell user={user} crumbs={["Tùy chỉnh", "Metadata"]} title="Liên kết Bio" subtitle="Chọn cách hồ sơ hiện trên tab trình duyệt và khi chia sẻ link." tabs={customizeTabs}>
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <div className="space-y-4">
        <Card>
          <h2 className="font-semibold">Tab trình duyệt</h2>
          <p className="mt-1 text-sm text-muted-foreground">Hồ sơ hiện thế nào trên tab trình duyệt.</p>
          <label className="mt-5 block text-sm">Tiêu đề website<input className={field} value={state.siteTitle} onChange={(event) => update({ siteTitle: event.target.value })} placeholder={`${state.displayName || user} | meow.xyz`} /></label>
          <label className="mt-4 block text-sm">Favicon URL<input className={field} value={state.favicon} onChange={(event) => update({ favicon: event.target.value })} placeholder="https://.../favicon.png" /></label>
          <label className="mt-4 block text-sm">Hiệu ứng tiêu đề tab<select className={field} value={state.tabEffect} onChange={(event) => update({ tabEffect: event.target.value })}><option>Gõ chữ</option><option>Cuộn tiêu đề</option><option>Không hiệu ứng</option></select></label>
          <p className="mt-2 text-xs text-muted-foreground">Tiêu đề được gõ, xoá rồi lặp lại trên tab trình duyệt.</p>
        </Card>

        <Card>
          <h2 className="font-semibold">Embed khi chia sẻ</h2>
          <p className="mt-1 text-sm text-muted-foreground">Đây là thẻ hiện khi bạn gửi liên kết lên Discord hoặc ứng dụng khác.</p>
          <p className="mt-5 text-sm font-medium">Bố cục ảnh</p>
          <div className="mt-2 grid grid-cols-2 gap-2">{["Banner", "Compact"].map((value) => <Btn key={value} onClick={() => update({ embed: value })} className={(state.embed === value || value === "Banner" && state.embed !== "Compact") ? "border-primary bg-primary/10 text-primary" : ""}>{value}</Btn>)}</div>
          <p className="mt-5 text-sm font-medium">Cách hiển thị ảnh</p>
          <div className="mt-2 grid grid-cols-3 gap-2">{["Ảnh gốc", "Nền mờ", "Phóng to"].map((value) => <Btn key={value} onClick={() => update({ embedSize: value })} className={state.embedSize === value ? "border-primary bg-primary/10 text-primary" : ""}>{value}</Btn>)}</div>
          <label className="mt-4 block text-sm">Mô tả website<textarea className={`${field} h-24 py-2`} maxLength={255} value={state.bio} onChange={(event) => update({ bio: event.target.value })} placeholder="Mô tả khi chia sẻ liên kết" /></label>
          <p className="mt-1 text-right text-xs text-muted-foreground">{state.bio.length} / 255</p>
          <label className="mt-4 block text-sm">Ảnh embed URL<input className={field} value={state.embedImage} onChange={(event) => update({ embedImage: event.target.value })} placeholder="Để trống để dùng ảnh nền hồ sơ" /></label>
        </Card>
        <div className="flex justify-end"><Btn primary onClick={save}>Lưu thay đổi</Btn></div>
      </div>

      <Card>
        <div className="flex items-center gap-2"><Globe2 size={17} className="text-muted-foreground" /><h2 className="font-semibold">Xem trước</h2></div>
        <p className="mt-1 text-sm text-muted-foreground">Bản xem trước cập nhật ngay theo nội dung bạn nhập.</p>
        <div className="mx-auto mt-5 max-w-[560px] overflow-hidden rounded-xl border border-input bg-[#111113] shadow-xl">
          {!compact && <div className="relative aspect-[2.1/1] max-h-56 overflow-hidden bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950">
            <img src={image} alt="Ảnh xem trước khi chia sẻ" className="h-full w-full object-cover" style={{ transform: imageTreatment, filter: state.embedSize === "Nền mờ" ? "blur(1px) brightness(.78)" : undefined }} onError={(event) => { event.currentTarget.style.opacity = "0"; }} />
            <span className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
          </div>}
          <div className={cn("flex min-h-[124px] items-center gap-4 p-4", compact && "min-h-[124px]")}>
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><span className="grid size-5 place-items-center overflow-hidden rounded bg-secondary">{state.favicon ? <img src={state.favicon} alt="" className="h-full w-full object-cover" /> : <ImageIcon size={12} />}</span><span>meow.xyz</span></div>
              <p className="truncate font-semibold text-foreground">{previewTitle}</p>
              <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{description}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] text-muted-foreground"><ExternalLink size={11} /> meow.xyz/{state.displayName || user}</span>
            </div>
            {compact && <div className="size-[92px] shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950"><img src={image} alt="Ảnh xem trước khi chia sẻ" className="h-full w-full object-cover" style={{ transform: imageTreatment, filter: state.embedSize === "Nền mờ" ? "blur(1px) brightness(.78)" : undefined }} onError={(event) => { event.currentTarget.style.opacity = "0"; }} /></div>}
          </div>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Bố cục: {compact ? "Compact" : "Banner"} · Ảnh: {state.embedSize}</p>
      </Card>
    </div>
  </DashboardShell>;
}
