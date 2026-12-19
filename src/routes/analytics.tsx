import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BarChart3, CalendarDays, Eye, LayoutGrid, Loader } from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DashboardShell } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Phân tích • meow.xyz" },
      { name: "description", content: "Theo dõi lượt xem và lượt bấm link trên hồ sơ meow.xyz." },
      { property: "og:title", content: "Phân tích • meow.xyz" },
      { property: "og:description", content: "Theo dõi lượt xem và lượt bấm link trên hồ sơ meow.xyz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <RequireUser>{(u) => <Analytics user={u} />}</RequireUser>,
});

const ranges = [
  { v: "24h", label: "24 giờ qua", short: "24 giờ", points: 24 },
  { v: "7d", label: "7 ngày qua", short: "7 ngày", points: 7 },
  { v: "30d", label: "30 ngày qua", short: "30 ngày", points: 30 },
];

function Panel({ title, right, children }: { title: string; right?: string; children: React.ReactNode }) {
  return (
    <section className="relative mt-3 rounded-[14px] border border-input/70 px-5 pb-5 pt-6">
      <h3 className="absolute -top-3 left-4 bg-background px-2 text-base font-semibold">{title}</h3>
      {right && <span className="absolute -top-2.5 right-4 bg-background px-1 text-sm text-muted-foreground">{right}</span>}
      {children}
    </section>
  );
}

function Stat({ label, value, sub, icon }: { label: string; value: string; sub: string; icon: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 rounded-[14px] border border-input/70 p-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold uppercase">{label}</p>
        <p className="mt-0.5 font-semibold">{value}</p>
        <p className="mt-1 text-[13px] text-muted-foreground">{sub}</p>
      </div>
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-bar text-brand-soft">{icon}</span>
    </div>
  );
}

function Chart({ points }: { points: number }) {
  const data = Array.from({ length: points }, (_, i) => ({ x: i + 1, v: 0 }));
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid stroke="var(--input)" vertical={false} />
          <XAxis dataKey="x" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis domain={[0, 2]} ticks={[0, 1, 2]} stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--input)", borderRadius: 10 }} />
          <Line type="monotone" dataKey="v" stroke="var(--primary)" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Analytics({ user }: { user: string }) {
  const [rv, setRv] = useState("24h");
  const r = ranges.find((x) => x.v === rv) ?? ranges[0]!;
  return (
    <DashboardShell user={user} crumbs={["Tài khoản", "Phân tích"]} subtitle="Theo dõi lượt xem hồ sơ, thông tin khán giả và mức độ tương tác.">
      <Panel title="Khoảng thời gian">
        <label className="flex h-11 items-center gap-3 rounded-[10px] bg-secondary px-4">
          <CalendarDays size={16} className="text-brand-soft" />
          <span className="sr-only">Khoảng thời gian</span>
          <select value={rv} onChange={(e) => setRv(e.target.value)} className="flex-1 bg-transparent text-sm font-medium outline-hidden">
            {ranges.map((x) => <option key={x.v} value={x.v} className="bg-popover">{x.label}</option>)}
          </select>
        </label>
      </Panel>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Tổng lượt bấm link" value="0" sub={`Trong ${r.label}`} icon={<Loader size={16} />} />
        <Stat label="Tỷ lệ bấm" value="0.00%" sub="0 lượt bấm / 0 lượt xem" icon={<LayoutGrid size={16} />} />
        <Stat label="Lượt xem hồ sơ" value="0" sub={`+0 lượt xem trong ${r.label}`} icon={<Eye size={16} />} />
        <Stat label="Lượt xem trung bình/ngày" value="0" sub="Người xem duy nhất: 0" icon={<BarChart3 size={16} />} />
      </div>
      <div className="mt-5">
        <Panel title="Gợi ý phân tích" right={r.short}>
          <p className="text-center text-sm text-muted-foreground">Chưa đủ dữ liệu để tạo gợi ý.</p>
        </Panel>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title="Tổng quan lượt xem"><Chart points={r.points} /></Panel>
        <Panel title="Tổng quan sự kiện"><Chart points={r.points} /></Panel>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Panel title="Quốc gia xem nhiều nhất"><div className="grid min-h-36 place-items-center text-center"><p className="text-sm text-muted-foreground">Chưa có dữ liệu quốc gia trong khoảng thời gian này.</p></div></Panel>
        <Panel title="Thiết bị truy cập"><div className="grid min-h-36 place-items-center text-center"><p className="text-sm text-muted-foreground">Dữ liệu thiết bị sẽ xuất hiện sau khi có lượt xem.</p></div></Panel>
        <Panel title="Tóm tắt sự kiện"><div className="grid min-h-36 place-items-center text-center"><p className="text-sm text-muted-foreground">Chưa có sự kiện nào trong khoảng thời gian này.</p></div></Panel>
        <Panel title="Nguồn truy cập hàng đầu"><div className="grid min-h-36 place-items-center text-center"><p className="text-sm text-muted-foreground">Nguồn truy cập sẽ được hiển thị khi có dữ liệu.</p></div></Panel>
        <Panel title="Ai đã thích bio của bạn"><div className="grid min-h-36 place-items-center text-center"><p className="text-sm text-muted-foreground">Chưa có lượt thích trong khoảng thời gian này.</p></div></Panel>
        <Panel title="Mục đã bấm"><div className="grid min-h-36 place-items-center text-center"><p className="text-sm text-muted-foreground">Chưa có lượt bấm liên kết trong khoảng thời gian này.</p></div></Panel>
      </div>
    </DashboardShell>
  );
}
