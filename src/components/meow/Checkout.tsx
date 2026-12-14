import { useEffect, useState } from "react";
import { Gem, Image } from "lucide-react";
import { toast } from "sonner";
import { MeowDialog } from "./MeowDialog";
import { cn } from "@/lib/utils";
import { Btn } from "./StatCard";
import { checkoutPlans } from "@/lib/meow-public";

export type Plan = "premium" | "imagehost";
const plans = {
  premium: { ...checkoutPlans.premium, Icon: Gem },
  imagehost: { ...checkoutPlans.imagehost, Icon: Image },
};
const modes = ["Cho tôi", "Tặng người dùng", "Link quà tặng"] as const;
const steps = ["Chọn", "Tiện ích thêm", "Thanh toán"];

export function Checkout({ plan, user, onClose }: { plan: Plan | null; user: string; onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<(typeof modes)[number]>("Cho tôi");
  const [gift, setGift] = useState("");
  useEffect(() => { if (plan) { setStep(0); setMode("Cho tôi"); setGift(""); } }, [plan]);
  const p = plans[plan ?? "premium"];
  const next = () => {
    if (mode === "Tặng người dùng" && !gift.trim()) { toast.error("Nhập username người nhận"); return; }
    if (step < 2) setStep(step + 1);
    else { toast.success("Bản demo: không có thanh toán thật nào được thực hiện"); onClose(); }
  };
  return (
    <MeowDialog open={plan !== null} onOpenChange={(o) => !o && onClose()} title="Thanh toán">
      <div className="grid grid-cols-3 gap-2 text-xs">
        {steps.map((s, i) => (
          <div key={s} className={cn("flex items-center gap-1.5 border-b-2 pb-2", i <= step ? "border-primary text-foreground" : "border-input text-muted-foreground")}>
            <span className={cn("grid size-4 place-items-center rounded-full text-[10px]", i <= step ? "bg-primary text-primary-foreground" : "border border-input")}>{i + 1}</span>{s}
          </div>
        ))}
      </div>
      <div className="mt-4 flex gap-3 rounded-[12px] border border-input p-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-input text-primary"><p.Icon size={18} /></span>
        <div><p className="font-semibold">{p.name}</p><p className="text-xs text-muted-foreground">{p.desc}</p></div>
      </div>
      {step === 0 && (<>
        <div className="mt-4 grid grid-cols-3 rounded-[12px] border border-input p-1 text-xs">
          {modes.map((m) => <Btn key={m} onClick={() => setMode(m)} className={cn("h-auto min-h-9 whitespace-normal rounded-[9px] border-0 px-1 py-2 text-xs", mode === m ? "bg-secondary font-semibold" : "bg-transparent text-muted-foreground")}>{m}</Btn>)}
        </div>
        <p className="mt-4 text-xs font-semibold">Gửi tới</p>
        {mode === "Cho tôi" && <div className="mt-2 rounded-[12px] border border-input p-3 text-sm"><b>{user}</b><p className="text-xs text-muted-foreground">Thêm vào tài khoản ngay sau khi thanh toán.</p></div>}
        {mode === "Tặng người dùng" && <input value={gift} onChange={(e) => setGift(e.target.value)} placeholder="username hoặc uid" className="mt-2 h-10 w-full rounded-[10px] border border-input bg-background px-3 text-sm outline-hidden" />}
        {mode === "Link quà tặng" && <p className="mt-2 rounded-[12px] border border-input p-3 text-xs text-muted-foreground">Bạn nhận một link quà tặng để gửi cho bất kỳ ai.</p>}
      </>)}
      {step === 1 && <p className="mt-4 text-sm text-muted-foreground">Không có tiện ích thêm cho gói này.</p>}
      {step === 2 && <p className="mt-4 text-sm text-muted-foreground">Đây là bản demo — bước thanh toán chỉ mô phỏng, không trừ tiền.</p>}
      <div className="mt-5 flex gap-2">{step > 0 && <Btn onClick={() => setStep(step - 1)} className="h-11">Quay lại</Btn>}<Btn primary onClick={next} className="h-11 flex-1 rounded-[12px] text-sm font-semibold">
        {step < 2 ? `Tiếp tục · ${p.price}` : `Thanh toán ${p.price}`}
      </Btn></div>
    </MeowDialog>
  );
}
