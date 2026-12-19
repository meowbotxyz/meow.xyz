import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Check,
  Clock3,
  Eye,
  Gamepad2,
  Heart,
  Link2,
  MessageCircle,
  Music2,
  Pause,
  Play,
  Share2,
  Sparkles,
  Upload,
  Volume2,
  VolumeX,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import { MeowLogo } from "@/components/meow/Logo";
import { publicProfilePath } from "@/lib/meow-public";
import { useMeowProfile } from "@/lib/meow-session";
import { defaultCustomize, readCustomize, type CustomizeState } from "@/lib/meow-customize";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/u/$username")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.username} • meow.xyz` },
      { name: "description", content: `Music, widgets, and everything ${params.username} wants to share.` },
      { property: "og:title", content: `${params.username} • meow.xyz` },
      { property: "og:description", content: `Explore ${params.username}'s page on meow.xyz.` },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PublicBio,
});

const timeLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const linkLabel = (href: string) => {
  try { return new URL(href).hostname.replace(/^www\./, ""); }
  catch { return href; }
};
const effectClass = (value: string) => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const motionFamily = (value: string) => /liquid|flow|swirl|chrome|metallic/i.test(value) ? "liquid" : /aurora|plasma|chroma|spectrum|nebula|galaxy|spectral|luminous|glimmer|dither/i.test(value) ? "aurora" : /dot|grid|pixel|terminal|glyph|letter|binary|dither/i.test(value) ? "grid" : /ray|light|circuit|flash|lightspeed/i.test(value) ? "rays" : /wave|silk|ridge|tide|ribbon|fiber|topography|contour|veil/i.test(value) ? "waves" : "particles";
const nameEffectClass = (value: string) => `meow-text-effect-${effectClass(value)}`;
const clickGlyphs: Record<string, string> = { Sparkle: "✦", Heartburst: "♡", Heartbroken: "💔", Starburst: "✦", Confetti: "✦", Lightning: "ϟ", Fireworks: "✧", Petals: "❀", Bubbles: "○", Pixel: "▪", "Particle Fall": "✧" };

const socials = [
  { label: "YouTube", href: "https://www.youtube.com/", icon: Youtube },
  { label: "Discord", href: "https://discord.com/", icon: MessageCircle },
  { label: "Roblox", href: "https://www.roblox.com/", icon: Gamepad2 },
];

type GuestSignature = { id: string; name: string; image: string; at: number; approved: boolean };

function SignaturePad({ onSave }: { onSave: (image: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [inked, setInked] = useState(false);
  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return [(event.clientX - rect.left) * (420 / rect.width), (event.clientY - rect.top) * (150 / rect.height)] as const;
  };
  return <div className="mt-3 space-y-2">
    <canvas ref={canvas} width={420} height={150} className="bio-signature-pad w-full touch-none rounded-xl border border-foreground/15 bg-black/20" aria-label="Khu vực vẽ chữ ký"
      onPointerDown={(event) => { const context = event.currentTarget.getContext("2d"); if (!context) return; drawing.current = true; setInked(true); event.currentTarget.setPointerCapture(event.pointerId); const [x, y] = point(event); context.strokeStyle = "#f4f4f5"; context.lineWidth = 3; context.lineCap = "round"; context.lineJoin = "round"; context.beginPath(); context.moveTo(x, y); }}
      onPointerMove={(event) => { if (!drawing.current) return; const [x, y] = point(event); const context = event.currentTarget.getContext("2d"); context?.lineTo(x, y); context?.stroke(); }}
      onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }} />
    <div className="flex justify-end gap-2">
      <button type="button" className="rounded-lg px-3 py-2 text-xs text-foreground/65 hover:bg-white/5" onClick={() => { canvas.current?.getContext("2d")?.clearRect(0, 0, 420, 150); setInked(false); }}>Xóa</button>
      <button type="button" disabled={!inked} className="rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white disabled:opacity-45" onClick={() => { if (canvas.current && inked) onSave(canvas.current.toDataURL("image/png")); }}>Gửi chữ ký</button>
    </div>
  </div>;
}

const particles = [
  [8, 18, 0], [17, 72, 2.4], [27, 35, 4.8], [38, 84, 1.2], [49, 12, 3.6],
  [61, 77, 5.4], [70, 23, 2], [82, 62, 4.2], [91, 29, 0.8], [95, 86, 3],
] as const;

function PublicBio() {
  const { username } = Route.useParams();
  const [profile] = useMeowProfile();
  const [previewMode, setPreviewMode] = useState(false);
  const [previewDesktop, setPreviewDesktop] = useState(false);
  const mine = profile.u === username || previewMode;
  const [custom, setCustom] = useState<CustomizeState>(defaultCustomize);
  const name = mine ? custom.displayName || profile.t || username : username;
  const quote = mine ? custom.bio || profile.b || "Giữ những điều nhỏ bé làm mình hạnh phúc." : "Giữ những điều nhỏ bé làm mình hạnh phúc.";
  const [entered, setEntered] = useState(false);
  const [liked, setLiked] = useState(false);
  const [views, setViews] = useState(0);
  const [badges, setBadges] = useState<string[]>([]);
  const [couple, setCouple] = useState<{ on: boolean; partner: string; note: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [clock, setClock] = useState("00:00:00");
  const audio = useRef<HTMLAudioElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const bioPage = useRef<HTMLElement>(null);
  const bioContent = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState("");
  const [clickBurst, setClickBurst] = useState<{ x: number; y: number; id: number } | null>(null);
  const [cursorPoint, setCursorPoint] = useState<{ x: number; y: number; id: number } | null>(null);
  const [track, setTrack] = useState("Giai điệu của bạn");
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [guestMessage, setGuestMessage] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const [guestSignatures, setGuestSignatures] = useState<GuestSignature[]>([]);
  const [signatureName, setSignatureName] = useState("");
  const [signatureWriteOpen, setSignatureWriteOpen] = useState(false);

  useLayoutEffect(() => {
    const page = bioPage.current;
    const content = bioContent.current;
    if (!page || !content) return;

    const fitContent = () => {
      const pageRect = page.getBoundingClientRect();
      const header = page.querySelector<HTMLElement>(".bio-top-actions-bar");
      const footer = page.querySelector<HTMLElement>(".bio-footer-mark");
      const headerBottom = header?.getBoundingClientRect().bottom ?? pageRect.top + 64;
      const footerTop = footer?.getBoundingClientRect().top ?? pageRect.bottom - 38;
      const available = Math.max(120, footerTop - headerBottom - 24);

      const previousZoom = content.style.zoom;
      content.style.zoom = "1";
      const naturalHeight = content.getBoundingClientRect().height;
      content.style.zoom = previousZoom;

      const fit = Math.max(0.32, Math.min(1, available / Math.max(1, naturalHeight)));
      const nextZoom = fit.toFixed(3);
      if (content.style.zoom !== nextZoom) content.style.zoom = nextZoom;
    };

    fitContent();
    const observer = new ResizeObserver(fitContent);
    observer.observe(page);
    observer.observe(content);
    window.addEventListener("resize", fitContent);
    void document.fonts?.ready.then(fitContent);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fitContent);
    };
  }, [custom, guestSignatures.length, mine, name, previewDesktop, quote]);

  useEffect(() => {
    try {
      const isPreview = new URLSearchParams(window.location.search).get("preview") === "1";
      const isDesktopPreview = new URLSearchParams(window.location.search).get("device") === "desktop";
      const showEntryScreen = new URLSearchParams(window.location.search).get("entry") === "1";
      setPreviewMode(isPreview);
      setPreviewDesktop(isPreview && isDesktopPreview);
      if (isPreview) setEntered(!showEntryScreen);
      setLiked(localStorage.getItem(`meow_like_${username}`) === "1");
      const viewed = sessionStorage.getItem(`meow_viewed_${username}`) === "1";
      const current = Number(localStorage.getItem(`meow_views_${username}`) || "0");
      const next = viewed ? current : current + 1;
      if (!viewed && !isPreview) {
        localStorage.setItem(`meow_views_${username}`, String(next));
        sessionStorage.setItem(`meow_viewed_${username}`, "1");
      }
      setViews(isPreview ? current : next);
      const savedMessages = JSON.parse(localStorage.getItem(`meow_public_messages_${username}`) || "[]") as unknown;
      if (Array.isArray(savedMessages)) setMessages(savedMessages.filter((v): v is string => typeof v === "string").slice(0, 20));
      const savedSignatures = JSON.parse(localStorage.getItem(`meow_guest_signatures_${username}`) || "[]") as unknown;
      if (Array.isArray(savedSignatures)) setGuestSignatures(savedSignatures.filter((value): value is GuestSignature => Boolean(value && typeof value === "object" && "id" in value && "name" in value && "image" in value && "approved" in value)).slice(0, 100));
      if (mine) {
        setCustom(readCustomize());
        const savedCustomize = readCustomize();
        if (savedCustomize.sound) setSource(savedCustomize.sound);
        const raw = JSON.parse(localStorage.getItem("meow_badges_enabled") || "[]") as unknown;
        if (Array.isArray(raw)) setBadges(raw.filter((v): v is string => typeof v === "string"));
        setCouple(JSON.parse(localStorage.getItem("meow_couple") || "null") as { on: boolean; partner: string; note: string } | null);
      }
    } catch {
      setViews(1);
    }
  }, [username, mine]);

  useEffect(() => {
    if (!mine) return;
    const configured = custom.siteTitle.trim() || custom.displayName.trim() || username;
    const title = /\|\s*zyo\.lol$/i.test(configured) ? configured : `${configured} | meow.xyz`;
    document.title = title;
    if (!custom.titleEffect || custom.tabEffect === "Không hiệu ứng") return;

    let position = 0;
    const interval = window.setInterval(() => {
      if (custom.tabEffect === "Cuộn tiêu đề") {
        const track = `${title}   `;
        document.title = `${track.slice(position)}${track.slice(0, position)}`.slice(0, title.length + 3);
        position = (position + 1) % track.length;
        return;
      }
      position = position >= title.length ? 0 : position + 1;
      document.title = `${title.slice(0, position)}${position < title.length ? "▏" : ""}`;
    }, 180);
    return () => window.clearInterval(interval);
  }, [mine, username, custom.displayName, custom.siteTitle, custom.tabEffect, custom.titleEffect]);

  useEffect(() => {
    if (!previewMode) return;
    const receivePreview = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data?.type === "zyo-profile-audio") {
        setMuted(Boolean(event.data.muted));
        return;
      }
      if (event.data?.type === "zyo-profile-replay-entrance") {
        setEntered(false);
        window.requestAnimationFrame(() => setEntered(true));
        return;
      }
      if (event.data?.type === "zyo-profile-preview-entry") {
        setEntered(false);
        window.setTimeout(() => setEntered(true), 1600);
        return;
      }
      if (event.data?.type !== "zyo-profile-preview" || !event.data.customize) return;
      const incoming = event.data.customize as Partial<CustomizeState>;
      setCustom({ ...defaultCustomize, ...incoming, colors: { ...defaultCustomize.colors, ...(incoming.colors ?? {}) } });
    };
    window.addEventListener("message", receivePreview);
    if (window.parent !== window) window.parent.postMessage({ type: "zyo-profile-preview-ready" }, window.location.origin);
    return () => window.removeEventListener("message", receivePreview);
  }, [previewMode]);

  useEffect(() => {
    const update = () => setClock(new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    }).format(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => () => {
    if (source) URL.revokeObjectURL(source);
  }, [source]);

  useEffect(() => {
    if (audio.current) {
      audio.current.volume = volume;
      audio.current.muted = muted;
    }
  }, [volume, source, muted]);

  const toggleAudio = async () => {
    const element = audio.current;
    if (!element || !source) {
      fileInput.current?.click();
      return;
    }
    if (element.paused) {
      try {
        await element.play();
      } catch {
        setPlaying(false);
        toast.error("Trình duyệt chưa cho phép phát bài nhạc này");
      }
    } else {
      element.pause();
    }
  };

  const share = async () => {
    const url = `${window.location.origin}${publicProfilePath(username)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${name} on meow.xyz`, url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        toast.success("Đã sao chép liên kết hồ sơ");
        window.setTimeout(() => setCopied(false), 1800);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error("Chưa thể chia sẻ liên kết");
    }
  };

  const enter = () => {
    setEntered(true);
    if (source && audio.current?.paused) void toggleAudio();
  };

  const saveGuestSignature = (image: string) => {
    let autoApprove = false;
    try {
      const settings = JSON.parse(localStorage.getItem("meow_signatures") || "{}") as { auto?: unknown };
      autoApprove = settings.auto === true;
    } catch { /* use manual approval when local settings are unavailable */ }
    const entry: GuestSignature = { id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now()), name: signatureName.trim() || "Khách", image, at: Date.now(), approved: autoApprove };
    const next = [entry, ...guestSignatures].slice(0, 100);
    try {
      localStorage.setItem(`meow_guest_signatures_${username}`, JSON.stringify(next));
      setGuestSignatures(next);
      setSignatureName("");
      setSignatureWriteOpen(false);
      toast.success(autoApprove ? "Chữ ký đã xuất hiện trên hồ sơ" : "Chữ ký đã gửi, đang chờ duyệt");
    } catch {
      toast.error("Không lưu được chữ ký trong bộ nhớ trình duyệt");
    }
  };

  return (
    <main
      ref={bioPage}
      className={cn("bio-page relative isolate flex min-h-svh flex-col items-center justify-start overflow-x-clip px-4 pb-24 pt-[22svh] text-foreground sm:px-6", previewDesktop && "bio-preview-desktop", mine && (custom.cardGlare || custom.cardEffect === "Glare" || custom.cardEffect === "Glare khi rê chuột") && "meow-card-glare-enabled", mine && (custom.card3d || custom.cardEffect === "3D" || custom.cardEffect === "3D từng mục") && "meow-card-tilt-enabled")}
      style={mine ? { backgroundColor: custom.colors.background, fontFamily: custom.font, "--effect-color": custom.effectColor, ...(custom.cursor ? { cursor: `url("${custom.cursor}"), auto` } : {}) } as React.CSSProperties : undefined}
      onPointerDown={(event) => { if (mine && custom.clickSound) { const clickAudio = new Audio(custom.clickSound); clickAudio.volume = 0.35; void clickAudio.play().catch(() => undefined); } if (mine && custom.clickEffect !== "None") setClickBurst({ x: event.clientX, y: event.clientY, id: Date.now() }); }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--bio-x", `${((event.clientX - rect.left) / rect.width - 0.5) * 12}px`);
        event.currentTarget.style.setProperty("--bio-y", `${((event.clientY - rect.top) / rect.height - 0.5) * 12}px`);
        if (mine && custom.cursorEffect !== "None") setCursorPoint({ x: event.clientX, y: event.clientY, id: Date.now() + Math.random() });
      }}
    >
      <div className={cn("bio-background fixed -inset-8 -z-30", mine && custom.templateTheme && `meow-template-theme-${custom.templateTheme}`)} style={{ transform: custom.parallax ? undefined : "none" }}>
        {mine && custom.wallpaper && (/\.(mp4|webm|mov)(\?|$)/i.test(custom.wallpaper) || custom.wallpaper.startsWith("data:video/")) ? <video src={custom.wallpaper} autoPlay loop muted playsInline className="h-full w-full object-cover" style={{ filter: `brightness(${custom.brightness}%) saturate(${custom.saturation}%)` }} /> : mine && custom.wallpaper ? <img src={custom.wallpaper} alt="Hình nền hồ sơ" className="h-full w-full object-cover" style={{ filter: `brightness(${custom.brightness}%) saturate(${custom.saturation}%)` }} /> : <div className="bio-wallpaper-fallback h-full w-full" aria-label="Nền hồ sơ mặc định" />}
      </div>
      <div className="bio-shade absolute inset-0 -z-20" />
      <div className="bio-vignette absolute inset-0 -z-10" />
      <div className="bio-aurora absolute -z-10" aria-hidden="true" />
      {mine && custom.pageEffect !== "Không" && <div className={`meow-page-effect meow-page-effect-${effectClass(custom.pageEffect)}`} aria-hidden="true" />}
      {mine && custom.motionEffect !== "Không" && <div className={`meow-motion-effect meow-motion-${motionFamily(custom.motionEffect)} effect-${effectClass(custom.motionEffect)}`} aria-hidden="true" />}
      {clickBurst && <span key={clickBurst.id} className={`meow-click-burst meow-click-${effectClass(custom.clickEffect)}`} style={{ left: clickBurst.x, top: clickBurst.y, "--click-color": custom.cursorColor } as React.CSSProperties} onAnimationEnd={() => setClickBurst(null)}>{clickGlyphs[custom.clickEffect] ?? ""}</span>}
      {cursorPoint && mine && custom.cursorEffect !== "None" && <span key={cursorPoint.id} className={`meow-cursor-particle meow-cursor-${effectClass(custom.cursorEffect)}`} style={{ left: cursorPoint.x, top: cursorPoint.y, "--click-color": custom.cursorColor } as React.CSSProperties} aria-hidden="true" />}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {particles.map(([left, top, delay], index) => (
          <span key={index} className="bio-particle" style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }} />
        ))}
        {mine && custom.backgroundEffect !== "Không" && particles.slice(0, 12).map(([left, top, delay], index) => <span key={`effect-${index}`} className={`bio-particle meow-particle-${effectClass(custom.backgroundEffect)}`} style={{ left: `${(left + index * 7) % 100}%`, top: `${(top + index * 11) % 100}%`, animationDelay: `${delay}s`, color: custom.effectColor, "--effect-color": custom.effectColor } as React.CSSProperties} />)}
      </div>

        <div className="bio-top-actions-bar absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 p-4 sm:p-6">
          {(!mine || custom.likes) && <button
          type="button"
          title={liked ? "Bỏ thích" : "Thích hồ sơ"}
          aria-label={liked ? "Bỏ thích" : "Thích hồ sơ"}
          aria-pressed={liked}
          className={cn("bio-icon-button bio-like-button group", liked && "bio-liked")}
          onClick={() => {
            const next = !liked;
            setLiked(next);
            try {
              localStorage.setItem(`meow_like_${username}`, next ? "1" : "0");
            } catch {
              // The visual state still works when browser storage is unavailable.
            }
          }}
        >
          <Heart size={20} className={cn("bio-heart transition-transform group-hover:scale-110", liked && "fill-destructive")} />
        </button>}
        <div className="bio-top-actions flex items-center gap-2">
          <button type="button" className="bio-icon-button" onClick={() => void share()} aria-label="Chia sẻ hồ sơ" title="Chia sẻ hồ sơ">
            {copied ? <Check size={18} className="text-success" /> : <Share2 size={18} />}
          </button>
          <a href="https://meow.xyz/" target="_blank" rel="noreferrer" className="bio-icon-button bio-brand" aria-label="meow.xyz"><MeowLogo size={17} />meow.xyz</a>
        </div>
      </div>

      <div ref={bioContent} className={cn("bio-content flex w-full max-w-[720px] flex-col items-center text-center", mine && `meow-layout-${custom.layout.toLowerCase()}`, mine && custom.infoAlignment === "Hàng" && "meow-info-row", mine && custom.cardAlignment === "Trái" && "meow-card-left", entered && "bio-entered", mine && custom.entranceEffect !== "Soft Rise" && `meow-arrive-${custom.entranceEffect.toLowerCase().replaceAll(" ", "-")}`)} style={mine ? { "--bio-entry-duration": custom.entranceSpeed === "Nhanh" ? "450ms" : custom.entranceSpeed === "Chậm" ? "1400ms" : "850ms" } as React.CSSProperties : undefined}>
        {mine && custom.layout === "Banner" && custom.banner && <img src={custom.banner} alt="Banner hồ sơ" className="bio-layout-banner" />}
        {mine && custom.layout === "Lockscreen" && <div className="bio-lockscreen-clock"><time>{clock.slice(0, 5)}</time><span>{new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(new Date())}</span></div>}
        <div className={cn("bio-avatar-wrap relative grid size-48 place-items-center", mine && custom.discordDecoration && "has-decoration")}>
          {mine && custom.discordDecoration && <><span className="bio-orbit bio-orbit-one" /><span className="bio-orbit bio-orbit-two" /><Sparkles className="bio-spark bio-spark-one" size={21} /><Sparkles className="bio-spark bio-spark-two" size={15} /></>}
          <div className="bio-avatar grid size-36 place-items-center overflow-hidden text-brand-soft" style={{ borderRadius: mine && custom.avatarStyle === "Vuông" ? "0" : mine && custom.avatarStyle === "Bo góc" ? "20%" : "999px", transform: mine ? `rotate(${custom.avatarRotation}deg)` : undefined }}>
            {mine && custom.avatar ? <img src={custom.avatar} alt="Ảnh đại diện" className="h-full w-full object-cover" /> : <MeowLogo size={70} />}
          </div>
        </div>

        <div className="bio-name-row mt-4 flex max-w-full items-center justify-center gap-2">
          <h1 className={`bio-name max-w-full break-words text-[30px] font-bold leading-tight tracking-[-0.035em] sm:text-[34px] ${mine && custom.nameEffect !== "Không" ? nameEffectClass(custom.nameEffect) : ""}`} style={{ color: mine ? custom.colors.name : undefined, "--effect-color": custom.effectColor, textShadow: mine && custom.nameEffect === "Glow" ? `0 0 22px ${custom.colors.name}` : undefined } as React.CSSProperties}>{name}</h1>
          <BadgeCheck size={23} className="bio-verified shrink-0" aria-label="Hồ sơ đã xác minh" />
        </div>
        {(!mine || !custom.hideId) && <p className="bio-handle mt-1 text-xs font-medium tracking-[0.12em] text-foreground/65" style={mine ? { color: custom.colors.tag } : undefined}>@{username}</p>}
        {mine && custom.location && <p className="bio-location mt-2 text-xs text-foreground/65">⌖ {custom.location}</p>}
        {(!mine || custom.intro) && <p className={`bio-quote mt-6 ${mine && custom.expandBio ? "max-w-[610px]" : "max-w-[480px]"} text-balance text-sm font-medium leading-6 text-foreground/90 sm:text-[15px] ${mine && custom.descriptionEffect !== "Không" ? nameEffectClass(custom.descriptionEffect) : ""}`} style={{ color: mine ? custom.colors.description : undefined, "--effect-color": custom.effectColor } as React.CSSProperties}>{quote}</p>}

        <div className={cn("bio-social-row mt-7 flex items-center", mine && custom.largeLinks && "meow-large-links", mine && (custom.linkLayout === "Liên kết dạng hàng" || ["Classic", "Compact", "Banner"].includes(custom.layout)) && "meow-links-row")} style={mine ? { gap: `${custom.socialGap}px` } : { gap: "18px" }} aria-label="Liên kết mạng xã hội">
          {(mine && custom.links.length ? custom.links.map((href) => ({ label: linkLabel(href), href, icon: null })) : socials).map(({ label, href, icon: Icon }) => (
            <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className="bio-social" style={mine ? { color: custom.socialColorMode === "Tùy chỉnh" ? custom.socialColor : undefined, boxShadow: custom.socialGlow ? `0 0 12px ${custom.socialColor}55` : undefined } : undefined}>
              {Icon ? <Icon size={20} /> : <span className="text-xs font-semibold">{label.slice(0, 2)}</span>}
              <span className="bio-social-label">{label}</span>
            </a>
          ))}
        </div>

        <section className="bio-profile-card mt-7 w-full max-w-[570px] p-4 text-left" aria-label="Thông tin hồ sơ">
          <div className="flex items-center gap-3">
            <div className="bio-mini-avatar grid size-11 shrink-0 place-items-center overflow-hidden rounded-full">
              {mine && custom.avatar ? <img src={custom.avatar} alt="" className="h-full w-full object-cover" /> : <MeowLogo size={23} />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate text-sm font-semibold">{name}<BadgeCheck size={13} className="bio-verified shrink-0" /></p>
              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-foreground/60"><Sparkles size={11} />meow.xyz member</p>
              {badges.length > 0 && <div className="mt-1 flex flex-wrap gap-1">{badges.map((badge) => <span key={badge} className="bio-badge-chip"><Sparkles size={10} />{badge}</span>)}</div>}
            </div>
            <span className="bio-live shrink-0"><span />TRỰC TUYẾN</span>
          </div>
          <div className="bio-profile-stats mt-3 grid grid-cols-3 border-t border-foreground/10 pt-3 text-[11px] sm:text-xs">
            {(!mine || custom.likes) && <span className="bio-meta-item"><Heart size={13} />{liked ? 1 : 0}<span className="text-foreground/55"> thích</span></span>}
            {(!mine || !custom.hideViews) && <span className="bio-meta-item"><Eye size={13} />{views}<span className="text-foreground/55"> lượt xem</span></span>}
            <span className="bio-meta-item"><Clock3 size={13} />{clock}</span>
          </div>
        </section>

        {couple?.on && couple.partner && (
          <div className="bio-couple-note mt-5 flex w-full flex-col items-center gap-1.5 px-4 py-3 text-sm">
            <span className="flex items-center gap-2 font-medium">{name}<Heart size={17} className="fill-destructive text-destructive" />{couple.partner}</span>
            {couple.note && <span className="text-xs text-foreground/70">{couple.note}</span>}
          </div>
        )}

        <section className={cn("bio-player mt-4 w-full max-w-[570px] p-2 text-left sm:p-3", playing && "bio-playing")} aria-label="Trình phát nhạc">
          <div className="flex items-center gap-3">
            <div className="bio-cover relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-[12px] sm:size-16">
              {mine && custom.avatar && <img src={custom.avatar} alt="" className="absolute inset-0 h-full w-full object-cover" />}
              <span className="relative grid size-7 place-items-center rounded-full bg-background/55 backdrop-blur-sm"><Music2 size={16} /></span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="min-w-0 flex-1 truncate text-sm font-semibold">{track}</p>
                <span className={cn("bio-eq shrink-0", (playing || mine && custom.audioVisualizer) && "is-active")} style={mine && custom.audioVisualizer ? { color: custom.visualizerColor, "--visualizer-speed": `${Math.max(.2, 1.1 - custom.visualizerSensitivity / 100)}s` } as React.CSSProperties : undefined} aria-hidden="true"><i /><i /><i /></span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-foreground/60">{source ? "Nhạc từ thiết bị của bạn" : "Chọn một bài hát để bắt đầu"}</p>
              <div className="mt-2 flex items-center gap-2 text-[10px] tabular-nums text-foreground/65">
                <span className="w-7">{timeLabel(position)}</span>
                <input
                  aria-label="Tiến độ bài hát"
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.1}
                  value={position}
                  disabled={!source}
                  className="bio-range min-w-0 flex-1"
                  style={{ "--bio-progress": `${duration ? (position / duration) * 100 : 0}%` } as React.CSSProperties}
                  onChange={(event) => {
                    const time = Number(event.target.value);
                    if (audio.current) audio.current.currentTime = time;
                    setPosition(time);
                  }}
                />
                <span className="w-7 text-right">{timeLabel(duration)}</span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" aria-label="Chọn nhạc" title="Chọn nhạc từ thiết bị" className="bio-player-action hidden sm:grid" onClick={() => fileInput.current?.click()}><Upload size={16} /></button>
              <button type="button" aria-label={playing ? "Tạm dừng" : source ? "Phát nhạc" : "Chọn nhạc để phát"} title={playing ? "Tạm dừng" : source ? "Phát nhạc" : "Chọn nhạc để phát"} className="bio-play" onClick={() => void toggleAudio()}>
                {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" className="translate-x-px" />}
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-foreground/10 pt-2.5">
            <button type="button" className="flex items-center gap-1.5 text-[11px] text-foreground/60 transition-colors hover:text-foreground sm:hidden" onClick={() => fileInput.current?.click()}><Upload size={13} />Chọn nhạc</button>
            <span className="hidden items-center gap-1.5 text-[11px] text-foreground/50 sm:flex"><Link2 size={12} />meow.xyz/{username}</span>
            {custom.volumeControl && <div className="flex items-center gap-2">
              <button type="button" aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"} title={muted ? "Bật âm thanh" : "Tắt âm thanh"} className="bio-player-action" onClick={() => setMuted(!muted)} disabled={!source}>
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
              <input
                aria-label="Âm lượng"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                disabled={!source}
                className="bio-range bio-volume"
                style={{ "--bio-progress": `${(muted ? 0 : volume) * 100}%` } as React.CSSProperties}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setVolume(next);
                  setMuted(next === 0);
                }}
              />
            </div>}
          </div>
        </section>

        {mine && custom.widgets.map((widget, index) => {
          const [kind, identity = ""] = widget.split("|", 2);
          const settings = custom.widgetSettings[widget] ?? {};
          return <section key={`${widget}-${index}`} className="bio-widget-card bio-glass mt-3 flex w-full items-center gap-3 px-4 py-3 text-left" aria-label={`${kind} widget`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/20 text-lg font-bold text-brand-soft">{kind?.startsWith("Discord") ? "◉" : kind?.slice(0, 1)}</span>
            <span className="min-w-0 flex-1"><b className="block truncate text-sm">{kind}</b><small className="mt-1 block truncate text-foreground/60">{identity || "Connected profile"}{typeof settings.idle === "string" && settings.idle ? ` · ${settings.idle}` : ""}</small></span>
            {kind === "Discord Presence" && <span className="bio-live"><span />ONLINE</span>}
          </section>;
        })}

        {mine && custom.signatures && <section className="bio-signature-section bio-glass mt-3 w-full max-w-[570px] p-4 text-left">
          <div className="flex items-center justify-between gap-3"><h2 className="text-sm font-semibold">Chữ ký</h2><span className="text-[11px] text-foreground/55">{guestSignatures.filter((signature) => signature.approved).length} chữ ký</span></div>
          {guestSignatures.some((signature) => signature.approved) ? <div className="mt-3 grid gap-2">{guestSignatures.filter((signature) => signature.approved).slice(0, 3).map((signature) => <div key={signature.id} className="flex items-center gap-3 rounded-lg border border-foreground/10 bg-black/15 px-3 py-2"><img src={signature.image} alt={`Chữ ký của ${signature.name}`} className="h-10 min-w-0 flex-1 object-contain object-left" /><span className="shrink-0 text-xs text-foreground/65">{signature.name}</span></div>)}</div> : <p className="mt-2 text-xs text-foreground/55">Chưa có chữ ký nào được duyệt.</p>}
          {custom.guestSignatures && <button type="button" className="mt-3 rounded-lg border border-foreground/15 px-3 py-2 text-xs font-medium transition-colors hover:bg-white/5" aria-expanded={signatureWriteOpen} onClick={() => setSignatureWriteOpen((open) => !open)}>{signatureWriteOpen ? "Đóng bảng ký" : "Để lại chữ ký"}</button>}
          {custom.guestSignatures && signatureWriteOpen && <div className="mt-3 border-t border-foreground/10 pt-3"><label className="block text-xs text-foreground/65">Tên hiển thị<input className="mt-2 h-9 w-full rounded-lg border border-foreground/15 bg-black/20 px-3 text-sm text-foreground outline-none focus:border-brand" value={signatureName} maxLength={32} onChange={(event) => setSignatureName(event.target.value)} placeholder="Tên của bạn" /></label><p className="mt-3 text-xs text-foreground/55">Vẽ chữ ký bằng chuột hoặc ngón tay.</p><SignaturePad onSave={saveGuestSignature} /></div>}
        </section>}

        {mine && (custom.comment || custom.questions) && <div className="bio-guest-section mt-3 grid w-full gap-3">
          <section className="bio-glass w-full p-4 text-left">
            <h2 className="text-sm font-semibold">{custom.questions ? "Leave an anonymous question" : "Leave a comment"}</h2>
            <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); const value = guestMessage.trim(); if (!value) return; const next = [value, ...messages].slice(0, 20); setMessages(next); setGuestMessage(""); try { localStorage.setItem(`meow_public_messages_${username}`, JSON.stringify(next)); } catch { /* keep the message for this visit */ } }}>
              <input className="min-w-0 flex-1 rounded-lg border border-foreground/10 bg-black/20 px-3 py-2 text-xs outline-none placeholder:text-foreground/40" maxLength={240} value={guestMessage} onChange={(event) => setGuestMessage(event.target.value)} placeholder={custom.questions ? "Ask something..." : "Write a message..."} />
              <button className="rounded-lg bg-brand px-3 text-xs font-semibold text-white" type="submit">Send</button>
            </form>
            {messages.slice(0, 3).map((message, index) => <p key={`${index}-${message}`} className="mt-3 border-t border-foreground/10 pt-3 text-xs text-foreground/75">{message}</p>)}
          </section>
        </div>}
      </div>

      <p className="bio-footer-mark absolute inset-x-0 bottom-5 z-10 text-center text-[10px] font-medium uppercase tracking-[0.24em] text-foreground/45">A little corner of meow.xyz</p>

      {!entered && (
        <button type="button" onClick={enter} className={`bio-entry fixed inset-0 z-50 flex h-full w-full cursor-pointer flex-col items-center justify-center rounded-none border-0 px-6 text-center ${mine ? `meow-entry-${effectClass(custom.entryEffect)}` : ""}`} aria-label="Bấm để vào hồ sơ">
          <span className="bio-entry-logo mb-8 grid size-16 place-items-center overflow-hidden rounded-[22px]">{mine && custom.entryIcon ? <img src={custom.entryIcon} alt="" className="size-full object-cover" /> : <MeowLogo size={34} />}</span>
          <span className="bio-entry-title text-xl font-semibold tracking-[-0.02em] sm:text-2xl">{mine ? custom.entryTitle : "click to enter..."}</span>
          <span className="mt-3 text-xs text-foreground/55">{mine && custom.entrySubtitle ? custom.entrySubtitle : `Bước vào không gian của ${name}`}</span>
          <span className="bio-entry-hint mt-10 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-foreground/45"><Volume2 size={13} />Trải nghiệm tốt nhất cùng âm thanh</span>
        </button>
      )}

      <input
        ref={fileInput}
        type="file"
        accept="audio/*"
        aria-label="Tệp nhạc"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          if (source) URL.revokeObjectURL(source);
          setSource(URL.createObjectURL(file));
          setTrack(file.name.replace(/\.[^.]+$/, ""));
          setPosition(0);
          setDuration(0);
          setPlaying(false);
          toast.success("Đã chọn bài hát. Nhấn phát để thưởng thức");
        }}
      />
      <audio
        ref={audio}
        src={source || undefined}
        muted={muted}
        onLoadedMetadata={(event) => {
          const element = event.currentTarget;
          setDuration(Number.isFinite(element.duration) ? element.duration : 0);
          element.volume = volume;
        }}
        onVolumeChange={(event) => {
          if (!event.currentTarget.muted && event.currentTarget.volume !== volume) setVolume(event.currentTarget.volume);
        }}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
    </main>
  );
}
