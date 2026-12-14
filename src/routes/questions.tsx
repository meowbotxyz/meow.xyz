import { createFileRoute } from "@tanstack/react-router";
import { useEffect,useState } from "react";
import { DashboardShell,customizeTabs } from "@/components/meow/DashboardShell";
import { RequireUser } from "@/components/meow/RequireUser";
import { Card } from "@/components/meow/StatCard";
import { defaultCustomize,readCustomize,saveCustomize,type CustomizeState } from "@/lib/meow-customize";
export const Route=createFileRoute("/questions")({component:()=> <RequireUser>{u=><Questions user={u}/>}</RequireUser>});
function Questions({user}:{user:string}){
 const [s,setS]=useState<CustomizeState>(defaultCustomize);const [box,setBox]=useState("Hộp thư");useEffect(()=>setS(readCustomize()),[]);
 const enable=(v:boolean)=>setS(o=>{const n={...o,questions:v};saveCustomize(n);return n;});
 return <DashboardShell user={user} crumbs={["Tùy chỉnh","Hỏi đáp"]} title="Liên kết Bio" subtitle="Cho khách hỏi bạn ẩn danh và chọn câu trả lời nào được hiển thị trên trang." tabs={customizeTabs}>
  <div className="max-w-4xl space-y-4"><Card><div className="flex items-center justify-between gap-5"><div><h2 className="font-semibold">Hiện nút Hỏi đáp trên trang của tôi</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">Mặc định tắt. Khi bật, khách thấy nút đặt câu hỏi trên trang của bạn và có thể hỏi bạn mà không cần để lại tên.</p></div><button role="switch" aria-checked={s.questions} onClick={()=>enable(!s.questions)} className={`relative h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors ${s.questions?"bg-primary":"bg-input"}`}><span className={`block size-5 rounded-full bg-white transition-transform ${s.questions?"translate-x-5":""}`}/></button></div></Card>
  <div className="flex gap-2 border-b border-border pb-3">{["Hộp thư","Đã trả lời"].map(v=><button key={v} onClick={()=>setBox(v)} className={`rounded-lg px-4 py-2 text-sm ${box===v?"bg-secondary font-semibold":"text-muted-foreground"}`}>{v}</button>)}</div>
  <Card><div className="flex min-h-52 flex-col items-center justify-center text-center"><span className="grid size-12 place-items-center rounded-full bg-secondary text-xl">✉</span><h2 className="mt-3 font-semibold">{box==="Hộp thư"?"Chưa có câu hỏi":"Chưa có câu trả lời"}</h2><p className="mt-1 text-sm text-muted-foreground">{s.questions?"Câu hỏi mới sẽ xuất hiện tại đây.":"Bật nút Hỏi đáp để khách có thể gửi câu hỏi ẩn danh."}</p></div></Card></div>
 </DashboardShell>;
}
