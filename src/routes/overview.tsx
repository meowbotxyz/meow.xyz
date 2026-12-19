import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { toast } from "sonner";
import {
  AtSign, Check, ChevronRight, Copy, ExternalLink, Eye, Heart, Layers, Lock, LayoutGrid, Share2, User, X,
} from "lucide-react";
import { DashboardShell } from "@/components/meow/DashboardShell";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { RequireUser } from "@/components/meow/RequireUser";
import { Btn, Card, StatCard } from "@/components/meow/StatCard";
import { MeowLogo } from "@/components/meow/Logo";
import { useMeowProfile } from "@/lib/meow-session";
import { publicProfilePath } from "@/lib/meow-public";
import { readCustomize, saveCustomize } from "@/lib/meow-customize";

export const Route = createFileRoute("/overview")({
  head: () => ({
    meta: [
      { title: "Tổng quan • meow.xyz" },
      { name: "description", content: "Tổng quan hồ sơ meow.xyz, lượt xem, lượt thích và kết nối." },
      { property: "og:title", content: "Tổng quan • meow.xyz" },
      { property: "og:description", content: "Tổng quan hồ sơ meow.xyz, lượt xem, lượt thích và kết nối." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <RequireUser>{(u) => <Overview user={u} />}</RequireUser>,
});

const palettes = [
  { name: "Midnight", note: "Hồ sơ đen gọn với điều khiển trắng mềm.", accent: "#d5d5df", second: "#85858f", background: "#0a0a0a" },
  { name: "Glacier", note: "Chi tiết xanh lạnh với nền thẻ tối.", accent: "#75d4ff", second: "#b5eaff", background: "#09121a" },
  { name: "Ember", note: "Điểm nhấn đỏ ấm cho audio và icon.", accent: "#ff7178", second: "#ffb0a8", background: "#150b0c" },
  { name: "Mint", note: "Điểm nhấn xanh dịu với chữ trung tính.", accent: "#62d9a8", second: "#a4f1cc", background: "#08140f" },
  { name: "Violet", note: "Điểm nhấn tím nhẹ với chữ rõ.", accent: "#ad8aff", second: "#d7c2ff", background: "#100a18" },
  { name: "Sunset", note: "Điểm nhấn đào trên nền tối trung tính.", accent: "#ff9c63", second: "#ffd0a5", background: "#17100d" },
  { name: "Steel", note: "Hồ sơ xám lạnh với điều khiển xanh sáng.", accent: "#64aaff", second: "#a6d0ff", background: "#0a1018" },
  { name: "Candy", note: "Điểm nhấn hồng trên nền midnight sạch.", accent: "#ff70b6", second: "#ffb1d7", background: "#160a12" },
];

const qrThemes = [
  { name: "Default", bg: "#ececee", fg: "#0b0b0c", code: "#000000", accent: "#2f6df6" },
  { name: "Dark", bg: "#111113", fg: "#f5f5f5", code: "#f5f5f5", accent: "#ededed" },
  { name: "Blue", bg: "#eef4ff", fg: "#10254b", code: "#10254b", accent: "#3475f6" },
  { name: "Violet", bg: "#f3efff", fg: "#281b4a", code: "#281b4a", accent: "#8b65ee" },
  { name: "Mint", bg: "#eaf8f0", fg: "#123c2c", code: "#123c2c", accent: "#37a879" },
  { name: "Sunset", bg: "#fff0e7", fg: "#48291c", code: "#48291c", accent: "#f28a53" },
  { name: "Paper", bg: "#f6f1e7", fg: "#171613", code: "#171613", accent: "#b39a65" },
];
const qrStyles = ["Rounded", "Soft", "Square", "Dots", "Fluid", "Lines"] as const;
const qrLayouts = ["Gọn", "Cao", "Story"] as const;
type QrStyle = typeof qrStyles[number];

function drawStyledQr(source: HTMLCanvasElement, target: HTMLCanvasElement, fg: string, code: string, bg: string, accent: string, style: QrStyle, withLogo: boolean, withBackground: boolean) {
  const input = source.getContext("2d");
  const output = target.getContext("2d");
  if (!input || !output) return;
  const width = source.width;
  const pixels = input.getImageData(0, 0, width, width).data;
  const darkAt = (x: number, y: number) => {
    const i = (Math.floor(y) * width + Math.floor(x)) * 4;
    return pixels[i + 3]! > 127 && pixels[i]! + pixels[i + 1]! + pixels[i + 2]! < 380;
  };
  let modules = 21;
  let best = -1;
  for (let n = 21; n <= 177; n += 4) {
    let score = 0;
    for (let row = 0; row < 7; row++) for (let col = 0; col < 7; col++) {
      const expected = row === 0 || row === 6 || col === 0 || col === 6 || (row >= 2 && row <= 4 && col >= 2 && col <= 4);
      if (darkAt((col + 0.5) * width / n, (row + 0.5) * width / n) === expected) score++;
    }
    if (score > best) { best = score; modules = n; }
    if (score === 49) break;
  }
  const size = target.width;
  const cell = size / modules;
  output.clearRect(0, 0, size, size);
  if (withBackground) { output.fillStyle = bg; output.fillRect(0, 0, size, size); }
  output.fillStyle = code;
  for (let row = 0; row < modules; row++) for (let col = 0; col < modules; col++) {
    if (!darkAt((col + 0.5) * width / modules, (row + 0.5) * width / modules)) continue;
    const x = col * cell, y = row * cell;
    const finder = (row < 8 && col < 8) || (row < 8 && col >= modules - 8) || (row >= modules - 8 && col < 8);
    if (finder || style === "Square") { output.fillRect(x, y, Math.ceil(cell), Math.ceil(cell)); continue; }
    const gap = cell * (style === "Soft" ? 0.06 : style === "Fluid" ? 0.02 : 0.12);
    const inset = gap / 2;
    const w = cell - gap;
    if (style === "Dots") {
      output.beginPath(); output.arc(x + cell / 2, y + cell / 2, w * 0.48, 0, Math.PI * 2); output.fill();
    } else if (style === "Lines") {
      output.fillRect(x + inset, y + cell * 0.34, w, cell * 0.32);
    } else {
      const radius = style === "Rounded" ? w * 0.24 : style === "Fluid" ? w * 0.46 : w * 0.34;
      output.beginPath(); output.roundRect(x + inset, y + inset, w, w, radius); output.fill();
    }
  }
  if (withLogo) {
    const logoSize = size * 0.22;
    output.fillStyle = bg;
    output.beginPath(); output.roundRect((size - logoSize) / 2, (size - logoSize) / 2, logoSize, logoSize, logoSize * 0.2); output.fill();
    output.fillStyle = accent;
    output.font = `800 ${logoSize * 0.72}px system-ui, sans-serif`;
    output.textAlign = "center"; output.textBaseline = "middle";
    output.fillText("z", size / 2, size / 2 + logoSize * 0.02);
  }
}

function Overview({ user }: { user: string }) {
  const [profile] = useMeowProfile();
  const [customize, setCustomize] = useState(readCustomize);
  const [strip, setStrip] = useState(true);
  const [palette, setPalette] = useState(() => {
    try { return Number(localStorage.getItem("meow_quick_palette") ?? -1); } catch { return -1; }
  });
  const [paletteConfirm, setPaletteConfirm] = useState<number | null>(null);
  const [views, setViews] = useState(0);
  const [likes, setLikes] = useState(0);
  const [socials, setSocials] = useState(0);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrTheme, setQrTheme] = useState(0);
  const [qrStyle, setQrStyle] = useState<QrStyle>("Fluid");
  const [qrLayout, setQrLayout] = useState<(typeof qrLayouts)[number]>("Gọn");
  const [qrLogo, setQrLogo] = useState(true);
  const [qrBackground, setQrBackground] = useState(false);
  const [qrBgColor, setQrBgColor] = useState(qrThemes[0]!.bg);
  const [qrFgColor, setQrFgColor] = useState(qrThemes[0]!.fg);
  const [qrCodeColor, setQrCodeColor] = useState(qrThemes[0]!.code);
  const [qrAccentColor, setQrAccentColor] = useState(qrThemes[0]!.accent);
  const sourceQrRef = useRef<HTMLCanvasElement>(null);
  const styledQrRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();
  const name = profile.t || profile.u || user;
  const handle = profile.u || "username";
  const link = typeof window === "undefined" ? publicProfilePath(handle) : `${window.location.origin}${publicProfilePath(handle)}`;
  const days = Array.from({ length: 30 }, (_, i) => i === 21 || i === 25 ? 1 : 0);

  useEffect(() => {
    try {
      setViews(Number(localStorage.getItem(`meow_views_${handle}`) || "0"));
      setLikes(Number(localStorage.getItem(`meow_like_${handle}`) === "1"));
      const saved = readCustomize();
      setCustomize(saved);
      setSocials(saved.links.length);
    } catch { /* dashboard still renders when browser storage is disabled */ }
  }, [handle]);

  useEffect(() => {
    if (!qrOpen) return;
    const frame = requestAnimationFrame(() => {
      if (sourceQrRef.current && styledQrRef.current) {
        drawStyledQr(sourceQrRef.current, styledQrRef.current, qrFgColor, qrCodeColor, qrBgColor, qrAccentColor, qrStyle, qrLogo, qrBackground);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [qrOpen, link, qrFgColor, qrCodeColor, qrBgColor, qrAccentColor, qrStyle, qrLogo, qrBackground]);

  const applyPalette = (index: number) => {
    const selected = palettes[index]!;
    const current = readCustomize();
    if (!saveCustomize({ ...current, colors: { ...current.colors, audio: selected.accent, name: "#ededed", description: "#c4c4ca", background: selected.background } })) { toast.error("Không lưu được bảng màu"); return; }
    setPalette(index);
    try { localStorage.setItem("meow_quick_palette", String(index)); } catch { /* profile colors still update for this session */ }
    toast.success(`${selected.name} đã được áp dụng cho hồ sơ`);
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast.success("Đã sao chép link"); } catch { toast.error("Không sao chép được"); }
  };
  const download = () => {
    const qr = styledQrRef.current;
    if (!qr) return;
    const output = document.createElement("canvas");
    const ctx = output.getContext("2d");
    if (!ctx) return;
    output.width = qrLayout === "Gọn" ? 900 : 640;
    output.height = qrLayout === "Gọn" ? 520 : qrLayout === "Cao" ? 900 : 1100;
    ctx.fillStyle = qrBgColor; ctx.fillRect(0, 0, output.width, output.height);
    ctx.fillStyle = qrFgColor;
    if (qrLayout === "Gọn") {
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.font = "700 26px system-ui, sans-serif"; ctx.fillText("meow.xyz", 62, 76);
      ctx.font = "600 19px system-ui, sans-serif"; ctx.fillText("TÊN NGƯỜI DÙNG", 62, 158);
      ctx.font = "800 38px system-ui, sans-serif"; ctx.fillText(`@${handle}`, 62, 193);
      ctx.font = "600 19px system-ui, sans-serif"; ctx.fillText("ID NGƯỜI DÙNG", 62, 278);
      ctx.font = "700 28px system-ui, sans-serif"; ctx.fillText("#000000", 62, 313);
      ctx.drawImage(qr, 560, 100, 270, 270);
    } else {
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.font = "700 30px system-ui, sans-serif"; ctx.fillText("meow.xyz", output.width / 2, 65);
      ctx.font = "800 34px system-ui, sans-serif"; ctx.fillText(name, output.width / 2, 126);
      ctx.font = "600 22px system-ui, sans-serif"; ctx.fillText(`@${handle}`, output.width / 2, 178);
      const qrSize = qrLayout === "Cao" ? 390 : 430;
      ctx.drawImage(qr, (output.width - qrSize) / 2, qrLayout === "Cao" ? 260 : 330, qrSize, qrSize);
      ctx.font = "600 18px system-ui, sans-serif"; ctx.fillText("Quét để xem hồ sơ", output.width / 2, output.height - 66);
    }
    const a = document.createElement("a");
    a.href = output.toDataURL("image/png"); a.download = `zyo-${handle}.png`; a.click();
  };

  const checklist = [
    { label: "Tải ảnh đại diện", done: !!readCustomize().avatar },
    { label: "Thêm nền", done: !!readCustomize().wallpaper },
    { label: "Thêm mô tả", done: !!profile.b },
    { label: "Thêm mạng xã hội", done: socials > 0 },
    { label: "Liên kết Discord", done: false },
    { label: "Liên kết Google", done: false },
    { label: "Đạt 10 lượt xem hồ sơ", done: views >= 10 },
  ];
  const completionCount = checklist.filter((item) => item.done).length;

  return (
    <DashboardShell user={user} crumbs={["Tổng quan"]} subtitle="Tổng quan, danh tính hồ sơ, tiến độ hoàn thiện và kết nối.">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-bar text-2xl font-semibold text-brand-soft">{customize.avatar ? <img src={customize.avatar} alt="Ảnh đại diện" className="h-full w-full object-cover" /> : (name[0] ?? "M").toUpperCase()}</span>
          <div className="min-w-0">
            <h2 className="truncate text-[26px] font-semibold leading-none">{name}</h2>
            <p className="mt-1.5 truncate text-sm text-muted-foreground">meow.xyz/{handle}</p>
          </div>
        </div>
        <Link to="/u/$username" params={{ username: handle }} className="public-cta" aria-label="Mở trang của tôi"><ExternalLink size={15} /> <span className="hidden sm:inline">Mở trang của tôi</span></Link>
      </div>

      {strip && (
        <div className="mt-5 flex items-center gap-4 rounded-[14px] border border-primary/30 bg-bar/40 px-5 py-3.5">
          <Layers size={26} className="shrink-0 text-brand-soft" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">Cần chỗ chạy bot Discord hay API?</p>
            <p className="text-[13px] text-muted-foreground">Zyhost chạy bot, website và API của bạn 24/7, có Anti-DDoS sẵn. Giá từ 9.000đ mỗi tháng.</p>
          </div>
          <a href="https://zyhost.dev/?utm_source=zyo&utm_medium=overview" target="_blank" rel="noreferrer" className="shrink-0 text-sm font-semibold text-brand-soft">Xem gói <ChevronRight size={14} className="inline" /></a>
          <button aria-label="Ẩn thông báo" onClick={() => setStrip(false)} className="rounded-md p-1 text-muted-foreground hover:text-foreground"><X size={16} /></button>
        </div>
      )}

      <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid gap-3 2xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
            <div className="rounded-[14px] bg-[#ededed] p-5 text-[#0a0a0a]">
              <div className="flex items-center gap-2 text-sm font-semibold"><MeowLogo size={18} /> meow.xyz</div>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#555]">Tên người dùng</p>
                  <p className="truncate text-xl font-bold">@{handle}</p>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-[#555]">ID người dùng</p>
                  <p className="truncate text-xl font-bold">#000000</p>
                </div>
                <div id="meow-qr" className="shrink-0 rounded-xl bg-white p-2"><QRCodeCanvas value={link} size={96} /></div>
              </div>
              <div className="mt-5 flex items-center gap-4">
                <button onClick={copy} className="inline-flex h-9 items-center gap-2 rounded-[10px] bg-[#0a0a0a] px-3.5 text-[13px] font-medium text-white"><Copy size={14} /> Sao chép link</button>
                <button onClick={() => setQrOpen(true)} className="text-[13px] font-medium transition-colors hover:text-primary">Tải ảnh</button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={<Eye size={16} />} label="Lượt xem hồ sơ" value={String(views)} chip="+0 tuần này" />
              <StatCard icon={<Heart size={16} />} label="Tổng lượt thích" value={String(likes)} chip="+0 tuần này" />
              <StatCard icon={<AtSign size={16} />} label="Alias" value="0/0" chip="Còn 0" />
              <StatCard icon={<Share2 size={16} />} label="Liên kết xã hội" value={String(socials)} />
            </div>
          </div>

          <Card>
            <div className="flex items-start justify-between">
              <div><h3 className="font-semibold">Lượt xem hồ sơ</h3><p className="text-sm text-muted-foreground">30 ngày qua</p></div>
              <Link to="/analytics" className="flex items-center gap-1 text-sm text-brand-soft">Xem thêm <ChevronRight size={14} /></Link>
            </div>
            <div className="mt-6 flex h-40 items-end gap-1" aria-label="Biểu đồ lượt xem 30 ngày">
              {days.map((v, i) => (
                <div key={i} className="flex-1 rounded-t-[3px] bg-bar transition-colors duration-150 hover:bg-primary" style={{ height: `${Math.max(3, v)}%` }} />
              ))}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Bộ màu nhanh</h3><span className="text-xs text-muted-foreground">Áp dụng cho bố cục hiện tại</span></div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {palettes.map((item, i) => (
                <button key={item.name} aria-label={`Áp dụng ${item.name}`} onClick={() => setPaletteConfirm(i)}
                  className={`flex min-w-0 items-center gap-3 rounded-[12px] border p-2 text-left transition-colors ${palette === i ? "border-primary/70 bg-primary/5" : "border-input hover:bg-secondary"}`}>
                  <span className="flex h-9 w-[54px] shrink-0 overflow-hidden rounded-lg border border-white/10"><i className="flex-[1.8]" style={{ backgroundColor: item.background }} /><i className="flex-[0.55]" style={{ backgroundColor: item.second }} /><i className="flex-[0.7]" style={{ backgroundColor: item.accent }} /></span>
                  <span className="min-w-0"><b className="block truncate text-sm">{item.name}</b><small className="block truncate text-xs text-muted-foreground">{item.note}</small></span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Card>
            <h3 className="font-semibold">Quản lý tài khoản</h3>
            <div className="mt-4 flex flex-col gap-4">
              {[
                { icon: <User size={16} />, k: "Tên người dùng", v: profile.u || "Chưa đặt", a: "Đổi tên người dùng", to: "/setting" as const },
                { icon: <AtSign size={16} />, k: "Alias", v: "0 alias đã dùng", a: "Quản lý alias", to: "/setting" as const },
                { icon: <LayoutGrid size={16} />, k: "Bố cục", v: readCustomize().layout, a: "Đổi bố cục", to: "/sections" as const },
                { icon: <Lock size={16} />, k: "Mật khẩu và phiên đăng nhập", v: "Email, mật khẩu và thiết bị", a: "Cài đặt", to: "/setting" as const },
              ].map((r) => (
                <div key={r.k} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="text-muted-foreground">{r.icon}</span>
                  <div className="min-w-0"><p className="truncate text-xs text-muted-foreground">{r.k}</p><p className="truncate text-sm">{r.v}</p></div>
                  <Btn onClick={() => void navigate({ to: r.to ?? "/setting" })}>{r.a}</Btn>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h3 className="font-semibold">Kết nối</h3>
            <div className="mt-4 flex flex-col gap-3">
              {["Discord", "Google"].map((p) => {
                const on = false;
                return (
                  <div key={p} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                    <div className="min-w-0"><p className="text-xs text-muted-foreground">{p}</p><p className="truncate text-sm">{on ? user : "Chưa kết nối"}</p></div>
                    <Btn onClick={() => toast(`${p} chưa được kết nối trong bản demo.`)}>{on ? `Đã kết nối ${p}` : `Kết nối ${p}`}</Btn>
                  </div>
                );
              })}
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Hoàn thiện hồ sơ</h3><span className="text-xs text-muted-foreground">{completionCount} / {checklist.length}</span></div>
            <div className="mt-4 grid grid-cols-7 gap-1" aria-label={`${completionCount} trên ${checklist.length} mục đã hoàn thành`}>
              {checklist.map((item) => <span key={item.label} className={`h-1.5 rounded-full ${item.done ? "bg-primary" : "bg-secondary"}`} />)}
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2.5 text-sm">
                  <span className={`grid size-4 shrink-0 place-items-center rounded-full ${c.done ? "bg-primary text-white" : "border border-input"}`}>{c.done && <Check size={11} />}</span>
                  <span className="truncate text-xs">{c.label}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <div className="flex items-start justify-between gap-4"><h3 className="max-w-[130px] font-semibold leading-5">Hoạt động gần đây</h3><span className="max-w-[150px] text-xs leading-4 text-muted-foreground">Lượt xem và like theo ngày</span></div>
            <div className="mt-4 space-y-2.5 text-sm"><div className="flex justify-between gap-2 text-muted-foreground"><span>Hôm nay</span><span className="whitespace-nowrap text-foreground"><Eye size={14} className="mr-1 inline text-muted-foreground" />{views} lượt xem <Heart size={14} className="ml-3 mr-1 inline text-muted-foreground" />{likes} like</span></div><div className="flex justify-between gap-2 text-muted-foreground"><span>Hôm qua</span><span className="whitespace-nowrap text-foreground"><Eye size={14} className="mr-1 inline text-muted-foreground" />0 lượt xem <Heart size={14} className="ml-3 mr-1 inline text-muted-foreground" />0 like</span></div>{["Dec 10", "Dec 9", "Dec 8"].map((day) => <div key={day} className="flex justify-between gap-2 text-muted-foreground"><span>{day}</span><span className="whitespace-nowrap text-foreground"><Eye size={14} className="mr-1 inline text-muted-foreground" />0 lượt xem <Heart size={14} className="ml-3 mr-1 inline text-muted-foreground" />0 like</span></div>)}</div>
          </Card>
        </div>
      </div>
      <MeowDialog open={qrOpen} onOpenChange={setQrOpen} title="Tải ảnh" closeText="Đóng" contentClassName="max-h-[calc(100dvh-32px)] max-w-[820px] overflow-y-auto !bg-[#111112] p-4 sm:p-[18px]">
        <div className="grid gap-5 md:grid-cols-[320px_minmax(0,1fr)]">
          <div className="flex min-h-[400px] items-center justify-center rounded-[17px] bg-[#09090a] p-4 sm:min-h-[570px]">
            <div className={`flex w-full items-center justify-center gap-3 rounded-[13px] p-3 ${qrLayout === "Gọn" ? "flex-row" : "flex-col"}`} style={{ backgroundColor: qrBgColor, color: qrFgColor }}>
              <div className={`min-w-0 ${qrLayout === "Gọn" ? "flex-1" : "text-center"}`}>
                <div className="flex items-center gap-1.5 text-xs font-bold"><MeowLogo size={14} /> meow.xyz</div>
                <p className="mt-3 text-[8px] font-semibold tracking-wide opacity-60">TÊN NGƯỜI DÙNG</p>
                <p className="truncate text-sm font-extrabold">@{handle}</p>
                {qrLayout !== "Gọn" && <p className="mt-2 text-[9px] font-semibold tracking-wide opacity-60">ID · #000000</p>}
                {qrLayout === "Story" && <p className="mt-2 text-[10px] opacity-70">Quét để xem hồ sơ</p>}
              </div>
              <canvas ref={styledQrRef} width={300} height={300} className="h-[108px] w-[108px] shrink-0 rounded-[5px]" aria-label="Mã QR hồ sơ" />
            </div>
          </div>
          <div className="min-w-0 space-y-4">
            <section>
              <h3 className="mb-2 text-xs font-semibold">Chủ đề</h3>
              <div className="grid grid-cols-7 gap-1.5">
                {qrThemes.map((theme, index) => <button key={theme.name} onClick={() => { setQrTheme(index); setQrBgColor(theme.bg); setQrFgColor(theme.fg); setQrCodeColor(theme.code); setQrAccentColor(theme.accent); }} aria-pressed={qrTheme === index} className={`grid h-[62px] place-items-center rounded-[11px] border text-[11px] transition ${qrTheme === index ? "border-primary ring-1 ring-primary" : "border-input hover:border-foreground/30"}`} style={{ background: theme.bg, color: theme.fg }}><b className="text-sm">Aa</b><span className="text-[9px]">{theme.name}</span></button>)}
              </div>
            </section>
            <section>
              <h3 className="mb-2 text-xs font-semibold">Kiểu QR</h3>
              <div className="grid grid-cols-6 gap-1.5">
                {qrStyles.map((style) => <button key={style} onClick={() => setQrStyle(style)} aria-pressed={qrStyle === style} className={`min-w-0 rounded-[10px] border p-1 text-center transition ${qrStyle === style ? "border-primary ring-1 ring-primary" : "border-transparent hover:border-input"}`}>
                  <span className="mx-auto grid size-12 grid-cols-5 grid-rows-5 gap-[2px] rounded-[7px] bg-white p-[4px]">{Array.from({ length: 25 }, (_, i) => { const filled = [0,1,2,3,4,5,7,9,10,12,14,15,17,19,20,21,22,23,24].includes(i); return <i key={i} className="block" style={{ background: filled ? "#111" : "transparent", borderRadius: style === "Dots" ? 99 : style === "Square" ? 0 : 2, transform: style === "Lines" ? "scaleY(.55)" : undefined }} />; })}</span>
                  <span className="mt-1 block truncate text-[10px] text-muted-foreground">{style}</span>
                </button>)}
              </div>
            </section>
            <section>
              <h3 className="mb-2 text-xs font-semibold">Bố cục</h3>
              <div className="grid grid-cols-3 rounded-[11px] border border-input p-1">
                {qrLayouts.map((layout) => <button key={layout} onClick={() => setQrLayout(layout)} aria-pressed={qrLayout === layout} className={`h-8 rounded-[8px] text-xs font-medium ${qrLayout === layout ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{layout}</button>)}
              </div>
            </section>
            <div className="grid grid-cols-2 gap-2">
              {([["Màu nền", qrBgColor, setQrBgColor], ["Màu chữ", qrFgColor, setQrFgColor], ["Màu nhấn", qrAccentColor, setQrAccentColor], ["Màu mã QR", qrCodeColor, setQrCodeColor]] as const).map(([label, color, setColor]) => <label key={label} className="min-w-0 text-[11px] text-muted-foreground">{label}<span className="mt-1 flex h-9 items-center gap-2 rounded-[10px] border border-input bg-secondary px-2"><input type="color" value={color} onChange={(event) => setColor(event.target.value)} className="h-6 w-7 cursor-pointer border-0 bg-transparent p-0"/><span className="truncate font-mono text-[11px] text-foreground">{color}</span></span></label>)}
            </div>
            <div className="flex items-center justify-between text-xs"><span>Logo chìm</span><button role="switch" aria-checked={qrLogo} onClick={() => setQrLogo((v) => !v)} className={`h-6 w-11 rounded-full p-0.5 transition ${qrLogo ? "bg-primary" : "bg-secondary"}`}><i className={`block size-5 rounded-full bg-white transition-transform ${qrLogo ? "translate-x-5" : "translate-x-0"}`} /></button></div>
            <div className="flex items-center justify-between text-xs"><span>Nền mã QR</span><button role="switch" aria-checked={qrBackground} onClick={() => setQrBackground((v) => !v)} className={`h-6 w-11 rounded-full p-0.5 transition ${qrBackground ? "bg-primary" : "bg-secondary"}`}><i className={`block size-5 rounded-full bg-white transition-transform ${qrBackground ? "translate-x-5" : "translate-x-0"}`} /></button></div>
            <button onClick={download} className="h-11 w-full rounded-[11px] bg-primary text-sm font-semibold text-primary-foreground transition hover:brightness-110">Tải ảnh PNG</button>
          </div>
        </div>
        {qrOpen && <span className="pointer-events-none absolute -left-[10000px] top-0" aria-hidden="true"><QRCodeCanvas ref={sourceQrRef} value={link} size={480} level="H" includeMargin={false} bgColor="#ffffff" fgColor="#000000" /></span>}
      </MeowDialog>
      <MeowDialog open={paletteConfirm !== null} onOpenChange={(open) => !open && setPaletteConfirm(null)} title="Áp dụng màu nhanh" description={paletteConfirm !== null ? `“${palettes[paletteConfirm]!.name}” sẽ thay thế màu sắc hiện tại trong hồ sơ.` : undefined}>
        <div className="flex justify-end gap-2"><Btn onClick={() => setPaletteConfirm(null)}>Hủy</Btn><Btn primary onClick={() => { if (paletteConfirm !== null) applyPalette(paletteConfirm); setPaletteConfirm(null); }}>Áp dụng</Btn></div>
      </MeowDialog>
    </DashboardShell>
  );
}
