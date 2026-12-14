import { createFileRoute } from "@tanstack/react-router";
import { useEffect,useState } from "react";
import { DashboardShell,customizeTabs } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";
import { Card } from "@/components/meow/StatCard";
import { defaultCustomize,readCustomize,saveCustomize,type CustomizeState } from "@/lib/meow-customize";
export const Route=createFileRoute("/comments")({component:()=> <RequireUser>{u=><Comments user={u}/>}</RequireUser>});
function Comments({user}:{user:string}){
 const [s,setS]=useState<CustomizeState>(defaultCustomize);useEffect(()=>setS(readCustomize()),[]);
 const update=(p:Partial<CustomizeState>)=>setS(o=>{const n={...o,...p};saveCustomize(n);return n;});
 return <DashboardShell user={user} crumbs={["Tùy chỉnh","Bình luận"]} title="Liên kết Bio" subtitle="Cho khách bình luận trên trang của bạn, thích bình luận và chọn bình luận nào được hiển thị." tabs={customizeTabs}>
  <div className="max-w-4xl space-y-4"><Card><div className="flex items-center justify-between gap-5"><div><h2 className="font-semibold">Hiện bình luận trên trang của tôi</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Mặc định tắt. Khi bật, khách thấy nút bình luận trên trang của bạn. Ai đã đăng nhập đều có thể bình luận và thích bình luận.</p></div><Toggle value={s.comment} onChange={v=>update({comment:v})}/></div><div className="mt-5 border-t border-border pt-5"><div className="flex items-center justify-between gap-5"><div><h2 className="font-semibold">Tự hiện bình luận mới</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Bật: bình luận mới hiện ngay trên trang của bạn. Tắt: bình luận mới bị ẩn cho đến khi bạn cho hiện.</p></div><Toggle value={s.autoComments} onChange={v=>update({autoComments:v})}/></div></div></Card>
  <div className="grid gap-3 sm:grid-cols-2"><Card><p className="text-2xl font-semibold">0</p><p className="text-sm text-muted-foreground">Đang hiện trên trang</p></Card><Card><p className="text-2xl font-semibold">0</p><p className="text-sm text-muted-foreground">Đã ghim (tối đa 3)</p></Card></div>
  <Card><h2 className="font-semibold">Bình luận</h2><p className="mt-1 text-sm text-muted-foreground">Bình luận đã ghim hiện trước. Kéo để sắp xếp.</p><div className="grid min-h-40 place-items-center text-sm text-muted-foreground">Chưa có bình luận nào.</div></Card></div>
 </DashboardShell>;
}
function Toggle({value,onChange}:{value:boolean;onChange:(v:boolean)=>void}){return <button role="switch" aria-checked={value} onClick={()=>onChange(!value)} className={`relative h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${value?"bg-primary":"bg-input"}`}><span className={`block size-5 rounded-full bg-white transition-transform ${value?"translate-x-5":""}`}/></button>}
