import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Gamepad2, Globe, LockKeyhole, LogIn, Maximize2, Minus, Monitor, Music2, Palette, Plus, RotateCcw, RotateCw, Search, Smartphone, Sparkles, Trash2, Upload, UserRound, Volume2, VolumeX, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, customizeTabs } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";
import { Btn, Card } from "@/components/meow/StatCard";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { defaultCustomize, readCustomize, saveCustomize, type CustomizeState } from "@/lib/meow-customize";
import { saveProfile, useMeowProfile } from "@/lib/meow-session";
import { publicProfilePath } from "@/lib/meow-public";

export const Route = createFileRoute("/customize")({ component: () => <RequireUser>{(u) => <Customize user={u} />}</RequireUser> });
const field = "mt-2 h-10 w-full rounded-[10px] border border-input bg-secondary px-3 text-sm outline-none focus:border-primary";
const underline = "border-b border-border py-4 last:border-0";
const toggles = [
  ["Hệ thống like", "likes"], ["Bình luận", "comment"], ["Hỏi đáp ẩn danh", "questions"],
  ["Chữ ký", "signatures"], ["Hiệu ứng title", "titleEffect"], ["Điều khiển âm lượng", "volumeControl"],
  ["Ẩn lượt xem", "hideViews"], ["Ẩn ID", "hideId"],
] as const;
const cursorEffects = ["None", "Cat", "Ghost", "Dot", "Bubbles", "Snowflakes", "Particles", "Trailing", "Dot Ghost", "Sparking", "Canvas", "Fluid", "Lightning", "Stardust"];
const clickEffects = ["None", "Sparkle", "Heartburst", "Heartbroken", "Ripple", "Starburst", "Confetti", "Lightning", "Fireworks", "Petals", "Bubbles", "Pixel", "Particle Fall"];
const colorLabels: Record<string, string> = { description: "Mô tả", name: "Tên hiển thị", tag: "Thẻ", audio: "Điều khiển audio", background: "Nền" };
type MediaKey = "avatar" | "wallpaper" | "banner" | "cursor" | "sound" | "clickSound" | "entryIcon";
type EffectKey = "nameEffect" | "descriptionEffect";
const backgroundEffects = ["Rain", "Rain & Thunder", "Snow", "Star Drop", "Wave", "Fireflies", "Meteors", "Sakura", "Hearts", "Butterflies", "Sparkles", "Thunder", "Pixel Snow", "Pixel Snow v2", "Rising", "Starfield"];
const pageEffects = ["Noise", "Blur", "Dots", "Scanlines", "CRT", "Glitch", "Retro", "Cyberpunk", "Flying Stars"];
const motionEffects = ["Nặng Dither", "Nặng Plasma", "Chroma Waves", "Luminous Flow", "Aurora Silk", "Velvet Waves", "Nebula Drift", "Soft Horizon", "Liquid Flow", "Nặng Spectrum Warp", "Nặng Aurora Lines", "Nặng Chromatic Pulse", "Glitter Warp", "Light Droplets", "Lightspeed", "Liquid Lines", "Nặng Metallic Swirl", "Nặng Topography", "Nặng Gradient Waves", "Silk", "Nặng Ridgeline", "Nặng Pixel Blast", "Nặng Particles", "Waves", "Light Rays", "Nặng Side Rays", "Silk Touch", "Nặng Dark Veil", "Nặng Floating Lines", "Nặng Faulty Terminal", "Nặng Flux Lines", "Ghost Fibers", "Nặng Liquid Chrome", "Dot Field", "Nặng Galaxy", "Nặng Aero Shards", "Antigravity", "Dot Grid", "Letter Glitch", "Nặng Swirl Blend", "Glyph Tide", "Spectral Drape", "Nặng Grain Mass", "Glimmer Wrap", "Nặng Fading Stars", "Contour Tide", "Nặng Binary Orbits", "Dotted Waves", "Circuit Flash", "Nặng Chroma Current", "Blinking Dots", "Nặng Luminous Filaments", "Nặng Interference Ribbons"];
const effectChoices = {
  nameEffect: ["Không", "Glow", "Rainbow", "Shine", "Glitch", "Glitch 2", "Shimmer", "Neon", "Wave", "Scramble 1", "Scramble 2", "Lightning", "Stars", "Distort", "Fuzzy", "Pixel Type", "Pixel Build"],
  descriptionEffect: ["Không", "Typewriter", "Fade", "Wave", "Shine", "Glitch", "Neon", "Blur", "Scramble"],
} satisfies Record<EffectKey, string[]>;
const entryEffects = ["Classic", "Dissolve", "Split", "Slash", "Focus", "Blink", "Iris", "Loading", "Liquid", "Chữ ký", "ASCII", "Warp", "Terminal", "Disintegrate", "Glitch", "Pixel", "Shatter", "Hyperspace", "Terminal v2"];
const entranceEffects = ["Soft Rise", "Fade In", "Slide Up", "Zoom In", "Blur In"];
const effectGroups = [
  { key: "backgroundEffect" as const, label: "Hiệu ứng nền", items: backgroundEffects },
  { key: "pageEffect" as const, label: "Hiệu ứng trang", items: pageEffects },
  { key: "motionEffect" as const, label: "Nền động", items: motionEffects },
];
const artColors = ["#37cfff", "#b18aff", "#ff83b9", "#86e9b5", "#ffbd65", "#76a2ff", "#ef7eff", "#86e7e4"];
const effectSlug = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function ToggleTrack({ checked }: { checked: boolean }) {
  return <span className="zyo-toggle-track" data-checked={checked} aria-hidden="true"><span className="zyo-toggle-thumb" /></span>;
}

function Toggle({ checked, onChange, label, disabled = false }: { checked: boolean; onChange: (checked: boolean) => void; label: string; disabled?: boolean }) {
  return <button type="button" className="zyo-toggle" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}><ToggleTrack checked={checked} /></button>;
}

function ChoiceField({ label, value, values, onChange }: { label: string; value: string; values: string[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); };
  }, [open]);
  return <div ref={root} className="zyo-choice"><span className="mb-2 block text-[13px]">{label}</span><button type="button" className="zyo-choice-trigger" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((v) => !v)}><span className="truncate">{value}</span><ChevronDown size={15} className={`shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} /></button>{open && <div className="zyo-choice-menu" role="listbox" aria-label={label}>{values.map((option) => <button type="button" role="option" aria-selected={option === value} key={option} className="zyo-choice-option" onClick={() => { onChange(option); setOpen(false); }}>{option}{option === value && <Check size={14} />}</button>)}</div>}</div>;
}

function Customize({ user }: { user: string }) {
  const [s, setS] = useState<CustomizeState>(defaultCustomize);
  const [frozen, setFrozen] = useState<CustomizeState>(defaultCustomize);
  const [profile] = useMeowProfile();
  const [tab, setTab] = useState("Chung");
  const [assetDialog, setAssetDialog] = useState<{ key: MediaKey; title: string } | null>(null);
  const [assetDraft, setAssetDraft] = useState("");
  const [avatarDialog, setAvatarDialog] = useState(false);
  const [avatarDraft, setAvatarDraft] = useState({ style: defaultCustomize.avatarStyle, rotation: defaultCustomize.avatarRotation, decoration: defaultCustomize.discordDecoration });
  const [audioDialog, setAudioDialog] = useState(false);
  const [audioTab, setAudioTab] = useState<"Thư viện" | "Cài đặt">("Thư viện");
  const [effectDialog, setEffectDialog] = useState<{ key: EffectKey; title: string } | null>(null);
  const [effectDraft, setEffectDraft] = useState("");
  const [effectSearch, setEffectSearch] = useState("");
  const [effectLibraryOpen, setEffectLibraryOpen] = useState(false);
  const [effectLibraryDraft, setEffectLibraryDraft] = useState({ backgroundEffect: "", pageEffect: "", motionEffect: "", effectColor: "#a78bfa" });
  const [effectLibrarySearch, setEffectLibrarySearch] = useState("");
  const [effectLibraryFilter, setEffectLibraryFilter] = useState<"all" | "backgroundEffect" | "pageEffect" | "motionEffect">("all");
  const [effectFilterOpen, setEffectFilterOpen] = useState(false);
  const [presenceDialog, setPresenceDialog] = useState(false);
  const [bioPreview, setBioPreview] = useState(false);
  const [entryPreviewing, setEntryPreviewing] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [device, setDevice] = useState<"phone" | "desktop">("phone");
  const [live, setLive] = useState(true);
  const [previewMuted, setPreviewMuted] = useState(false);
  const previewFrame = useRef<HTMLIFrameElement>(null);
  const previewPanel = useRef<HTMLDivElement>(null);
  const previewScreen = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(1);
  const previewHandle = profile.u || user;
  const previewViewport = device === "phone" ? { width: 390, height: 844 } : { width: 1280, height: 800 };
  useEffect(() => {
    const screen = previewScreen.current;
    if (!screen) return;
    const updateScale = () => {
      const next = Math.min(screen.clientWidth / previewViewport.width, screen.clientHeight / previewViewport.height);
      if (next > 0) setPreviewScale(next);
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(screen);
    return () => observer.disconnect();
  }, [device]);
  const syncPreview = () => {
    const frame = previewFrame.current?.contentWindow;
    frame?.postMessage({ type: "zyo-profile-preview", customize: live ? s : frozen }, window.location.origin);
    frame?.postMessage({ type: "zyo-profile-audio", muted: previewMuted }, window.location.origin);
  };
  useEffect(() => {
    const value = readCustomize();
    try {
      const signatureSettings = JSON.parse(localStorage.getItem("meow_signatures") || "{}") as { show?: unknown };
      if (signatureSettings.show === true) value.signatures = true;
    } catch { /* keep the profile's saved setting */ }
    setS(value);
    setFrozen(value);
  }, []);
  const shown = live ? s : frozen;
  useEffect(syncPreview, [shown, previewMuted]);
  useEffect(() => {
    const receiveReady = (event: MessageEvent) => {
      if (event.origin === window.location.origin && event.source === previewFrame.current?.contentWindow && event.data?.type === "zyo-profile-preview-ready") {
        syncPreview();
      }
    };
    window.addEventListener("message", receiveReady);
    return () => window.removeEventListener("message", receiveReady);
  }, [shown, previewMuted]);
  const set = (p: Partial<CustomizeState>) => setS((v) => ({ ...v, ...p }));
  const save = () => { const ok = saveCustomize(s); if (ok) saveProfile({ ...profile, t: s.displayName, b: s.bio }); toast[ok ? "success" : "error"](ok ? "Đã lưu tùy chỉnh" : "Không lưu được thay đổi"); };
  const reset = () => { setS(defaultCustomize); saveCustomize(defaultCustomize); saveProfile({ ...profile, t: "", b: "" }); toast.success("Đã đặt lại tùy chỉnh"); };
  const reloadPreview = () => previewFrame.current?.contentWindow?.location.reload();
  const togglePreviewFullscreen = async () => {
    if (!previewPanel.current) return;
    if (document.fullscreenElement) await document.exitFullscreen();
    else await previewPanel.current.requestFullscreen();
  };
  const option = (label: string, value: string, values: string[], onChange: (v: string) => void) => <ChoiceField label={label} value={value} values={values} onChange={onChange} />;
  const fileAccept = (key: MediaKey) => key === "sound" || key === "clickSound" ? "audio/*" : key === "wallpaper" ? "image/*,video/*" : "image/*";
  const readMediaFile = (file: File | undefined, key: MediaKey) => {
    if (!file) return;
    if (file.size > 1_500_000) { toast.error("Tệp demo cần nhỏ hơn 1.5 MB để lưu trong trình duyệt"); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") { if (audioDialog && key === "sound") set({ sound: reader.result }); else setAssetDraft(reader.result); toast.success("Đã tải tệp vào bản xem trước"); } };
    reader.onerror = () => toast.error("Không đọc được tệp này");
    reader.readAsDataURL(file);
  };
  const openAsset = (key: MediaKey, title: string) => { setAssetDraft(s[key]); setAssetDialog({ key, title }); };
  const mediaRow = (key: MediaKey, title: string, hint: string, uploadLabel = "Đổi") => <div className="zyo-media-row"><div className="min-w-0"><div className="text-[13px] font-medium">{title}</div><p className="mt-1 max-w-[420px] truncate text-xs text-muted-foreground">{s[key] ? s[key].startsWith("data:") ? "Đã chọn tệp tải lên" : s[key] : hint}</p></div><div className="flex shrink-0 items-center gap-1"><Btn primary onClick={() => openAsset(key, title)}><Upload size={14} />{s[key] ? uploadLabel : key === "banner" ? "Tải lên" : "Đổi"}</Btn>{s[key] && <button type="button" className="zyo-media-action" aria-label={`Xóa ${title}`} title={`Xóa ${title}`} onClick={() => set({ [key]: "" })}><Trash2 size={15} /></button>}</div></div>;
  const switchRow = (label: string, checked: boolean, onChange: (value: boolean) => void, description?: string) => <button type="button" className="zyo-setting-row zyo-toggle-row" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}><span className="zyo-setting-copy"><span>{label}</span>{description && <small>{description}</small>}</span><ToggleTrack checked={checked} /></button>;
  const applyAsset = () => { if (!assetDialog) return; set({ [assetDialog.key]: assetDraft }); setAssetDialog(null); toast.success("Đã cập nhật tài nguyên trong bản xem trước"); };
  const openEffect = (key: EffectKey, title: string) => { setEffectDraft(s[key]); setEffectSearch(""); setEffectDialog({ key, title }); };
  const saveEffect = () => { if (!effectDialog) return; set({ [effectDialog.key]: effectDraft }); setEffectDialog(null); };
  const openEffectLibrary = () => { setEffectLibraryDraft({ backgroundEffect: s.backgroundEffect === "Không" ? "" : s.backgroundEffect, pageEffect: s.pageEffect === "Không" ? "" : s.pageEffect, motionEffect: s.motionEffect === "Không" ? "" : s.motionEffect, effectColor: s.effectColor }); setEffectLibrarySearch(""); setEffectLibraryFilter("all"); setEffectLibraryOpen(true); };
  const saveEffectLibrary = () => { set({ ...effectLibraryDraft, backgroundEffect: effectLibraryDraft.backgroundEffect || "Không", pageEffect: effectLibraryDraft.pageEffect || "Không", motionEffect: effectLibraryDraft.motionEffect || "Không" }); setEffectLibraryOpen(false); };
  const setLibraryEffect = (key: "backgroundEffect" | "pageEffect" | "motionEffect", value: string) => setEffectLibraryDraft((draft) => ({ ...draft, [key]: draft[key] === value ? "" : value }));
  const preview = <div ref={previewPanel} className="zyo-live-preview min-w-0">
    <div className="zyo-preview-toolbar">
      <a href={publicProfilePath(previewHandle)} target="_blank" rel="noreferrer" className="zyo-preview-url" title={`meow.xyz/${previewHandle}`}><Globe size={12} className="shrink-0" /><span>meow.xyz/{previewHandle}</span></a>
      <div className="zyo-preview-zoom" aria-label="Thu phóng bản xem trước"><button type="button" aria-label="Thu nhỏ" onClick={() => setZoom(Math.max(60, zoom - 10))}><Minus size={13} /></button><span>{zoom}%</span><button type="button" aria-label="Phóng to" onClick={() => setZoom(Math.min(140, zoom + 10))}><Plus size={13} /></button></div>
      <button type="button" className="zyo-preview-tool" aria-label={previewMuted ? "Bật âm thanh xem trước" : "Tắt âm thanh xem trước"} title={previewMuted ? "Bật âm thanh" : "Tắt âm thanh"} onClick={() => setPreviewMuted((muted) => !muted)}>{previewMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}</button>
      <button type="button" className="zyo-preview-tool" aria-label="Tải lại xem trước" title="Tải lại xem trước" onClick={reloadPreview}><RotateCw size={14} /></button>
      <button type="button" className="zyo-preview-tool" aria-label="Toàn màn hình" title="Toàn màn hình" onClick={() => void togglePreviewFullscreen()}><Maximize2 size={14} /></button>
    </div>
    <div className={`zyo-preview-stage ${device === "desktop" ? "is-desktop" : "is-phone"}`}>
      <div className={`zyo-preview-device ${device === "phone" ? "zyo-preview-phone" : "zyo-preview-desktop"}`} style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}>
        {device === "desktop" && <div className="zyo-preview-browserbar" aria-hidden="true"><span /><span /><span /><div><Globe size={10} /> meow.xyz/{previewHandle}</div></div>}
        <div ref={previewScreen} className="zyo-preview-screen">
          {device === "phone" && <span className="zyo-preview-notch" aria-hidden="true" />}
          <iframe ref={previewFrame} title="Xem trước hồ sơ meow.xyz" src={`${publicProfilePath(previewHandle)}?preview=1&device=${device}&entry=1`} onLoad={syncPreview} className="zyo-preview-iframe" style={{ width: previewViewport.width, height: previewViewport.height, transform: `scale(${previewScale})` }} allow="autoplay" />
        </div>
      </div>
    </div>
    <div className="zyo-preview-device-controls">
      <button type="button" className={`zyo-preview-device-button ${device === "phone" ? "is-active" : ""}`} aria-label="Xem trước trên điện thoại" aria-pressed={device === "phone"} onClick={() => setDevice("phone")}><Smartphone size={17} /></button>
      <button type="button" className={`zyo-preview-device-button ${device === "desktop" ? "is-active" : ""}`} aria-label="Xem trước trên máy tính" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}><Monitor size={17} /></button>
      <button type="button" className="zyo-preview-live-control" role="switch" aria-label={live ? "Tắt cập nhật trực tiếp" : "Bật cập nhật trực tiếp"} aria-checked={live} title={live ? "Đang xem thay đổi trực tiếp" : "Bật để xem thay đổi chưa lưu"} onClick={() => { if (live) setFrozen(s); setLive((current) => !current); }}><span className="zyo-preview-switch"><span /></span><b>Live</b><small>Beta</small></button>
    </div>
  </div>;
  return <DashboardShell user={user} crumbs={["Tùy chỉnh", "Tùy chỉnh"]} title="Liên kết Bio" subtitle="Chỉnh sửa tài nguyên, thông tin, bố cục, màu sắc và hiệu ứng của hồ sơ." tabs={customizeTabs} compactSidebar preview={preview}>
      <div className="min-w-0">
        <div className="zyo-inner-tabs">{([{ label: "Chung", icon: UserRound }, { label: "Kiểu dáng", icon: Palette }, { label: "Hiệu ứng", icon: Sparkles }, { label: "Màn vào", icon: LogIn }] as const).map(({ label, icon: Icon }) => <button type="button" key={label} className={`zyo-inner-tab ${tab === label ? "is-active" : ""}`} aria-current={tab === label ? "page" : undefined} onClick={() => setTab(label)}><Icon size={14} />{label}</button>)}</div>
        {tab === "Chung" && <div className="mt-4 space-y-1">
          <section className="zyo-setting-section"><h2 className="font-semibold">Tài nguyên</h2><p className="mt-1 text-sm text-muted-foreground">Ảnh hiển thị trên hồ sơ của bạn.</p>
            {mediaRow("avatar", "Avatar", "Ảnh đại diện trên hồ sơ")}
            <div className="zyo-setting-row"><div><p>Kiểu avatar</p><p className="mt-1 text-xs text-muted-foreground">{s.avatarStyle}{s.discordDecoration ? " · Có trang trí" : ""}</p></div><Btn onClick={() => { setAvatarDraft({ style: s.avatarStyle, rotation: s.avatarRotation, decoration: s.discordDecoration }); setAvatarDialog(true); }}>Tùy chỉnh</Btn></div>
            {mediaRow("wallpaper", "Hình nền", "Ảnh hoặc video nằm sau hồ sơ")}
            <details className="zyo-disclosure"><summary>Điều chỉnh · Độ sáng {s.brightness}% · Độ bão hoà {s.saturation}%</summary><div className="zyo-disclosure-content"><div className="zyo-disclosure-inner"><div className="grid gap-3 pt-3 sm:grid-cols-2">{([["brightness", "Độ sáng"], ["saturation", "Độ bão hoà"]] as const).map(([key, label]) => <label key={key} className="text-sm">{label} {s[key]}%<input className="mt-2 w-full accent-primary" type="range" min="0" max="200" value={s[key]} onChange={(e) => set({ [key]: Number(e.target.value) })} /></label>)}</div>{switchRow("Parallax · Nền dịch theo hướng chuột", s.parallax, (v) => set({ parallax: v }))}</div></div></details>
            <details className="zyo-disclosure"><summary>Âm thanh hồ sơ · {s.sound ? "Bật" : "Tắt"}</summary><div className="zyo-disclosure-content"><div className="zyo-disclosure-inner pt-2">{mediaRow("sound", "Âm thanh hồ sơ", "Chọn nhạc cho bio")}{switchRow("Phát âm thanh video nền", s.videoAudio, (v) => set({ videoAudio: v }))}</div></div></details>
            {mediaRow("banner", "Banner", "Ảnh banner hiển thị ở đầu hồ sơ", "Tải lên")}
          </section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Audio</h2><p className="mt-1 text-sm text-muted-foreground">Nhạc phát trên hồ sơ của bạn.</p><Btn className="mt-3" onClick={() => { setAudioTab("Thư viện"); setAudioDialog(true); }}><Music2 size={15} />Bấm để mở trình quản lý audio</Btn></section>
          <section className="zyo-setting-section">{mediaRow("cursor", "Con trỏ", "Con trỏ riêng cho người xem")}</section>
          <section className="zyo-setting-section">{mediaRow("clickSound", "Âm thanh khi bấm", "Âm thanh phát khi người xem bấm")}</section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Khác</h2>{toggles.map(([label, key]) => key === "hideId" ? <div className="zyo-setting-row zyo-toggle-row" key={key}><span className="zyo-setting-copy zyo-setting-lock-label"><span>{label}<span className="zyo-premium-lock" title="Cần Premium"><LockKeyhole size={11} /></span></span></span><Toggle checked={Boolean(s[key])} disabled onChange={() => undefined} label={`${label} · Cần Premium`} /></div> : switchRow(label, Boolean(s[key]), (v) => { set({ [key]: v }); if (key === "signatures") { try { const saved = JSON.parse(localStorage.getItem("meow_signatures") || "{}") as Record<string, unknown>; localStorage.setItem("meow_signatures", JSON.stringify({ ...saved, show: v })); } catch { /* local demo storage is optional */ } } }, undefined))}</section>
          <section className="zyo-setting-section zyo-discord-section"><div className="zyo-section-heading"><h2 className="font-semibold">Kết nối</h2></div><div className="zyo-discord-summary"><div className="min-w-0"><p className="text-[13px] font-medium">Cài đặt Discord</p><p className="mt-1 text-xs text-muted-foreground">Dùng tài khoản Discord để liên kết trên hồ sơ.</p></div><Btn className="shrink-0" onClick={() => setPresenceDialog(true)}><Gamepad2 size={14} />Cài đặt Presence</Btn></div><div className="zyo-discord-nested">{switchRow("Dùng avatar Discord", s.discordAvatar, (v) => set({ discordAvatar: v }), "Thay avatar bằng avatar Discord.")}{switchRow("Dùng decoration Discord", s.discordDecoration, (v) => set({ discordDecoration: v }), "Hiện decoration trên avatar Discord.")}</div></section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Thông tin</h2><div className="grid gap-1 sm:grid-cols-2"><label className="py-3 text-[13px]">Tên hiển thị<input className={field} value={s.displayName} onChange={(e) => set({ displayName: e.target.value })} /></label><label className="py-3 text-[13px]">Vị trí<input className={field} value={s.location} onChange={(e) => set({ location: e.target.value })} /></label></div><div className="mt-2 flex gap-2"><Btn className={!bioPreview ? "border-[#34343a] bg-[#1b1b1e] text-foreground" : ""} onClick={() => setBioPreview(false)}>Sửa</Btn><Btn className={bioPreview ? "border-[#34343a] bg-[#1b1b1e] text-foreground" : ""} onClick={() => setBioPreview(true)}>Xem trước</Btn></div>{bioPreview ? <div className="mt-3 min-h-24 rounded-lg border border-input bg-secondary/60 p-3 text-sm leading-6">{s.bio || <span className="text-muted-foreground">Mô tả hồ sơ sẽ xuất hiện ở đây.</span>}</div> : <label className="mt-3 block text-[13px]">Mô tả<textarea className={`${field} h-24 py-2`} maxLength={250} value={s.bio} onChange={(e) => set({ bio: e.target.value })} /></label>}<div className="text-right text-xs text-muted-foreground">{s.bio.length} / 250</div>{switchRow("TypeWriter mô tả", s.descriptionEffect === "Typewriter", (v) => set({ descriptionEffect: v ? "Typewriter" : "Không" }))}</section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Tab phụ</h2><Btn className="mt-3" onClick={() => window.dispatchEvent(new Event("zyo-open-premium-modal"))}>Cần Premium · Quản lý tab phụ</Btn></section>
        </div>}
        {tab === "Kiểu dáng" && <div className="mt-4 space-y-1"><section className={underline}><h2 className="font-semibold">Màu sắc</h2><div className="mt-2 grid gap-2 sm:grid-cols-2">{Object.entries(colorLabels).map(([key, label]) => <label key={key} className="flex items-center justify-between border-b border-border py-2 text-sm">{label}<input aria-label={`Màu ${label}`} type="color" value={s.colors[key] ?? "#ffffff"} onChange={(e) => set({ colors: { ...s.colors, [key]: e.target.value } })} className="h-8 w-12 cursor-pointer rounded border-0 bg-transparent" /></label>)}</div></section>
          <section className={underline}><h2 className="font-semibold">Tùy chỉnh liên kết</h2><div className="mt-3 flex gap-2">{["Liên kết dạng thẻ", "Liên kết dạng hàng"].map((v) => <Btn key={v} className={s.linkLayout === v ? "border-primary bg-primary/10 text-primary" : ""} onClick={() => set({ linkLayout: v })}>{v}</Btn>)}</div><p className="mt-3 text-xs text-muted-foreground">Thẻ hiện trên Grid, Scenes và Pinned. Dạng hàng hiện trên Classic, Compact và Banner.</p><div className="mt-4 rounded-xl border border-dashed border-input p-5 text-center text-sm text-muted-foreground">Layout này chưa có liên kết nào<p className="mt-1 text-xs">Thêm liên kết với tiêu đề, URL và ảnh bìa.</p><Btn className="mt-3" onClick={() => toast("Thêm liên kết trong tab Mạng xã hội.")}>Thêm liên kết</Btn></div></section>
          {option("Chữ · Kiểu chữ", s.font, ["Be Vietnam Pro", "Inter", "Poppins", "Outfit", "Roboto", "Montserrat"], (v) => set({ font: v }))}
          <section className={underline}><h2 className="font-semibold">Cài đặt phát sáng</h2><div className="mt-3 grid gap-4 sm:grid-cols-2">{([["glow", "Độ sáng"], ["blur", "Độ blur"]] as const).map(([key, label]) => <label key={key} className="text-sm">{label}: {s[key]}{key === "blur" ? "px" : "%"}<input className="mt-2 w-full accent-primary" type="range" min="0" max="100" value={s[key]} onChange={(e) => set({ [key]: Number(e.target.value) })} /></label>)}</div><label className="mt-3 block text-sm">Bo góc hồ sơ: {s.radius}px<input className="mt-2 w-full accent-primary" type="range" min="0" max="50" value={s.radius} onChange={(e) => set({ radius: Number(e.target.value) })} /></label><p className="mt-3 text-xs text-muted-foreground">Viền hồ sơ và một số hiệu ứng cần Premium trên meow.xyz.</p></section>
        </div>}
        {tab === "Hiệu ứng" && <div className="mt-4 space-y-1"><section className="zyo-setting-section"><h2 className="font-semibold">Hiệu ứng</h2><div className="mt-3 space-y-2"><div className="zyo-effect-setting-row"><div><p className="text-[13px] font-medium">Hiệu ứng nền</p><p className="mt-1 text-xs text-muted-foreground">{[s.backgroundEffect, s.pageEffect, s.motionEffect].filter((value) => value && value !== "Không").join(" · ") || "Chưa chọn hiệu ứng"}</p></div><Btn primary onClick={openEffectLibrary}><Sparkles size={14} />Chọn hiệu ứng nền</Btn></div><div className="zyo-effect-setting-row"><div><p className="text-[13px] font-medium">Hiệu ứng tên</p><p className="mt-1 text-xs text-muted-foreground">{s.nameEffect === "Không" ? "Không" : s.nameEffect}</p></div><Btn onClick={() => openEffect("nameEffect", "Hiệu ứng tên")}>Chọn hiệu ứng tên</Btn></div><div className="zyo-effect-setting-row"><div><p className="text-[13px] font-medium">Hiệu ứng mô tả</p><p className="mt-1 text-xs text-muted-foreground">{s.descriptionEffect === "Không" ? "Không" : s.descriptionEffect}</p></div><Btn onClick={() => openEffect("descriptionEffect", "Hiệu ứng mô tả")}>Chọn hiệu ứng mô tả</Btn></div></div></section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Hiệu ứng thẻ</h2><div className="grid gap-3 sm:grid-cols-2">{option("Kiểu hiệu ứng", s.cardEffect, ["Không", "Glare", "3D"], (v) => set({ cardEffect: v }))}<div className="flex flex-col justify-end">{switchRow("Glare khi rê chuột", s.cardGlare, (v) => set({ cardGlare: v }))}{switchRow("3D từng mục", s.card3d, (v) => set({ card3d: v }))}</div></div></section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Âm thanh</h2>{switchRow("Audio Visualizer", s.audioVisualizer, (v) => set({ audioVisualizer: v }))}<label className="mt-3 flex items-center justify-between gap-3 text-[13px]">Màu Audio Visualizer<input aria-label="Màu Audio Visualizer" type="color" value={s.visualizerColor} onChange={(e) => set({ visualizerColor: e.target.value })} className="h-8 w-12 cursor-pointer rounded border border-input bg-transparent p-1" /></label><label className="mt-4 block text-[13px]">Độ nhạy Audio Visualizer: {s.visualizerSensitivity}%<input className="mt-2 w-full accent-primary" type="range" min="0" max="100" value={s.visualizerSensitivity} onChange={(e) => set({ visualizerSensitivity: Number(e.target.value) })} /></label>{switchRow("Visualizer từng mục", s.visualizerItems, (v) => set({ visualizerItems: v }))}</section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Con trỏ</h2><p className="mb-3 mt-1 text-sm text-muted-foreground">Chọn hiệu ứng con trỏ và khi bấm trên hồ sơ.</p><div className="grid gap-3 sm:grid-cols-2">{option("Hiệu ứng con trỏ", s.cursorEffect, cursorEffects, (v) => set({ cursorEffect: v }))}{option("Hiệu ứng click", s.clickEffect, clickEffects, (v) => set({ clickEffect: v }))}</div><label className="mt-3 flex items-center justify-between gap-3 text-[13px]">Màu hiệu ứng con trỏ<input aria-label="Màu hiệu ứng con trỏ" type="color" value={s.cursorColor} onChange={(e) => set({ cursorColor: e.target.value })} className="h-8 w-12 cursor-pointer rounded border border-input bg-transparent p-1" /></label></section>
        </div>}
        {tab === "Màn vào" && <div className="mt-4 space-y-1"><section className="zyo-setting-section"><h2 className="font-semibold">Màn hình vào trang</h2><label className="block py-3 text-[13px]">Tiêu đề<input className={field} value={s.entryTitle} onChange={(e) => set({ entryTitle: e.target.value })} placeholder="click to enter..." /></label><label className="block py-3 text-[13px]">Phụ đề<input className={field} value={s.entrySubtitle} onChange={(e) => set({ entrySubtitle: e.target.value })} placeholder="Thêm lời chào ngắn..." /></label><div className="zyo-media-row"><div className="min-w-0"><div className="text-[13px] font-medium">Icon màn hình vào trang</div><p className="mt-1 truncate text-xs text-muted-foreground">{s.entryIcon ? s.entryIcon.startsWith("data:") ? "Đã chọn tệp tải lên" : s.entryIcon : "Ảnh hoặc GIF dùng làm biểu tượng"}</p></div><div className="flex shrink-0 items-center gap-1"><Btn primary onClick={() => openAsset("entryIcon", "Icon màn hình vào trang")}><Upload size={14} />{s.entryIcon ? "Đổi" : "Bấm để tải icon lên"}</Btn>{s.entryIcon && <button type="button" className="zyo-media-action" aria-label="Xóa icon màn hình vào trang" title="Xóa icon màn hình vào trang" onClick={() => set({ entryIcon: "" })}><Trash2 size={15} /></button>}</div></div>{option("Hiệu ứng vào trang", s.entryEffect, entryEffects, (v) => set({ entryEffect: v }))}<Btn className="mt-3" onClick={() => { previewFrame.current?.contentWindow?.postMessage({ type: "zyo-profile-preview-entry" }, window.location.origin); setEntryPreviewing(true); window.setTimeout(() => setEntryPreviewing(false), 1600); }}><RotateCw size={14} />{entryPreviewing ? "Đang chạy preview…" : "Xem trước hiệu ứng vào trang"}</Btn></section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Hiệu ứng xuất hiện</h2>{option("Kiểu", s.entranceEffect, entranceEffects, (v) => set({ entranceEffect: v }))}<p className="mt-4 text-[13px]">Tốc độ</p><div className="mt-2 flex gap-2 rounded-xl border border-input bg-background p-1">{["Nhanh", "Vừa", "Chậm"].map((v) => <button type="button" key={v} aria-pressed={s.entranceSpeed === v} className={`h-8 flex-1 rounded-lg text-[13px] transition-colors ${s.entranceSpeed === v ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`} onClick={() => set({ entranceSpeed: v })}>{v}</button>)}</div><Btn className="mt-3" onClick={() => { const frame = previewFrame.current; if (frame) { frame.contentWindow?.postMessage({ type: "zyo-profile-replay-entrance" }, window.location.origin); setEntryPreviewing(true); window.setTimeout(() => setEntryPreviewing(false), 1200); } }}><RotateCcw size={14} />{entryPreviewing ? "Đang phát lại…" : "Phát lại"}</Btn></section>
          <section className="zyo-setting-section"><h2 className="font-semibold">Chữ ký</h2>{option("Kiểu chữ ký", s.signatureStyle, ["Bloom", "Classic", "Neon", "Typewriter"], (v) => set({ signatureStyle: v }))}{switchRow("Cho phép khách để lại chữ ký", s.guestSignatures, (v) => set({ guestSignatures: v }))}<Btn className="mt-2" onClick={() => window.dispatchEvent(new Event("zyo-open-premium-modal"))}>Cần Premium · Vẽ chữ ký</Btn></section>
          <section className="zyo-setting-section"><h2 className="font-semibold">ASCII</h2>{option("Kiểu ASCII", s.asciiStyle, ["Bloom", "Classic", "Compact", "Wide"], (v) => set({ asciiStyle: v }))}{option("Dạng mắt", s.asciiEyes, ["Tự động", "Tròn", "Vuông", "Tim"], (v) => set({ asciiEyes: v }))}</section>
        </div>}
        <div className="mt-5 flex justify-end gap-2"><Btn onClick={reset}>Đặt lại</Btn><Btn primary onClick={save}>Lưu thay đổi</Btn></div>
      </div>
      <MeowDialog open={Boolean(assetDialog)} onOpenChange={(open) => { if (!open) setAssetDialog(null); }} title={assetDialog?.title ?? "Tài nguyên"} description="Tải tệp lên hoặc dán URL. Bản xem trước cập nhật ngay sau khi lưu." contentClassName="max-w-lg">
        {assetDialog && <div className="space-y-4"><label className="block text-[13px]">URL<input className={field} value={assetDraft.startsWith("data:") ? "" : assetDraft} onChange={(e) => setAssetDraft(e.target.value)} placeholder="https://..." /></label><label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-secondary text-[13px] font-medium hover:bg-secondary-hover"><Upload size={15} />Chọn tệp từ thiết bị<input type="file" accept={fileAccept(assetDialog.key)} className="sr-only" onChange={(e) => readMediaFile(e.target.files?.[0], assetDialog.key)} /></label>{assetDraft.startsWith("data:") && <p className="text-xs text-muted-foreground">Đã chọn tệp tải lên · tối đa 1,5 MB</p>}<div className="flex justify-end gap-2"><Btn onClick={() => setAssetDialog(null)}>Hủy</Btn><Btn primary onClick={applyAsset}>Lưu tài nguyên</Btn></div></div>}
      </MeowDialog>
      <MeowDialog open={avatarDialog} onOpenChange={setAvatarDialog} title="Tùy chỉnh avatar" description="Chọn hình dạng và cách hiển thị ảnh đại diện.">
        <div className="space-y-5"><div className="flex justify-center py-2"><div className="grid size-24 place-items-center overflow-hidden border border-input bg-secondary text-3xl" style={{ borderRadius: avatarDraft.style === "Vuông" ? 0 : avatarDraft.style === "Bo góc" ? "24%" : "50%", transform: `rotate(${avatarDraft.rotation}deg)` }}>{s.avatar ? <img src={s.avatar} alt="Xem trước avatar" className="size-full object-cover" /> : <span>{(s.displayName || profile.u || user).slice(0, 1).toUpperCase()}</span>}</div></div><div><p className="mb-2 text-[13px]">Kiểu avatar</p><div className="grid grid-cols-3 gap-2">{["Tròn", "Bo góc", "Vuông"].map((shape) => <button type="button" key={shape} aria-pressed={avatarDraft.style === shape} onClick={() => setAvatarDraft((v) => ({ ...v, style: shape }))} className={`h-10 rounded-lg border text-[13px] ${avatarDraft.style === shape ? "border-primary bg-primary/10 text-primary" : "border-input bg-secondary"}`}>{shape}</button>)}</div></div><label className="block text-[13px]">Xoay ảnh · {avatarDraft.rotation}°<input className="mt-2 w-full accent-primary" type="range" min="-180" max="180" value={avatarDraft.rotation} onChange={(e) => setAvatarDraft((v) => ({ ...v, rotation: Number(e.target.value) }))} /></label><div className="zyo-setting-row zyo-toggle-row"><span>Trang trí avatar Discord</span><Toggle checked={avatarDraft.decoration} onChange={(v) => setAvatarDraft((old) => ({ ...old, decoration: v }))} label="Trang trí avatar Discord" /></div><div className="flex justify-between"><Btn onClick={() => setAvatarDraft({ style: "Tròn", rotation: 0, decoration: false })}>Đặt lại</Btn><div className="flex gap-2"><Btn onClick={() => setAvatarDialog(false)}>Hủy</Btn><Btn primary onClick={() => { set({ avatarStyle: avatarDraft.style, avatarRotation: avatarDraft.rotation, discordDecoration: avatarDraft.decoration }); setAvatarDialog(false); }}>Lưu</Btn></div></div></div>
      </MeowDialog>
      <MeowDialog open={audioDialog} onOpenChange={setAudioDialog} title="Trình quản lý audio" description="Quản lý bài nhạc phát trên hồ sơ của bạn." contentClassName="max-w-xl">
        <div className="space-y-4"><div className="flex gap-1 border-b border-border pb-2">{(["Thư viện", "Cài đặt"] as const).map((name) => <button type="button" key={name} className={`rounded-lg px-3 py-2 text-[13px] ${audioTab === name ? "bg-secondary text-foreground" : "text-muted-foreground"}`} onClick={() => setAudioTab(name)}>{name}</button>)}</div>{audioTab === "Thư viện" ? <div className="space-y-3"><div className="rounded-xl border border-input bg-secondary/40 p-3"><div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-lg bg-background"><Music2 size={17} /></span><div><p className="text-[13px] font-medium">{s.sound ? "Nhạc hồ sơ" : "Chưa chọn bài nhạc"}</p><p className="mt-1 text-xs text-muted-foreground">{s.sound ? "Đã thêm vào hồ sơ" : "Tải tệp hoặc dán URL để thêm nhạc"}</p></div></div>{s.sound && <button type="button" className="zyo-media-action" aria-label="Xóa nhạc" onClick={() => set({ sound: "" })}><Trash2 size={15} /></button>}</div>{s.sound.startsWith("data:") && <audio className="mt-3 h-9 w-full" controls src={s.sound} />}</div><label className="block text-[13px]">URL âm thanh<input className={field} value={s.sound.startsWith("data:") ? "" : s.sound} onChange={(e) => set({ sound: e.target.value })} placeholder="https://.../audio.mp3" /></label><label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-input bg-secondary text-[13px] font-medium hover:bg-secondary-hover"><Upload size={15} />Thêm tệp audio<input type="file" accept="audio/*" className="sr-only" onChange={(e) => readMediaFile(e.target.files?.[0], "sound")} /></label><div className="flex justify-end"><Btn primary onClick={() => setAudioDialog(false)}>Xong</Btn></div></div> : <div>{switchRow("Điều khiển âm lượng", s.volumeControl, (v) => set({ volumeControl: v }))}{switchRow("Phát âm thanh video nền", s.videoAudio, (v) => set({ videoAudio: v }))}{switchRow("Audio Visualizer", s.audioVisualizer, (v) => set({ audioVisualizer: v }))}<label className="mt-4 block text-[13px]">Độ nhạy Audio Visualizer: {s.visualizerSensitivity}%<input className="mt-2 w-full accent-primary" type="range" min="0" max="100" value={s.visualizerSensitivity} onChange={(e) => set({ visualizerSensitivity: Number(e.target.value) })} /></label><div className="mt-4 flex justify-end"><Btn primary onClick={() => setAudioDialog(false)}>Xong</Btn></div></div>}</div>
      </MeowDialog>
      <MeowDialog open={effectLibraryOpen} onOpenChange={(open) => { if (!open) setEffectLibraryOpen(false); }} title="Hiệu ứng nền" contentClassName="zyo-effect-library-dialog">
        <div className="zyo-effect-library-layout">
          <div className="zyo-effect-live-panel">
            <div className="zyo-effect-preview-canvas" style={{ "--effect-color": effectLibraryDraft.effectColor } as React.CSSProperties}>
              <span className={`zyo-effect-preview-motion effect-${effectSlug(effectLibraryDraft.motionEffect || "Aurora Silk")}`} />
              <span className={`zyo-effect-preview-particles effect-${effectSlug(effectLibraryDraft.backgroundEffect || "Star Drop")}`} />
              <div className="zyo-effect-preview-profile"><span className="zyo-effect-preview-avatar">Z</span><b>{s.displayName || profile.u || user}</b><small>{s.bio || "Giữ những điều nhỏ bé làm mình hạnh phúc."}</small><i /><i /><i /></div>
            </div>
            <div className="zyo-effect-selected"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Đang chọn</p>{effectGroups.map(({ key, label }) => { const value = effectLibraryDraft[key]; return <div key={key} className="zyo-effect-selected-row"><span><small>{label}</small><b>{value || "Không có"}</b></span>{value && <button type="button" aria-label={`Gỡ ${label}`} title={`Gỡ ${label}`} onClick={() => setLibraryEffect(key, value)}><X size={14} /></button>}</div>; })}</div>
            <label className="zyo-effect-color-row"><span>Màu hiệu ứng</span><span className="zyo-effect-color-control"><input type="color" aria-label="Màu hiệu ứng" value={/^#[0-9a-f]{6}$/i.test(effectLibraryDraft.effectColor) ? effectLibraryDraft.effectColor : "#a78bfa"} onChange={(event) => setEffectLibraryDraft((draft) => ({ ...draft, effectColor: event.target.value }))} /><input aria-label="Mã màu hiệu ứng" value={effectLibraryDraft.effectColor} onChange={(event) => setEffectLibraryDraft((draft) => ({ ...draft, effectColor: event.target.value }))} /></span></label>
          </div>
          <div className="zyo-effect-library-browser">
            <div className="zyo-effect-library-tools"><label className="zyo-effect-search"><Search size={15} /><input value={effectLibrarySearch} onChange={(event) => setEffectLibrarySearch(event.target.value)} placeholder="Tìm hiệu ứng" /></label><div className="relative"><Btn onClick={() => setEffectFilterOpen((open) => !open)} aria-expanded={effectFilterOpen}><span>{effectLibraryFilter === "all" ? "Lọc" : effectGroups.find((group) => group.key === effectLibraryFilter)?.label}</span><ChevronDown size={14} /></Btn>{effectFilterOpen && <div className="zyo-effect-filter-menu">{[{ key: "all", label: "Tất cả" }, ...effectGroups.map(({ key, label }) => ({ key, label }))].map(({ key, label }) => <button key={key} type="button" aria-pressed={effectLibraryFilter === key} onClick={() => { setEffectLibraryFilter(key as typeof effectLibraryFilter); setEffectFilterOpen(false); }}>{label}{effectLibraryFilter === key && <Check size={13} />}</button>)}</div>}</div></div>
            <div className="zyo-effect-library-scroll">{effectGroups.filter((group) => effectLibraryFilter === "all" || group.key === effectLibraryFilter).map((group) => { const filtered = group.items.filter((name) => name.toLowerCase().includes(effectLibrarySearch.trim().toLowerCase())); if (!filtered.length) return null; return <section key={group.key} className="zyo-effect-category"><h3>{group.label}<span>{group.items.length}</span></h3><div className="zyo-effect-grid">{filtered.map((name) => { const index = group.items.indexOf(name); const selected = effectLibraryDraft[group.key] === name; return <button key={name} type="button" aria-pressed={selected} onClick={() => setLibraryEffect(group.key, name)} className={`zyo-effect-option ${selected ? "is-selected" : ""}`}><span className={`zyo-effect-art zyo-effect-art-${group.key} zyo-effect-art-${index % 8}`} style={{ "--art-color": artColors[index % artColors.length] } as React.CSSProperties}><i /><i /><i /><i /></span><span className="zyo-effect-option-name">{name}{selected && <Check size={13} />}</span></button>; })}</div></section>; })}{effectGroups.every((group) => effectLibraryFilter !== "all" && group.key !== effectLibraryFilter || !group.items.some((name) => name.toLowerCase().includes(effectLibrarySearch.trim().toLowerCase()))) && <p className="zyo-effect-empty">Không tìm thấy hiệu ứng phù hợp.</p>}</div>
            <div className="zyo-effect-library-footer"><span>Mỗi loại chọn một hiệu ứng</span><div><Btn onClick={() => setEffectLibraryOpen(false)}>Hủy</Btn><Btn primary onClick={saveEffectLibrary}>Lưu</Btn></div></div>
          </div>
        </div>
      </MeowDialog>
      <MeowDialog open={Boolean(effectDialog)} onOpenChange={(open) => { if (!open) setEffectDialog(null); }} title={effectDialog?.title ?? "Hiệu ứng"} description="Chọn hiệu ứng và xem trước ngay tại đây." contentClassName="zyo-effect-picker-dialog">
        {effectDialog && <div className="zyo-name-effect-layout"><div className="zyo-name-effect-list"><label className="zyo-effect-search"><Search size={15} /><input value={effectSearch} onChange={(event) => setEffectSearch(event.target.value)} placeholder="Tìm hiệu ứng" /></label><div className="zyo-name-effect-options">{effectChoices[effectDialog.key].filter((name) => name.toLowerCase().includes(effectSearch.trim().toLowerCase())).map((name, index) => <button key={name} type="button" aria-pressed={effectDraft === name} className={effectDraft === name ? "is-selected" : ""} onClick={() => setEffectDraft(name)}><span className={`zyo-name-effect-sample zyo-effect-text-${effectSlug(name)} meow-text-effect-${effectSlug(name)}`} style={{ "--art-color": artColors[index % artColors.length], "--effect-color": artColors[index % artColors.length] } as React.CSSProperties}>{name === "Không" ? "Aa" : effectDialog.key === "nameEffect" ? (s.displayName || profile.u || user) : (s.bio || "Đây là mô tả xem trước")}</span><span>{name}{effectDraft === name && <Check size={13} />}</span></button>)}</div></div><div className="zyo-name-effect-preview"><small>XEM TRƯỚC</small><div className={`zyo-name-effect-demo zyo-effect-text-${effectSlug(effectDraft)} meow-text-effect-${effectSlug(effectDraft)}`} style={{ "--art-color": s.effectColor, "--effect-color": s.effectColor } as React.CSSProperties}>{effectDialog.key === "nameEffect" ? (s.displayName || profile.u || user) : (s.bio || "Đây là mô tả xem trước")}</div><h3>{effectDraft}</h3><p>Hiệu ứng được áp dụng cho {effectDialog.key === "nameEffect" ? "tên hiển thị" : "mô tả hồ sơ"}.</p><div className="mt-auto flex justify-end gap-2"><Btn onClick={() => setEffectDialog(null)}>Hủy</Btn><Btn primary onClick={saveEffect}>Lưu</Btn></div></div></div>}
      </MeowDialog>
      <MeowDialog open={presenceDialog} onOpenChange={setPresenceDialog} title="Cài đặt Presence" description="Tùy chỉnh cách trạng thái Discord xuất hiện trên hồ sơ."><div>{switchRow("Hiển thị trạng thái Discord", s.discordAvatar, (v) => set({ discordAvatar: v }))}{switchRow("Dùng trang trí Discord", s.discordDecoration, (v) => set({ discordDecoration: v }))}<div className="mt-4 flex justify-end"><Btn primary onClick={() => setPresenceDialog(false)}>Xong</Btn></div></div></MeowDialog>
  </DashboardShell>;
}
