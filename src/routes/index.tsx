import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { ArrowDown, ArrowRight, Check, Gem, Image, Menu, Sparkles, X } from "lucide-react";
import { Btn } from "@/components/meow/StatCard";
import { Checkout, type Plan } from "@/components/meow/Checkout";
import { MeowDialog } from "@/components/meow/MeowDialog";
import { cleanUsername } from "@/lib/meow-public";
import { saveProfile, useMeowUser } from "@/lib/meow-session";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "meow.xyz • One link. Entirely yours." },
    { name: "description", content: "One link for your music, socials, widgets, and everything that makes you you." },
    { property: "og:title", content: "meow.xyz • One link. Entirely yours." },
    { property: "og:description", content: "Your internet, brought to life." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Home,
});

const gallery = ["Shiky", "0xth1", "1unq", "3k1i", "Booij", "DinhHuy", "GinSama", "JML", "Melw_Tea", "apple", "Crvz1k", "FOX1E", "Keevvv", "MinhTien", "TDugz", "YoungH"];
const profileImage = (name: string) => `https://zyo.lol/template/img/landing-wall/${name}.webp`;

function Home() {
  const user = useMeowUser();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [pricing, setPricing] = useState(false);
  const [menu, setMenu] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const claim = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const handle = cleanUsername(username);
    if (!handle) return;
    saveProfile({ u: handle, t: handle, b: "" });
    void navigate({ to: user ? "/overview" : "/login" });
  };
  return <main className="zyo-landing">
    <section className="zyo-hero" id="home">
      <div className="zyo-wall" aria-hidden="true">{gallery.map((name, i) => <div className={`zyo-wall-card zyo-wall-${i % 4}`} key={name} style={{ backgroundImage: `url("${profileImage(name)}")` }} />)}</div>
      <div className="zyo-hero-shade" />
      <header className="zyo-nav">
        <Link to="/" className="zyo-wordmark"><span className="zyo-mark">m</span> meow.xyz</Link>
        <nav className={`zyo-nav-links ${menu ? "is-open" : ""}`}>
          <a href="#features" onClick={() => setMenu(false)}>Help Center</a>
          <a href="#community" onClick={() => setMenu(false)}>Partner</a>
          <button onClick={() => { setPricing(true); setMenu(false); }}>Pricing</button>
          <a href="#community" onClick={() => setMenu(false)}>Leaderboard</a>
          <Link to={user ? "/overview" : "/login"} className="zyo-nav-dashboard" onClick={() => setMenu(false)}>Dashboard <ArrowRight size={15} /></Link>
        </nav>
        <button className="zyo-menu-toggle" aria-label={menu ? "Close navigation" : "Open navigation"} onClick={() => setMenu(!menu)}>{menu ? <X size={20} /> : <Menu size={20} />}</button>
      </header>
        <div className="zyo-hero-bottom">
        <div className="zyo-hero-copy"><h1>One link.<br /><span>Entirely yours.</span></h1><p>Build a fast, expressive profile with real layouts, music, live widgets and the details that make it unmistakably you.</p></div>
        <div className="zyo-claim-wrap"><div className="zyo-count">Start with <strong>43,000+</strong> other creators now!</div><form className="zyo-claim" onSubmit={claim}><span>meow.xyz/</span><input aria-label="Choose your username" value={username} onChange={e => setUsername(cleanUsername(e.target.value))} maxLength={32} required placeholder="username" /><button type="submit">Claim <ArrowRight size={16} /></button></form></div>
      </div>
      <a href="#features" className="zyo-scroll" aria-label="Explore features"><ArrowDown size={17} /></a>
    </section>

    <section className="zyo-feature zyo-feature-widgets" id="features"><div className="zyo-feature-copy"><span className="zyo-kicker">MAKE IT YOURS</span><h2>Your internet,<br /><em>brought to life.</em></h2><p>Bring your profile to life with live widgets, custom themes, and all the little details that make it feel like you.</p><a href="#music" className="zyo-text-link">Explore the features <ArrowRight size={16} /></a></div><div className="zyo-showcase zyo-profile-showcase"><div className="zyo-demo-profile"><div className="zyo-demo-cover" style={{ backgroundImage: `url("${profileImage("Booij")}")` }} /><div className="zyo-demo-avatar">z</div><span className="zyo-demo-live">● ONLINE</span><h3>yourname</h3><p>making the internet feel a little more like home ✦</p><div className="zyo-demo-socials"><i>◎</i><i>♪</i><i>◉</i><i>✉</i></div><div className="zyo-demo-widget"><span className="zyo-demo-disc">♫</span><span><b>Now playing</b><small>After Hours · The Weeknd</small></span><span className="zyo-equalizer"><i /><i /><i /><i /></span></div><div className="zyo-demo-widget zyo-demo-discord"><span className="zyo-discord-mark">◉</span><span><b>Discord Presence</b><small>Listening to music</small></span><span className="zyo-presence-dot" /></div></div><div className="zyo-float-chip"><Sparkles size={15} /> 100+ ways to make it yours</div></div></section>

    <section className="zyo-feature zyo-feature-music" id="music"><div className="zyo-showcase zyo-music-showcase"><div className="zyo-lyrics-card"><div className="zyo-track-top"><span className="zyo-track-cover">♫</span><span><b>After Hours</b><small>The Weeknd · After Hours</small></span><span className="zyo-track-more">•••</span></div><div className="zyo-lyrics"><span>thought I almost died</span><strong>in my dream again</strong><span>fightin' for my life</span><span>I couldn't breathe again</span></div><div className="zyo-track-progress"><i /></div><div className="zyo-track-controls"><span>1:24</span><span>Ⅱ</span><span>3:58</span></div><div className="zyo-eq-large">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ animationDelay: `${i * 45}ms` }} />)}</div></div><span className="zyo-music-note">♫</span><span className="zyo-music-orb" /></div><div className="zyo-feature-copy"><span className="zyo-kicker">SET THE MOOD</span><h2>Miss your ex?<br /><em>We got you.</em></h2><p>Your page, your soundtrack. Add your favorite songs, synced lyrics, playlists, and visualizers that move with every beat.</p><a href="#domains" className="zyo-text-link">See what you can add <ArrowRight size={16} /></a></div></section>

    <section className="zyo-feature zyo-feature-domains" id="domains"><div className="zyo-feature-copy"><span className="zyo-kicker">YOUR NAME, YOUR PLACE</span><h2>Drop your link.<br /><em>It looks right.</em></h2><p>Give your page a home of its own with a custom domain. Keep it short, memorable, and unmistakably you.</p><div className="zyo-domain-pills"><span>yourname.meow.xyz <Check size={13} /></span><span>yourname.com <Check size={13} /></span></div></div><div className="zyo-showcase zyo-domain-showcase"><div className="zyo-domain-card"><span className="zyo-domain-lock">⌑</span><div><small>YOUR PERSONAL CORNER</small><h3>yourname.com</h3><p>Everything you want to share, one link away.</p></div><ArrowRight size={18} /></div><div className="zyo-domain-card zyo-domain-discord"><span className="zyo-discord-large">◉</span><div><small>CONNECTED COMMUNITY</small><h3>Discord, right here.</h3><p>Show your server and presence on your page.</p></div><span className="zyo-discord-online">online</span></div></div></section>

    <section className="zyo-compare" id="community"><span className="zyo-kicker">MADE FOR YOU</span><h2>More than a link in bio.</h2><p className="zyo-compare-sub">Everything you need to make your corner of the internet feel like yours.</p><div className="zyo-compare-table"><div className="zyo-compare-head"><span>FEATURES</span><b>meow.xyz</b><span>OTHERS</span></div>{[["Custom profile themes",true,true],["Live Discord presence",true,false],["Music and synced lyrics",true,false],["Custom cursor & effects",true,false],["Widgets and embeds",true,false],["Custom domains",true,false],["Free to get started",true,true]].map(([label,ours,theirs])=><div className="zyo-compare-row" key={String(label)}><span>{label}</span><strong>{ours ? <Check size={17} /> : "—"}</strong><span>{theirs ? <Check size={17} /> : "—"}</span></div>)}</div></section>

    <section className="zyo-final-cta"><div className="zyo-final-glow" /><span className="zyo-kicker">YOUR SPACE IS WAITING</span><h2>Make the internet<br /><em>a little more you.</em></h2><form className="zyo-claim zyo-claim-final" onSubmit={claim}><span>meow.xyz/</span><input aria-label="Choose your username" value={username} onChange={e => setUsername(cleanUsername(e.target.value))} maxLength={32} required placeholder="username" /><button type="submit">Claim your spot <ArrowRight size={16} /></button></form><p>Free to start. Yours to make.</p></section>
    <footer className="zyo-footer"><Link to="/" className="zyo-wordmark"><span className="zyo-mark">m</span> meow.xyz</Link><span>One link. Entirely yours.</span><nav><a href="#features">Help Center</a><a href="#community">Partner</a><button onClick={() => setPricing(true)}>Pricing</button><a href="#home">Back to top ↑</a></nav><small>© 2026 meow.xyz</small></footer>

    <MeowDialog open={pricing} onOpenChange={setPricing} title="Choose your plan"><div className="grid gap-3 sm:grid-cols-2"><Btn className="h-24 flex-col" onClick={() => { setPricing(false); setPlan("premium"); }}><Gem size={23} />Premium · 4.99€</Btn><Btn className="h-24 flex-col" onClick={() => { setPricing(false); setPlan("imagehost"); }}><Image size={23} />Image Host · 3€</Btn></div></MeowDialog>
    <Checkout plan={plan} user={user || username || "zyo"} onClose={() => setPlan(null)} />
  </main>;
}
