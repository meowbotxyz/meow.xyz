import { BadgeCheck, Eye, Heart, MessageCircle, Music2, Play, Sparkles, Youtube } from "lucide-react";
import { MeowLogo } from "./Logo";
import type { BioTemplate } from "@/lib/meow-templates";

export function TemplateArtwork({ template, name = "meow", large = false }: { template: BioTemplate; name?: string; large?: boolean }) {
  return <div className={`template-art template-theme-${template.theme}${large ? " template-art-large" : ""}`}>
    <img className="template-art-background" src={template.image} alt="" />
    <div className="template-art-shade" />
    <div className="template-stars" aria-hidden="true" />
    <div className="template-art-profile">
      <div className="template-art-identity">
        <span className="template-art-avatar"><MeowLogo size={35} /></span>
        <div className="template-art-heading"><span className="template-art-name">{name}<BadgeCheck size={13} /></span><p>{template.mood}</p><div className="template-art-socials"><Youtube size={13} /><MessageCircle size={13} /><Heart size={12} /><Sparkles size={12} /></div></div>
      </div>
      <div className="template-art-status"><span><Heart size={10} /> 1</span><span><Eye size={10} /> 61</span><span>✦ Meow member</span></div>
      <div className="template-art-widget"><span className="template-art-disc"><Music2 size={18} /></span><div><strong>Những ngày bình yên</strong><p>Meow · chill playlist</p><span className="template-art-progress" /></div><Play size={15} /></div>
    </div>
  </div>;
}