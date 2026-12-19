import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MessageSquare } from "lucide-react";
import { MeowLogo } from "@/components/meow/Logo";
import { fakeLogin } from "@/lib/meow-session";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Đăng nhập • meow.xyz" },
      { name: "description", content: "Đăng nhập vào bảng điều khiển meow.xyz." },
      { property: "og:title", content: "Đăng nhập • meow.xyz" },
      { property: "og:description", content: "Đăng nhập vào bảng điều khiển meow.xyz." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

const DISCORD_BOT_INVITE = "https://discord.com/oauth2/authorize?client_id=1583795139468464191";

function Login() {
  const navigate = useNavigate();
  const go = (p: string) => {
    if (p === "Discord") {
      window.open(DISCORD_BOT_INVITE, "_blank", "noopener,noreferrer");
    }
    fakeLogin(p);
    navigate({ to: "/overview" });
  };
  const btn = "flex h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-input bg-secondary text-sm font-medium transition-colors hover:bg-secondary-hover";
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4 text-foreground">
      <div className="w-full max-w-sm rounded-[14px] border border-border bg-card p-7 text-center">
        <div className="flex items-center justify-center gap-2 text-xl font-bold"><MeowLogo /> meow.xyz</div>
        <h1 className="mt-6 text-2xl font-semibold">Đăng nhập</h1>
        <p className="mt-1 text-sm text-muted-foreground">Chọn một phương thức để vào Dashboard.</p>
        <div className="mt-6 flex flex-col gap-3">
          <button className={btn} onClick={() => go("Discord")}><MessageSquare size={17} /> Đăng nhập với Discord</button>
          <button className={btn} onClick={() => go("Google")}>G&nbsp; Đăng nhập với Google</button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Đăng nhập với Discord sẽ mở thêm tab mời bot meow.xyz vào server của bạn.</p>
        <p className="mt-2 text-xs text-muted-foreground">Đây là bản demo: đăng nhập được giả lập trên trình duyệt, không dùng OAuth thật.</p>
      </div>
    </div>
  );
}
