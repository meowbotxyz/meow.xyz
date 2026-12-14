import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MessageSquare } from "lucide-react";
import { MeowLogo } from "@/components/meow/Logo";
import { fakeLogin } from "@/lib/meow-session";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Đăng nhập • zyo.lol" },
      { name: "description", content: "Đăng nhập vào bảng điều khiển zyo.lol." },
      { property: "og:title", content: "Đăng nhập • zyo.lol" },
      { property: "og:description", content: "Đăng nhập vào bảng điều khiển zyo.lol." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const go = (p: string) => { fakeLogin(p); navigate({ to: "/overview" }); };
  const btn = "flex h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-input bg-secondary text-sm font-medium transition-colors hover:bg-secondary-hover";
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
      <div className="w-full max-w-sm rounded-[14px] border border-border bg-card p-7 text-center">
        <div className="flex items-center justify-center gap-2 text-xl font-bold"><MeowLogo /> zyo.lol</div>
        <h1 className="mt-6 text-2xl font-semibold">Đăng nhập</h1>
        <p className="mt-1 text-sm text-muted-foreground">Chọn một phương thức để vào Dashboard.</p>
        <div className="mt-6 flex flex-col gap-3">
          <button className={btn} onClick={() => go("Discord")}><MessageSquare size={17} /> Đăng nhập với Discord</button>
          <button className={btn} onClick={() => go("Google")}>G&nbsp; Đăng nhập với Google</button>
        </div>
        <p className="mt-5 text-xs text-muted-foreground">Đây là bản demo: đăng nhập được giả lập trên trình duyệt, không dùng OAuth thật.</p>
      </div>
    </div>
  );
}
