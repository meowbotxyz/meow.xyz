import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowDownUp, Check, Clock3, Eye, Link2, List, Plus, Search, Star, User } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, customizeTabs } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { cn } from "@/lib/utils";
import { Btn } from "@/components/meow/StatCard";
import { readCustomize, saveCustomize, type CustomizeState } from "@/lib/meow-customize";

export const Route = createFileRoute("/template")({
  head: () => ({ meta: [
    { title: "Template • meow.xyz" }, { name: "description", content: "Browse, preview, save, and apply profile templates." },
    { property: "og:title", content: "Templates • meow.xyz" }, { property: "og:description", content: "Find a profile style that feels like you." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: () => <RequireUser>{(u) => <TemplatePage user={u} />}</RequireUser>,
});

type TemplateItem = { id: number; name: string; by: string; tag: string; uses: number; stars: number; official: boolean; mine: boolean; image: string; theme: string; state?: Partial<CustomizeState>; isPublic?: boolean };
const officialTemplates: TemplateItem[] = [
  { id: 110, name: "yeu em trong mo", by: "@xzzyrroe", tag: "cute", uses: 5625, stars: 411, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_9403c7eb501b.png", theme: "rose" },
  { id: 461, name: "Light mordern layout style", by: "@eimted", tag: "modern", uses: 1260, stars: 170, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_9d4a291f7c78.png", theme: "light" },
  { id: 169, name: "tdwt", by: "@TdwtZzz", tag: "dark", uses: 3296, stars: 220, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_f7af4f2584d3.png", theme: "dark" },
  { id: 1, name: "Dark mordern layout style", by: "@brokenheart", tag: "mordern · dark · 2025 · trending", uses: 6660, stars: 490, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_6db780dd78cb.png", theme: "midnight" },
  { id: 295, name: "zzz", by: "@r9g4", tag: "dark", uses: 1110, stars: 171, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_3ceb43802841.png", theme: "blue" },
  { id: 572, name: "nayxi", by: "@nxi", tag: "pink", uses: 1418, stars: 295, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_3e1af531c14d.webp", theme: "pink" },
  { id: 166, name: "chilin - slowed music - basic style", by: "@2", tag: "basic · 2025 · modern · chill", uses: 1248, stars: 168, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_dd9612c95b19.png", theme: "chill" },
  { id: 69, name: "chillax", by: "@wie", tag: "chill", uses: 3995, stars: 300, official: false, mine: false, image: "https://r2.meow.xyz/templatePreview_27941ecf9be8.PNG", theme: "ocean" },
  { id: 225, name: "nexo", by: "@nexo", tag: "chill", uses: 3009, stars: 284, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_ecb193810184.png", theme: "violet" },
  { id: 3054, name: "Pink Rays", by: "@wowie", tag: "pink · rays · soft", uses: 55, stars: 4, official: true, mine: false, image: "https://r2.zyo.lol/official_preview_pink-rays_38391430.webp", theme: "pink" },
  { id: 1428, name: "meozzz", by: "@swgmew", tag: "sau", uses: 150, stars: 53, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_710864406349.webp", theme: "dark" },
  { id: 1458, name: "Black & White", by: "@.s4d_", tag: "Moon", uses: 146, stars: 42, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_7a68face6b46.webp", theme: "dark" },
  { id: 10, name: ".", by: "@1.1", tag: ".", uses: 1718, stars: 141, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_8d7ceaff015f.jpg", theme: "dark" },
  { id: 228, name: "babyboo", by: "@gone.3u", tag: "tphuong", uses: 1476, stars: 216, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_9e79f43eb02c.png", theme: "rose" },
  { id: 2968, name: "meoz", by: "@ThyenKyw", tag: "dark · cute", uses: 31, stars: 9, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_abb86ece0c10.webp", theme: "dark" },
  { id: 3055, name: "Silk Mono", by: "@wowie", tag: "mono · silk · minimal", uses: 38, stars: 0, official: true, mine: false, image: "https://r2.zyo.lol/official_preview_silk-mono_a86f182e.webp", theme: "light" },
  { id: 2339, name: "ez", by: "@ywngz_", tag: "dark zzz", uses: 67, stars: 15, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_a98714cd3af3.webp", theme: "midnight" },
  { id: 2835, name: "@trandat", by: "@trandat", tag: "base", uses: 34, stars: 12, official: false, mine: false, image: "https://r2.zyo.lol/templatePreview_0ac7d04ef6d3.webp", theme: "blue" },
];
const filters = [["all", "Tất cả mẫu", List], ["official", "Chính thức", Check], ["mine", "Mẫu của tôi", User], ["fav", "Yêu thích", Star]] as const;
const applyGroups = [["media", "Media"], ["appearance", "Giao diện"], ["layout", "Bố cục"], ["components", "Thành phần"]] as const;
const themes: Record<string, { accent: string; background: string; description: string; layout: string; nameEffect: string; backgroundEffect: string; font: string }> = {
  rose: { accent: "#ef8dbb", background: "#100910", description: "#e2c4d7", layout: "Banner", nameEffect: "Glow", backgroundEffect: "Hearts", font: "Poppins" },
  light: { accent: "#a9dcf5", background: "#10131a", description: "#d4e3ee", layout: "Classic", nameEffect: "Không", backgroundEffect: "Không", font: "Inter" },
  dark: { accent: "#9d9dba", background: "#08090c", description: "#c2c2d1", layout: "Stack", nameEffect: "Wave", backgroundEffect: "Starfield", font: "Outfit" },
  midnight: { accent: "#839fff", background: "#080a12", description: "#c1c9e2", layout: "Grid", nameEffect: "Glow", backgroundEffect: "Starfield", font: "Be Vietnam Pro" },
  blue: { accent: "#84baff", background: "#080d16", description: "#c5d8ed", layout: "Compact", nameEffect: "Không", backgroundEffect: "Rain", font: "Inter" },
  pink: { accent: "#ff94d1", background: "#150a14", description: "#f2c8e0", layout: "Chat", nameEffect: "Rainbow", backgroundEffect: "Hearts", font: "Poppins" },
  chill: { accent: "#99d9c1", background: "#0b1312", description: "#c6ded5", layout: "Classic", nameEffect: "Wave", backgroundEffect: "Fireflies", font: "Outfit" },
  ocean: { accent: "#79c9ed", background: "#081219", description: "#c2dbe6", layout: "Grid", nameEffect: "Không", backgroundEffect: "Wave", font: "Inter" },
  violet: { accent: "#b096ff", background: "#0e0a16", description: "#d3c7ed", layout: "Banner", nameEffect: "Glow", backgroundEffect: "Starfield", font: "Be Vietnam Pro" },
};
const groupKeys: Record<(typeof applyGroups)[number][0], (keyof CustomizeState)[]> = {
  media: ["avatar", "wallpaper", "banner", "cursor", "avatarStyle", "avatarRotation", "brightness", "saturation", "parallax"],
  appearance: ["colors", "font", "socialColorMode", "socialColor", "socialGlow", "socialGap", "linkLayout", "backgroundEffect", "pageEffect", "motionEffect", "effectColor", "nameEffect", "descriptionEffect", "cardEffect", "cardGlare", "card3d", "cursorEffect", "clickEffect", "cursorColor", "glow", "blur", "radius"],
  layout: ["layout", "sections", "intro", "expandBio", "largeLinks", "cardAlignment", "infoAlignment"],
  components: ["sound", "clickSound", "videoAudio", "audioVisualizer", "visualizerColor", "visualizerSensitivity", "visualizerItems", "widgets", "widgetSettings", "entryTitle", "entrySubtitle", "entryIcon", "entryEffect", "entranceEffect", "entranceSpeed", "guestSignatures", "signatureStyle", "asciiStyle", "asciiEyes", "siteTitle", "favicon", "tabEffect", "embedImage", "embed", "embedSize", "likes", "comment", "questions", "anonymousQuestions", "signatures", "titleEffect", "volumeControl", "hideViews", "hideId", "discordAvatar", "discordDecoration", "links", "items", "autoComments", "widgetButtonColor", "widgetUsername", "widgetPlatformAvatar", "widgetIconButtonColor"],
};

function copyGroup(target: CustomizeState, source: Partial<CustomizeState>, keys: (keyof CustomizeState)[]) {
  const result = { ...target };
  for (const key of keys) if (key in source) Object.assign(result, { [key]: source[key] });
  return result;
}

function TemplatePage({ user }: { user: string }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number][0]>("all");
  const [sort, setSort] = useState<"trend" | "new">("trend");
  const [visibleCount, setVisibleCount] = useState(9);
  const [activeTemplate, setActiveTemplate] = useState<number>(() => { try { return Number(localStorage.getItem("meow_template") ?? 0); } catch { return 0; } });
  const [fav, setFav] = useState<Set<number>>(() => { try { return new Set(JSON.parse(localStorage.getItem("meow_template_favorites") ?? "[]") as number[]); } catch { return new Set(); } });
  const [mine, setMine] = useState<TemplateItem[]>(() => { try { return JSON.parse(localStorage.getItem("meow_my_templates") ?? "[]") as TemplateItem[]; } catch { return []; } });
  const [preview, setPreview] = useState<TemplateItem | null>(null);
  const [applying, setApplying] = useState<TemplateItem | null>(null);
  const [applySelection, setApplySelection] = useState<string[]>(["appearance", "layout", "socials", "audio"]);
  const [createOpen, setCreateOpen] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [draftTag, setDraftTag] = useState("");
  const [draftImage, setDraftImage] = useState("");
  const [draftFileName, setDraftFileName] = useState("");
  const [draftPublic, setDraftPublic] = useState(true);

  const list = useMemo(() => [...officialTemplates, ...mine]
    .filter((t) => t.name.toLowerCase().includes(q.toLowerCase()) || t.tag.toLowerCase().includes(q.toLowerCase()))
    .filter((t) => filter === "all" || (filter === "official" ? t.official : filter === "mine" ? t.mine : fav.has(t.id)))
    .sort((a, b) => sort === "trend" ? b.uses - a.uses : b.id - a.id), [q, filter, sort, fav, mine]);
  const visibleList = list.slice(0, visibleCount);

  useEffect(() => {
    const id = Number(new URLSearchParams(window.location.search).get("template"));
    const linkedTemplate = [...officialTemplates, ...mine].find((item) => item.id === id && item.isPublic !== false);
    if (id && linkedTemplate && !preview) setPreview(linkedTemplate);
  }, [mine, preview]);

  const toggleFavorite = (id: number) => setFav((current) => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id);
    else if (next.size >= 15) { toast.error("Bạn có thể lưu tối đa 15 mẫu yêu thích"); return current; }
    else next.add(id);
    try { localStorage.setItem("meow_template_favorites", JSON.stringify([...next])); } catch { /* current session still updates */ }
    return next;
  });

  const saveNewTemplate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draftName.trim()) return;
    if (mine.length >= 5) { toast.error("Tài khoản demo lưu tối đa 5 mẫu"); return; }
    const tags = draftTag.split(",").map((tag) => tag.trim()).filter(Boolean);
    if (tags.length > 10 || tags.some((tag) => tag.length > 8)) { toast.error("Dùng tối đa 10 tag, mỗi tag không quá 8 ký tự"); return; }
    const snapshot = readCustomize();
    const item: TemplateItem = { id: Date.now(), name: draftName.trim(), by: `@${user}`, tag: tags.join(" · ") || "custom", uses: 0, stars: 0, official: false, mine: true, image: draftImage || officialTemplates[0]!.image, theme: snapshot.templateTheme || "violet", state: snapshot, isPublic: draftPublic };
    const next = [item, ...mine];
    try { localStorage.setItem("meow_my_templates", JSON.stringify(next)); setMine(next); setFilter("mine"); setCreateOpen(false); setDraftName(""); setDraftTag(""); setDraftImage(""); setDraftFileName(""); setDraftPublic(true); toast.success("Đã tạo mẫu hồ sơ"); }
    catch { toast.error("Không lưu được mẫu trong trình duyệt"); }
  };

  const applyTemplate = () => {
    if (!applying) return;
    const current: CustomizeState = readCustomize();
    const palette = themes[applying.theme] ?? themes.violet!;
    const preset: Partial<CustomizeState> = applying.state ?? {
      templateTheme: applying.theme,
      colors: { ...current.colors, name: "#f6f4fb", description: palette.description, audio: palette.accent, background: palette.background },
      font: palette.font, backgroundEffect: palette.backgroundEffect, motionEffect: applying.theme === "blue" ? "Lightspeed" : applying.theme === "rose" || applying.theme === "pink" ? "Nebula Drift" : "Aurora Silk", effectColor: palette.accent, nameEffect: palette.nameEffect,
      descriptionEffect: "Không", cardEffect: "Glare", cardGlare: true, card3d: false, cursorEffect: "Sparking", clickEffect: "Sparkle", cursorColor: palette.accent, socialColorMode: "Tùy chỉnh", socialColor: palette.accent,
      socialGlow: true, linkLayout: "Liên kết dạng thẻ", layout: palette.layout, sections: false,
      audioVisualizer: true, visualizerColor: palette.accent, visualizerSensitivity: 36,
    };
    let next: CustomizeState = { ...current };
    for (const key of applySelection) {
      next = copyGroup(next, preset, groupKeys[key as keyof typeof groupKeys]);
    }
    if (applySelection.includes("appearance")) next.templateTheme = applying.theme;
    if (!saveCustomize(next)) { toast.error("Không lưu được giao diện"); return; }
    try { localStorage.setItem("meow_template", String(applying.id)); } catch { /* profile settings have already been saved */ }
    setActiveTemplate(applying.id);
    toast.success(`Đã áp dụng mẫu “${applying.name}”`);
    setApplying(null);
  };

  return <DashboardShell user={user} crumbs={["Template"]} title="Liên kết Bio" subtitle="Duyệt, áp dụng và chia sẻ mẫu hồ sơ." tabs={customizeTabs}>
    <div className="zyo-template-toolbar">
      <label className="zyo-template-search"><Search size={18} /><input value={q} onChange={(e) => { setQ(e.target.value); setVisibleCount(9); }} placeholder="Tìm mẫu giao diện" /></label>
      <Btn onClick={() => { setSort(sort === "trend" ? "new" : "trend"); setVisibleCount(9); }} className="zyo-template-sort"><span>{sort === "trend" ? "Thịnh hành" : "Mới nhất"}</span><ArrowDownUp size={15} /></Btn>
      <Btn onClick={() => mine.length >= 5 ? toast.error("Bạn đã dùng hết 5 ô lưu mẫu") : setCreateOpen(true)} className="zyo-template-create"><Plus size={17} /> Tạo mẫu</Btn>
    </div>
    <section className="zyo-template-panel">
      <div className="zyo-template-filters">{filters.map(([key, label, Icon]) => <button key={key} onClick={() => { setFilter(key); setVisibleCount(9); }} className={cn("zyo-template-filter", filter === key && "active")}><Icon size={16} />{label}</button>)}</div>
      {list.length === 0 ? <div className="zyo-template-empty"><Star size={22} /><p>{filter === "mine" ? "Bạn chưa tạo mẫu nào." : filter === "fav" ? "Chưa có mẫu yêu thích." : "Không tìm thấy mẫu phù hợp."}</p></div> : <div className="zyo-template-grid">
        {visibleList.map((item) => <article key={item.id} className="zyo-template-card">
          <button className="zyo-template-thumb" onClick={() => setPreview(item)} aria-label={`Xem trước ${item.name}`}><img src={item.image} alt={`Xem trước giao diện ${item.name}`} loading="lazy" />{item.official && <span className="zyo-template-official">✦ Official</span>}{activeTemplate === item.id && <span className="zyo-template-current"><Check size={12} /> Đang dùng</span>}</button>
          <button className={cn("zyo-template-star", fav.has(item.id) && "active")} aria-label={fav.has(item.id) ? "Bỏ yêu thích" : "Yêu thích"} aria-pressed={fav.has(item.id)} onClick={() => toggleFavorite(item.id)}><Star size={25} /></button>
          <div className="zyo-template-meta"><img src={item.image} alt="" className="zyo-template-avatar" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{item.name}</p><p className="truncate text-sm text-muted-foreground">{item.by}</p></div></div>
          <div className="zyo-template-details"><span className="zyo-template-tag">{item.isPublic === false ? "Riêng tư" : item.tag}</span><div className="zyo-template-stats"><span><Clock3 size={14} />{item.uses} Lượt dùng</span><span><Star size={15} />{item.stars}</span></div></div>
          <div className="zyo-template-actions"><Btn disabled={activeTemplate === item.id} onClick={() => { setApplySelection(["media", "appearance", "layout", "components"]); setApplying(item); }} className="zyo-template-use">{activeTemplate === item.id ? <><Check size={15} /> Đang dùng</> : "Dùng mẫu"}</Btn><Btn aria-label="Sao chép link" onClick={() => { if (item.isPublic === false) { toast.error("Mẫu này đang để riêng tư"); return; } void navigator.clipboard.writeText(`${location.origin}/template?template=${item.id}`).then(() => toast.success("Đã sao chép link mẫu")).catch(() => toast.error("Không sao chép được link")); }} className="zyo-template-copy"><Link2 size={16} /></Btn><Btn aria-label="Xem trước" onClick={() => setPreview(item)} className="zyo-template-preview"><Eye size={17} /></Btn></div>
        </article>)}
      </div>}
      {list.length > visibleCount && <button className="zyo-template-load" onClick={() => setVisibleCount((count) => count + 9)}>Tải thêm</button>}
    </section>

    <button className="zyo-template-floating-preview" onClick={() => setPreview(list[0] ?? null)}><Eye size={16} /> Xem trước</button>

    <MeowDialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)} title={preview?.name ?? "Xem trước"} description={preview ? `Mẫu giao diện của ${preview.by}` : undefined}>
      {preview && <div className="space-y-4"><img className="zyo-template-dialog-image" src={preview.image} alt={`Bản xem trước ${preview.name}`} /><div className="flex items-center justify-between gap-3"><span className="zyo-template-tag">{preview.tag}</span><span className="zyo-template-stats"><span><Clock3 size={14} />{preview.uses} Lượt dùng</span><span><Star size={15} />{preview.stars}</span></span></div><Btn primary className="w-full" onClick={() => { setApplySelection(["media", "appearance", "layout", "components"]); setApplying(preview); setPreview(null); }}>Dùng mẫu này</Btn></div>}
    </MeowDialog>

    <MeowDialog open={applying !== null} onOpenChange={(open) => !open && setApplying(null)} title="Áp dụng mẫu" description={applying ? `Chọn phần nào của “${applying.name}” bạn muốn áp dụng.` : undefined}>
      <div className="space-y-2">{applyGroups.map(([key, label]) => <label key={key} className="zyo-template-option"><input type="checkbox" checked={applySelection.includes(key)} onChange={(e) => setApplySelection((current) => e.target.checked ? [...current, key] : current.filter((v) => v !== key))} /><span>{label}</span><span className="text-xs text-muted-foreground">{key === "media" ? "Avatar, hình nền, banner, con trỏ" : key === "appearance" ? "Màu, chữ, thẻ và hiệu ứng" : key === "layout" ? "Cấu trúc và vị trí hồ sơ" : "Audio, màn vào, Discord, metadata, hiển thị"}</span></label>)}<Btn primary className="mt-4 w-full" disabled={applySelection.length === 0} onClick={applyTemplate}>Áp dụng</Btn></div>
    </MeowDialog>

    <MeowDialog open={createOpen} onOpenChange={setCreateOpen} title="Tạo mẫu mới" description="Lưu lại giao diện hiện tại để dùng lại sau.">
      <form className="space-y-4" onSubmit={saveNewTemplate}><label className="block text-sm">Tiêu đề<input className="zyo-template-input" required maxLength={60} value={draftName} onChange={(e) => setDraftName(e.target.value)} placeholder="Tên mẫu" /></label><label className="block text-sm">Tag · tối đa 10, mỗi tag 8 ký tự<input className="zyo-template-input" value={draftTag} onChange={(e) => setDraftTag(e.target.value)} placeholder="cute, dark, chill..." /></label><label className="block text-sm">Ảnh xem trước<input className="zyo-template-input" type="file" accept="image/*" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return; if (file.size > 5_000_000) { toast.error("Ảnh xem trước cần nhỏ hơn 5 MB"); e.target.value = ""; return; } setDraftFileName(file.name); const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === "string") setDraftImage(reader.result); }; reader.readAsDataURL(file); }} />{draftFileName && <span className="mt-1 block text-xs text-muted-foreground">{draftFileName}</span>}</label><label className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-sm">Chia sẻ mẫu công khai<input type="checkbox" checked={draftPublic} onChange={(e) => setDraftPublic(e.target.checked)} /></label><p className="text-xs text-muted-foreground">Đã lưu {mine.length}/5 mẫu. Mẫu lưu bản sao các nhóm giao diện hiện tại.</p><div className="flex justify-end gap-2"><Btn type="button" onClick={() => setCreateOpen(false)}>Hủy</Btn><Btn primary type="submit">Tạo mẫu</Btn></div></form>
    </MeowDialog>
  </DashboardShell>;
}
