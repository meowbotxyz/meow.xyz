import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState, type DragEvent, type ClipboardEvent } from "react";
import { Activity, Check, Code2, Copy, Download, FileImage, FolderOpen, ImagePlus, Search, Settings2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";
import { Btn, Card } from "@/components/meow/StatCard";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/image-host")({ component: () => <RequireUser>{(user) => <ImageHost user={user} />}</RequireUser> });

type ImageEntry = { id: string; name: string; size: number; type: string; url: string; createdAt: number };
const sections = [["overview", "Tổng quan"], ["analytics", "Phân tích"], ["gallery", "Thư viện"], ["paste", "Dán ảnh"], ["embeds", "Embed"], ["settings", "Cài đặt"], ["api", "API"]] as const;
type Section = (typeof sections)[number][0];
const formatSize = (bytes: number) => bytes === 0 ? "0 B" : bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function ImageHost({ user }: { user: string }) {
  const [section, setSection] = useState<Section>("overview");
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [query, setQuery] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const visibleImages = useMemo(() => images.filter((image) => image.name.toLowerCase().includes(query.toLowerCase())), [images, query]);

  const addFiles = (files: FileList | File[]) => {
    const picked = Array.from(files).filter((file) => file.type.startsWith("image/") || file.type.startsWith("video/"));
    if (!picked.length) { toast.error("Chọn tệp ảnh hoặc video"); return; }
    const accepted: ImageEntry[] = [];
    for (const file of picked) {
      if (file.size > 100 * 1024 * 1024) { toast.error(`${file.name} vượt giới hạn 100 MB`); continue; }
      accepted.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: file.name, size: file.size, type: file.type, url: URL.createObjectURL(file), createdAt: Date.now() });
    }
    if (accepted.length) { setImages((current) => [...accepted, ...current]); setSection("gallery"); toast.success(`${accepted.length} tệp sẵn sàng xem trong phiên này`); }
  };
  const dropFiles = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files); };
  const pasteFiles = (event: ClipboardEvent<HTMLDivElement>) => { const files = Array.from(event.clipboardData.files); if (files.length) { event.preventDefault(); addFiles(files); } };
  const removeImage = (id: string) => setImages((current) => { const selected = current.find((image) => image.id === id); if (selected) URL.revokeObjectURL(selected.url); return current.filter((image) => image.id !== id); });
  const copyPreview = (url: string) => { void navigator.clipboard.writeText(url).then(() => toast.success("Đã sao chép URL tạm của ảnh trong trình duyệt")).catch(() => toast.error("Trình duyệt không cho phép sao chép")); };

  const uploadArea = <div onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={dropFiles} onPaste={pasteFiles} tabIndex={0} className={cn("grid min-h-52 cursor-pointer place-items-center rounded-2xl border border-dashed p-6 text-center transition-colors", dragging ? "border-primary bg-primary/10" : "border-border bg-secondary/40 hover:border-primary/60")} onClick={() => fileInput.current?.click()}>
    <div className="grid justify-items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary"><ImagePlus size={22} /></span><div><b className="text-sm">Kéo ảnh vào đây, hoặc bấm để chọn</b><p className="mt-1 text-xs text-muted-foreground">Ảnh / video · tối đa 100 MB mỗi tệp · có thể dán từ clipboard</p></div><Btn primary type="button" onClick={(event) => { event.stopPropagation(); fileInput.current?.click(); }}><Upload size={15} /> Chọn tệp</Btn></div>
  </div>;

  return <DashboardShell user={user} crumbs={["Image Host", sections.find(([key]) => key === section)?.[1] ?? "Tổng quan"]} title="Image Host" subtitle="Tải lên, sắp xếp và tạo liên kết ảnh cho hồ sơ của bạn." tabs={[]}>
    <div className="min-w-0">
      <input ref={fileInput} type="file" accept="image/*,video/*" multiple className="hidden" onChange={(event) => { if (event.target.files) addFiles(event.target.files); event.target.value = ""; }} />
      <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl border border-border bg-card p-1" role="tablist" aria-label="Image Host">
        {sections.map(([key, label]) => <button key={key} role="tab" aria-selected={section === key} onClick={() => setSection(key)} className={cn("shrink-0 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground", section === key && "bg-secondary text-foreground")}>{label}</button>)}
      </div>

      {section === "overview" && <div className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Card><p className="text-xs text-muted-foreground">Đã tải lên</p><p className="mt-2 text-2xl font-semibold">{images.length}</p><p className="mt-1 text-xs text-muted-foreground">tệp trong phiên demo</p></Card><Card><p className="text-xs text-muted-foreground">Dung lượng xem trước</p><p className="mt-2 text-2xl font-semibold">{formatSize(images.reduce((sum, image) => sum + image.size, 0))}</p><p className="mt-1 text-xs text-muted-foreground">giới hạn dịch vụ: 30 GB</p></Card><Card><p className="text-xs text-muted-foreground">Lượt xem</p><p className="mt-2 text-2xl font-semibold">0</p><p className="mt-1 text-xs text-muted-foreground">thống kê máy chủ chưa kết nối</p></Card><Card><p className="text-xs text-muted-foreground">API</p><p className="mt-2 text-2xl font-semibold">Chưa kết nối</p><p className="mt-1 text-xs text-muted-foreground">khóa API được quản lý trên meow.xyz</p></Card></div>
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(270px,.8fr)]"><Card><div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="font-semibold">Tải ảnh mới</h2><p className="mt-1 text-sm text-muted-foreground">Định dạng ảnh và video được hỗ trợ.</p></div><Btn onClick={() => setSection("gallery")}><FolderOpen size={15} /> Thư viện</Btn></div>{uploadArea}<p className="mt-3 text-xs text-muted-foreground">Bản demo chỉ tạo bản xem trước tạm thời trong trình duyệt này, chưa tải tệp lên máy chủ.</p></Card><Card><h2 className="font-semibold">Hoạt động gần đây</h2>{images.slice(0, 4).length ? <div className="mt-3 space-y-3">{images.slice(0, 4).map((image) => <div key={image.id} className="flex items-center gap-3 text-sm"><img src={image.url} alt="" className="size-10 rounded-lg object-cover" /><span className="min-w-0 flex-1 truncate">{image.name}</span><span className="text-xs text-muted-foreground">{formatSize(image.size)}</span></div>)}</div> : <p className="mt-4 rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">Chưa có hoạt động trong phiên này.</p>}</Card></div>
      </div>}

      {section === "analytics" && <div className="grid gap-4 md:grid-cols-3"><Card><Activity size={18} className="text-primary" /><p className="mt-4 text-sm text-muted-foreground">Lượt xem hôm nay</p><b className="mt-1 block text-3xl">0</b></Card><Card><FileImage size={18} className="text-primary" /><p className="mt-4 text-sm text-muted-foreground">Ảnh được xem nhiều</p><b className="mt-1 block text-lg">Chưa có dữ liệu</b></Card><Card><FolderOpen size={18} className="text-primary" /><p className="mt-4 text-sm text-muted-foreground">Dung lượng đã dùng</p><b className="mt-1 block text-3xl">{formatSize(images.reduce((sum, image) => sum + image.size, 0))}</b></Card></div>}

      {section === "gallery" && <div className="space-y-4"><div className="flex flex-wrap items-center gap-3"><label className="flex h-10 min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-input bg-secondary px-3 text-sm"><Search size={15} className="text-muted-foreground" /><input className="min-w-0 flex-1 bg-transparent outline-none" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm trong thư viện" /></label><Btn primary onClick={() => fileInput.current?.click()}><Upload size={15} /> Tải ảnh lên</Btn></div>{images.length ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{visibleImages.map((image) => <Card key={image.id} className="overflow-hidden p-0"><div className="aspect-[1.5] bg-secondary">{image.type.startsWith("video/") ? <video src={image.url} className="h-full w-full object-cover" controls /> : <img src={image.url} alt={image.name} className="h-full w-full object-cover" />}</div><div className="flex items-center gap-2 p-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{image.name}</p><p className="text-xs text-muted-foreground">{formatSize(image.size)} · chỉ trong phiên demo</p></div><button title="Tải bản xem trước" onClick={() => { const anchor = document.createElement("a"); anchor.href = image.url; anchor.download = image.name; anchor.click(); }} className="grid size-8 place-items-center rounded-lg hover:bg-secondary"><Download size={15} /></button><button title="Sao chép URL tạm" onClick={() => copyPreview(image.url)} className="grid size-8 place-items-center rounded-lg hover:bg-secondary"><Copy size={15} /></button><button title="Xóa khỏi bản xem trước" onClick={() => removeImage(image.id)} className="grid size-8 place-items-center rounded-lg hover:bg-secondary"><X size={15} /></button></div></Card>)}</div> : <Card>{uploadArea}<p className="mt-3 text-center text-xs text-muted-foreground">Thư viện của {user} sẽ hiện ở đây.</p></Card>}</div>}

      {section === "paste" && <div className="grid items-start gap-5 xl:grid-cols-2"><Card><h2 className="font-semibold">Dán ảnh từ clipboard</h2><p className="mt-1 text-sm text-muted-foreground">Sao chép một ảnh rồi dán vào vùng bên dưới.</p><div className="mt-5">{uploadArea}</div></Card><Card><h2 className="font-semibold">Dán trực tiếp vào trang</h2><p className="mt-2 text-sm text-muted-foreground">Chọn ảnh chụp màn hình hoặc ảnh đã sao chép. Hỗ trợ Ctrl+V khi vùng tải ảnh được chọn.</p><div className="mt-5 rounded-xl border border-border bg-secondary/50 p-4 text-xs leading-5 text-muted-foreground">Tệp dán chỉ tạo bản xem trước trong bộ nhớ của trình duyệt. Để có URL công khai, cần kết nối dịch vụ Image Host thật.</div></Card></div>}

      {section === "embeds" && <Card><h2 className="font-semibold">Mã nhúng</h2><p className="mt-1 text-sm text-muted-foreground">Tạo cú pháp Markdown hoặc HTML từ ảnh đã tải lên.</p>{images.length ? <div className="mt-4 space-y-3">{images.map((image) => <div key={image.id} className="grid gap-2 rounded-xl border border-border p-3 sm:grid-cols-[1fr_auto]"><div className="min-w-0"><b className="block truncate text-sm">{image.name}</b><code className="mt-2 block break-all text-xs text-muted-foreground">![{image.name}]({image.url})</code></div><Btn onClick={() => copyPreview(`![${image.name}](${image.url})`)}><Copy size={14} /> Markdown</Btn></div>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Tải ảnh lên để tạo mã nhúng trong phiên này.</p>}</Card>}

      {section === "settings" && <div className="grid gap-5 xl:grid-cols-2"><Card><div className="flex items-center gap-2"><Settings2 size={17} className="text-primary" /><h2 className="font-semibold">Cài đặt tải lên</h2></div><label className="mt-5 flex items-center justify-between border-b border-border py-3 text-sm">Tạo embed Discord tự động<input type="checkbox" defaultChecked /></label><label className="flex items-center justify-between border-b border-border py-3 text-sm">Đặt tên tệp theo thời gian<input type="checkbox" /></label><label className="block py-3 text-sm">Quyền riêng tư<select className="mt-2 h-10 w-full rounded-lg border border-input bg-secondary px-3"><option>Công khai</option><option>Riêng tư</option></select></label></Card><Card><h2 className="font-semibold">Thông tin lưu trữ</h2><p className="mt-3 text-sm text-muted-foreground">Ảnh và clip tối đa 100 MB mỗi tệp; giới hạn lưu trữ phụ thuộc gói Image Host.</p><div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><Check size={15} className="text-primary" /> Tùy chọn trong trang demo chỉ có hiệu lực trực quan.</div></Card></div>}

      {section === "api" && <Card><div className="flex items-center gap-2"><Code2 size={18} className="text-primary" /><h2 className="font-semibold">API Image Host</h2></div><p className="mt-2 max-w-2xl text-sm text-muted-foreground">Dùng API key của tài khoản Zyo để tải tệp từ ứng dụng của bạn. Bản dựng này chưa có kết nối API, vì vậy không tạo hoặc lưu khóa giả.</p><div className="mt-5 rounded-xl border border-border bg-secondary/50 p-4"><p className="text-xs font-semibold">Endpoint</p><code className="mt-2 block break-all text-xs text-primary">https://meow.xyz/api/image-host/upload</code><p className="mt-4 text-xs font-semibold">Trạng thái kết nối</p><p className="mt-1 text-sm text-muted-foreground">Chưa kết nối tài khoản máy chủ.</p></div><Btn className="mt-4" onClick={() => toast("Cần thông tin kết nối API của tài khoản Zyo để bật chức năng này.")}>Tìm hiểu API</Btn></Card>}
    </div>
  </DashboardShell>;
}
