import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays, Check, ChevronDown, ChevronRight, DollarSign, ExternalLink, Languages, LayoutGrid,
  LogOut, PanelLeft, Pencil, Plus, Search, User, X,
} from "lucide-react";
import { MeowLogo } from "./Logo";
import { ZyoIcon } from "./ZyoIcon";
import { Checkout, type Plan } from "./Checkout";
import { logout, useMeowProfile } from "@/lib/meow-session";
import { readActiveDemoProfile, readDemoProfileLimit, readDemoProfiles, selectActiveDemoProfile } from "@/lib/meow-profiles";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const accountTabs = [
  { label: "Tổng quan", to: "/overview" as const },
  { label: "Phân tích", to: "/analytics" as const },
  { label: "Huy hiệu", to: "/badge" as const },
  { label: "Cài đặt", to: "/setting" as const },
  { label: "Hồ sơ", to: "/profiles" as const },
  { label: "Tên miền", to: "/domains" as const },
];
const accountPaths: string[] = accountTabs.slice(1).map((t) => t.to);
export type ShellTab = { label: string; to?: "/template" | "/couple" | "/signatures" | "/customize" | "/metadata" | "/link" | "/sections" | "/widget" | "/questions" | "/comments" };
export const customizeTabs: ShellTab[] = [
  { label: "Tùy chỉnh", to: "/customize" }, { label: "Metadata", to: "/metadata" }, { label: "Mạng xã hội", to: "/link" }, { label: "Bố cục", to: "/sections" }, { label: "Widget", to: "/widget" },
  { label: "Template", to: "/template" }, { label: "Tiện ích thêm" },
];
const utilityTabs = [
  { label: "Couple", to: "/couple" as const }, { label: "Chữ ký", to: "/signatures" as const },
  { label: "Hỏi đáp", to: "/questions" as const }, { label: "Bình luận", to: "/comments" as const },
];
const utilityPaths = utilityTabs.map((tab) => tab.to);
const extraPaths = ["/customize", "/metadata", "/link", "/sections", "/widget", "/add-widget", "/couple", "/signatures", "/questions", "/comments"];
const unseenTabs: string[] = [];
const holidayFlakes = [
  [5, 0, 10, 9], [11, 4.2, 13, 7], [18, 2.5, 11, 10], [26, 7, 14, 8], [32, 1.4, 12, 9], [39, 5.7, 15, 7],
  [46, 3.1, 12, 10], [54, 8, 14, 8], [61, 1.9, 11, 7], [68, 6.2, 15, 9], [75, 3.7, 13, 8], [82, 0.8, 12, 10],
  [89, 5.1, 14, 7], [96, 2.1, 13, 9], [22, 9, 16, 6], [73, 9.8, 17, 6],
] as const;

function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  return (
    <span
      className="grid shrink-0 place-items-center rounded-full bg-bar font-semibold text-brand-soft"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      aria-hidden="true"
    >
      {(name[0] ?? "M").toUpperCase()}
    </span>
  );
}

function Sidebar({ user, onClose, onBuy }: { user: string; onClose?: () => void; onBuy: (p: Plan) => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(accountPaths.includes(path));
  const [customOpen, setCustomOpen] = useState(extraPaths.includes(path));
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [demoProfiles, setDemoProfiles] = useState(readDemoProfiles);
  const [activeProfileId, setActiveProfileId] = useState(readActiveDemoProfile);
  const [profileLimit, setProfileLimit] = useState(readDemoProfileLimit);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [profile] = useMeowProfile();
  const profileHandle = profile.u || "username";
  const searchItems = [
    { label: "Tổng quan", to: "/overview" }, { label: "Phân tích", to: "/analytics" }, { label: "Huy hiệu", to: "/badge" },
    { label: "Cài đặt", to: "/setting" }, { label: "Hồ sơ", to: "/profiles" }, { label: "Tên miền", to: "/domains" },
    { label: "Tùy chỉnh", to: "/customize" }, { label: "Metadata", to: "/metadata" }, { label: "Mạng xã hội", to: "/link" },
    { label: "Bố cục", to: "/sections" }, { label: "Widget", to: "/widget" }, { label: "Template", to: "/template" },
    { label: "Couple", to: "/couple" }, { label: "Chữ ký", to: "/signatures" }, { label: "Hỏi đáp", to: "/questions" }, { label: "Bình luận", to: "/comments" }, { label: "Image Host", to: "/image-host" },
  ] as const;
  const matchingSearchItems = searchItems.filter((item) => item.label.toLowerCase().includes(searchQuery.trim().toLowerCase()));

  useEffect(() => {
    const syncProfiles = () => { setDemoProfiles(readDemoProfiles()); setProfileLimit(readDemoProfileLimit()); };
    const syncActive = () => setActiveProfileId(readActiveDemoProfile());
    const openProfileMenu = () => setProfileMenuOpen(true);
    window.addEventListener("zyo-demo-profiles-change", syncProfiles);
    window.addEventListener("zyo-demo-profile-change", syncActive);
    window.addEventListener("zyo-open-profile-menu", openProfileMenu);
    return () => { window.removeEventListener("zyo-demo-profiles-change", syncProfiles); window.removeEventListener("zyo-demo-profile-change", syncActive); window.removeEventListener("zyo-open-profile-menu", openProfileMenu); };
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault(); setSearchOpen(true); searchRef.current?.focus();
      }
      if (event.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);
  const item = "zyo-nav-item relative flex min-h-[40px] items-center gap-3 rounded-[9px] px-3 py-2 text-[14px] font-medium text-foreground/85 hover:bg-secondary";

  return (
    <div className="relative flex h-full flex-col gap-3 p-3">
      <div className="flex items-center justify-between px-2 py-1">
        <Link to="/overview" className="zyo-brand">
          <MeowLogo size={26} /><span className="zyo-brand-word">zyo.<b>lol</b></span><span className="zyo-brand-holiday" aria-hidden="true">☃️ 🎄</span>
        </Link>
        {onClose && (
          <button onClick={onClose} aria-label="Đóng menu" className="rounded-md p-1 hover:bg-secondary">
            <X size={18} />
          </button>
        )}
      </div>
      <div className="relative flex gap-2">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-[10px] border border-input bg-background px-3 text-sm text-muted-foreground">
          <Search size={15} className="shrink-0" />
          <input ref={searchRef} value={searchQuery} onFocus={() => setSearchOpen(true)} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Tìm kiếm" className="min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-muted-foreground" />
          <kbd className="rounded border border-input px-1.5 text-xs">/</kbd>
        </label>
        <button onClick={() => setProfileMenuOpen((open) => !open)} aria-label="Chuyển hồ sơ" aria-expanded={profileMenuOpen} className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-input hover:bg-secondary"><User size={16} /></button>
        {searchOpen && <div className="absolute left-0 right-12 top-11 z-30 max-h-[65vh] overflow-y-auto rounded-[12px] border border-border bg-popover p-1.5 shadow-2xl">
          <p className="px-2 py-1.5 text-[10px] font-semibold uppercase text-muted-foreground">Đi đến</p>
          {matchingSearchItems.length ? matchingSearchItems.map((item) => <Link key={item.to} to={item.to} onClick={() => { setSearchOpen(false); setSearchQuery(""); }} className="flex h-9 items-center justify-between rounded-[8px] px-2.5 text-xs hover:bg-secondary">{item.label}<ChevronRight size={13} className="text-muted-foreground"/></Link>) : <p className="px-2.5 py-3 text-xs text-muted-foreground">Không tìm thấy mục phù hợp</p>}
        </div>}
      </div>

      <nav className="sidebar-scroll flex flex-1 flex-col gap-1 overflow-y-auto">
        <Link to="/overview" className={cn(item, path === "/overview" && "zyo-nav-item-active")}>
          <ZyoIcon name="overview" size={17} /> Tổng quan
        </Link>
        <button className={cn(item, "justify-between", accountPaths.includes(path) && "zyo-nav-item-active")} onClick={() => setAccountOpen((o) => !o)} aria-expanded={accountOpen}>
          <span className="flex items-center gap-3"><ZyoIcon name="user" size={18} /> Tài khoản</span>
          <ChevronDown size={15} className={cn("transition-transform", accountOpen && "rotate-180")} />
        </button>
        {accountOpen && (
          <div className="ml-6 flex flex-col gap-0.5 border-l border-input pl-2">
            {accountTabs.slice(1).map((t) => (
              <Link key={t.to} to={t.to} className={cn("rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground", path === t.to && "border border-input bg-secondary text-foreground")}>
                {t.label}
              </Link>
            ))}
            {unseenTabs.map((t) => (
              <span key={t} className="cursor-not-allowed px-3 py-1.5 text-sm text-muted-foreground/60" title="Chưa có">{t}</span>
            ))}
          </div>
        )}
        <button className={cn(item, "justify-between", extraPaths.includes(path) && "zyo-nav-item-active")} onClick={() => setCustomOpen((o) => !o)} aria-expanded={customOpen}>
          <span className="flex items-center gap-3"><ZyoIcon name="monitor" size={18} /> Tùy chỉnh</span>
          <ChevronDown size={15} className={cn("transition-transform", customOpen && "rotate-180")} />
        </button>
        {customOpen && (
          <div className="ml-6 flex flex-col gap-0.5 border-l border-input pl-2">
            {customizeTabs.slice(0, 5).map((t) => (
              <Link key={t.label} to={t.to!} className={cn("rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground", path === t.to && "border border-input bg-secondary text-foreground")}>{t.label}</Link>
            ))}
            <span className="px-3 pt-1.5 text-sm text-foreground/85">Tiện ích thêm</span>
            {([["Couple", "/couple"], ["Chữ ký", "/signatures"], ["Hỏi đáp", "/questions"], ["Bình luận", "/comments"]] as const).map(([l, to]) => (
              <Link key={to} to={to} className={cn("ml-3 rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground", path === to && "border border-input bg-secondary text-foreground")}>{l}</Link>
            ))}
          </div>
        )}
        <Link to="/template" className={cn(item, path === "/template" && "zyo-nav-item-active")}><ZyoIcon name="template" size={18} /> Template</Link>
        <button className={item} onClick={() => onBuy("premium")}><ZyoIcon name="premium" size={18} /> Premium</button>
        <Link to="/image-host" className={cn(item, path === "/image-host" && "zyo-nav-item-active")}><ZyoIcon name="image" size={18} /> Image Host</Link>
      </nav>

      <a href="https://zyhost.dev/?utm_source=zyo&utm_medium=panel" target="_blank" rel="noreferrer" className="zyo-partner zyhost-partner">
        <img src="https://zyo.lol/template/img/zyhost.svg" alt="" width={24} height={24} /><span className="min-w-0 flex-1"><b className="block text-xs">Zyhost</b><small className="block truncate text-[10px] text-muted-foreground">Hosting cho bot và web</small></span><ExternalLink size={13} className="text-muted-foreground" />
      </a>
      <a href="https://discord.gg/wngQtH9DW" target="_blank" rel="noreferrer" className="zyo-partner">
        <MeowLogo size={30} /><span className="min-w-0 flex-1"><b className="block truncate text-xs">meow.xyz | uoc down</b><small className="block truncate text-[10px] text-muted-foreground">2.6K online · 8.6K members</small></span><ChevronRight size={14} className="text-muted-foreground" />
      </a>
      <div className="relative">
        <button onClick={() => setLanguageMenuOpen((open) => !open)} aria-expanded={languageMenuOpen} className="flex h-10 w-full items-center gap-2 rounded-[12px] border border-border bg-card px-3 text-left text-xs font-semibold hover:bg-secondary"><Languages size={15} className="text-muted-foreground"/><span className="flex-1">Tiếng Việt</span><ChevronDown size={14} className="text-muted-foreground"/></button>
        {languageMenuOpen && <div className="absolute bottom-11 left-0 right-0 z-20 rounded-[11px] border border-border bg-popover p-1 shadow-xl"><button onClick={() => setLanguageMenuOpen(false)} className="flex w-full items-center justify-between rounded-lg bg-secondary px-3 py-2 text-xs">Tiếng Việt<span>✓</span></button><span className="flex items-center justify-between px-3 py-2 text-xs text-muted-foreground">English<small>Sắp có</small></span></div>}
      </div>
      <div className="grid grid-cols-[1fr_42px_42px] gap-1.5">
        <Link to="/u/$username" params={{ username: profileHandle }} className="flex h-10 items-center justify-center gap-2 rounded-[11px] border border-border bg-card text-xs font-semibold hover:bg-secondary"><ExternalLink size={13}/>View Profile</Link>
        <Link to="/profiles" aria-label="Quản lý hồ sơ" title="Quản lý hồ sơ" className="grid h-10 place-items-center rounded-[11px] border border-border bg-card hover:bg-secondary"><CalendarDays size={15}/></Link>
        <button onClick={() => onBuy("premium")} aria-label="Premium" title="Premium" className="grid h-10 place-items-center rounded-[11px] border border-border bg-card hover:bg-secondary"><DollarSign size={15}/></button>
      </div>

      <div className="flex items-center gap-3 rounded-[14px] border border-border bg-card p-3">
        <Avatar name={user} size={36} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user}</p>
          <p className="text-xs text-muted-foreground">Bản demo</p>
        </div>
        <button
          aria-label="Đăng xuất"
          className="rounded-md p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          onClick={() => { logout(); navigate({ to: "/login" }); }}
        >
          <LogOut size={18} />
        </button>
      </div>
      {profileMenuOpen && <>
        <button aria-label="Đóng menu hồ sơ" onClick={() => setProfileMenuOpen(false)} className="fixed inset-0 z-40 cursor-default bg-black/35 backdrop-blur-[2px]" />
        <section className="absolute left-3 right-3 top-[88px] z-50 rounded-[14px] border border-border bg-popover p-2 shadow-2xl">
          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Đổi hồ sơ</p>
          <div className="space-y-1">
            {demoProfiles.map((item) => <div key={item.id} className={`flex h-9 items-center gap-2 rounded-[9px] border px-2 text-xs ${activeProfileId === item.id ? "border-primary bg-secondary font-semibold" : "border-transparent hover:bg-secondary"}`}>
              <button onClick={() => { setActiveProfileId(item.id); selectActiveDemoProfile(item.id); setProfileMenuOpen(false); toast.success(`Đang dùng ${item.name}`); }} className="flex min-w-0 flex-1 items-center gap-2 text-left"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-bar text-brand-soft">{item.name[0]?.toUpperCase() ?? "U"}</span><span className="min-w-0 flex-1 truncate">{item.name}</span>{item.primary && <small className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[9px] text-amber-400">Chính</small>}{activeProfileId === item.id && <Check size={14} className="text-primary"/>}</button>
              <Link to="/profiles" onClick={() => setProfileMenuOpen(false)} aria-label={`Sửa ${item.name}`} className="grid size-6 shrink-0 place-items-center text-muted-foreground hover:text-foreground"><Pencil size={13}/></Link>
            </div>)}
          </div>
          <Link to="/profiles" onClick={() => setProfileMenuOpen(false)} className="mt-1 flex h-9 items-center gap-2 rounded-[9px] px-2 text-xs hover:bg-secondary"><Plus size={14}/>Tạo hồ sơ</Link>
          <Link to="/profiles" onClick={() => setProfileMenuOpen(false)} className="flex h-9 items-center gap-2 rounded-[9px] px-2 text-xs hover:bg-secondary"><LayoutGrid size={14}/>Quản lý hồ sơ</Link>
          <div className="mt-1 flex items-center justify-between border-t border-border px-2 pt-2 text-[11px] text-muted-foreground"><span>{demoProfiles.length} / {profileLimit} hồ sơ</span><Link to="/profiles" onClick={() => setProfileMenuOpen(false)} className="font-semibold text-brand-soft">Mua slot</Link></div>
        </section>
      </>}
    </div>
  );
}

export function DashboardShell({ user, crumbs, subtitle, children, title = "Tài khoản", tabs, compactSidebar = false, preview }: { user: string; crumbs: string[]; subtitle: string; children: ReactNode; title?: string; tabs?: ShellTab[]; compactSidebar?: boolean; preview?: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [utilitiesOpen, setUtilitiesOpen] = useState(false);
  const [utilitiesPosition, setUtilitiesPosition] = useState<{ left: number; top: number } | null>(null);
  const utilitiesRef = useRef<HTMLDivElement>(null);
  const utilitiesMenuRef = useRef<HTMLDivElement>(null);
  const [profileLabel, setProfileLabel] = useState(() => readDemoProfiles().find((item) => item.id === readActiveDemoProfile())?.name ?? "Hồ sơ gốc");
  useEffect(() => {
    const sync = () => setProfileLabel(readDemoProfiles().find((item) => item.id === readActiveDemoProfile())?.name ?? "Hồ sơ gốc");
    const openPremium = () => setPlan("premium");
    window.addEventListener("zyo-demo-profiles-change", sync);
    window.addEventListener("zyo-demo-profile-change", sync);
    window.addEventListener("zyo-open-premium-modal", openPremium);
    return () => { window.removeEventListener("zyo-demo-profiles-change", sync); window.removeEventListener("zyo-demo-profile-change", sync); window.removeEventListener("zyo-open-premium-modal", openPremium); };
  }, []);
  useEffect(() => {
    setUtilitiesOpen(false);
  }, [path]);
  useEffect(() => {
    if (!utilitiesOpen) return;
    const dismiss = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!utilitiesRef.current?.contains(target) && !utilitiesMenuRef.current?.contains(target)) setUtilitiesOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setUtilitiesOpen(false);
    };
    const closeOnScrollOrResize = () => setUtilitiesOpen(false);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", closeOnScrollOrResize, true);
    window.addEventListener("resize", closeOnScrollOrResize);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("scroll", closeOnScrollOrResize, true);
      window.removeEventListener("resize", closeOnScrollOrResize);
    };
  }, [utilitiesOpen]);
  const toggleUtilities = () => {
    if (utilitiesOpen) {
      setUtilitiesOpen(false);
      return;
    }
    const rect = utilitiesRef.current?.getBoundingClientRect();
    if (rect) setUtilitiesPosition({ left: Math.min(rect.left, window.innerWidth - 184), top: rect.bottom + 7 });
    setUtilitiesOpen(true);
  };

  return (
    <div className={cn("flex min-h-screen bg-background text-foreground", preview && "zyo-preview-shell")}>
      <div className="zyo-seasonal-snow" aria-hidden="true">{holidayFlakes.map(([left, delay, duration, size], index) => <span key={index} style={{ left: `${left}%`, animationDelay: `${delay}s`, animationDuration: `${duration}s`, fontSize: `${size}px` }}>❄</span>)}</div>
      <aside id="zyo-sidebar-desktop" inert={!sidebarVisible} aria-hidden={!sidebarVisible} className={cn("zyo-sidebar-rail sticky top-0 z-50 hidden h-screen shrink-0 lg:block", !sidebarVisible && "is-collapsed")}>
        <Sidebar user={user} onBuy={setPlan} />
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-black/60" aria-label="Đóng menu" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-[270px] border-r border-border bg-background"><Sidebar user={user} onBuy={setPlan} onClose={() => setMobileOpen(false)} /></aside>
        </div>
      )}
      <main className={cn("min-w-0 flex-1 border-border lg:my-0 lg:rounded-l-[14px] lg:border", preview && "zyo-has-preview")}>
        <header className="flex h-[70px] items-center gap-4 border-b border-border px-4 sm:px-6">
          <button type="button" className="zyo-sidebar-toggle" aria-controls="zyo-sidebar-desktop" aria-label={sidebarVisible ? "Thu gọn thanh bên" : "Mở thanh bên"} title={sidebarVisible ? "Thu gọn thanh bên" : "Mở thanh bên"} onClick={() => { if (window.matchMedia("(min-width: 1024px)").matches) setSidebarVisible((visible) => !visible); else setMobileOpen(true); }}>
            <PanelLeft size={18} className={cn("zyo-sidebar-icon", !sidebarVisible && "is-collapsed")} />
          </button>
          <span className="hidden h-6 w-px bg-input sm:block" />
          <nav className="flex min-w-0 items-center gap-2 text-sm">
            <button type="button" onClick={() => window.dispatchEvent(new Event("zyo-open-profile-menu"))} className="hidden items-center gap-2 rounded-md px-1 py-1 font-medium hover:bg-secondary sm:flex"><Avatar name={user} size={22} /> {profileLabel} <ChevronDown size={13} className="text-muted-foreground" /></button>
            {crumbs.map((c, i) => (
              <span key={c} className={cn("flex items-center gap-2 truncate", i === crumbs.length - 1 ? "font-semibold" : "text-muted-foreground")}>
                <ChevronRight size={14} className="shrink-0 text-muted-foreground" /> {c}
              </span>
            ))}
          </nav>
        </header>
        <div className={`px-4 py-6 sm:px-6 ${preview ? "zyo-dashboard-preview-layout grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,42%)]" : ""}`}>
          <div className={preview ? "zyo-preview-editor min-w-0" : "min-w-0"}>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="zyo-dashboard-tabs mt-6 flex gap-1 overflow-x-auto border-b border-border pb-3">
            {tabs ? tabs.map((t) => t.to ? (
              <Link key={t.label} to={t.to} className={cn("zyo-top-tab", path === t.to && "is-active")}>{t.label}</Link>
            ) : t.label === "Tiện ích thêm" ? (
              <Fragment key={t.label}>
                <div ref={utilitiesRef} className="zyo-top-menu-wrap">
                  <button type="button" className={cn("zyo-top-tab zyo-top-menu-trigger", utilityPaths.includes(path as typeof utilityPaths[number]) && "is-active")} aria-haspopup="menu" aria-expanded={utilitiesOpen} onClick={toggleUtilities}>
                    Tiện ích thêm <ChevronDown size={13} className={cn("transition-transform duration-200", utilitiesOpen && "rotate-180")} />
                  </button>
                </div>
                {utilitiesOpen && utilitiesPosition && createPortal(<div ref={utilitiesMenuRef} className="zyo-top-menu" role="menu" style={{ left: utilitiesPosition.left, top: utilitiesPosition.top }}>{utilityTabs.map((item) => <Link key={item.to} to={item.to} role="menuitem" className={cn("zyo-top-menu-item", path === item.to && "is-active")} onClick={() => setUtilitiesOpen(false)}>{item.label}</Link>)}</div>, document.body)}
              </Fragment>
            ) : (
              <span key={t.label} className="shrink-0 cursor-not-allowed px-3.5 py-1.5 text-sm font-medium text-muted-foreground/60">{t.label}</span>
            )) : accountTabs.map((t) => (
              <Link key={t.to} to={t.to} className={cn("zyo-top-tab", path === t.to && "is-active")}>
                {t.label}
              </Link>
            ))}
            {unseenTabs.map((t) => (
              <span key={t} className="shrink-0 cursor-not-allowed px-3.5 py-1.5 text-sm font-medium text-muted-foreground/60">{t}</span>
            ))}
          </div>
          <div className="mt-6">{children}</div>
          </div>
          {preview && <aside className="-mt-6 hidden min-w-0 lg:block">{preview}</aside>}
        </div>
      </main>
      <Checkout plan={plan} user={user} onClose={() => setPlan(null)} />
    </div>
  );
}

export { ExternalLink };
