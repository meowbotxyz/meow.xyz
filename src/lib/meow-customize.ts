export const CUSTOM_KEY = "meow_customize";
export type CustomizeState = {
  avatar: string; wallpaper: string; banner: string; cursor: string; sound: string; clickSound: string;
  displayName: string; location: string; bio: string; avatarStyle: string; avatarRotation: number;
  brightness: number; saturation: number; embed: string; embedSize: string;
  layout: string; sections: boolean; intro: boolean; comment: boolean; questions: boolean;
  expandBio: boolean; largeLinks: boolean; cardAlignment: string; infoAlignment: string;
  links: string[]; items: string[]; widgets: string[]; widgetSettings: Record<string, Record<string, string | boolean>>;
  autoComments: boolean;
  socialGap: number; socialColorMode: string; socialColor: string; socialGlow: boolean;
  widgetButtonColor: string; widgetUsername: boolean; widgetPlatformAvatar: boolean; widgetIconButtonColor: boolean;
  siteTitle: string; favicon: string; tabEffect: string; embedImage: string;
  colors: Record<string, string>; linkLayout: string; font: string; glow: number; blur: number; radius: number; templateTheme: string;
  backgroundEffect: string; pageEffect: string; motionEffect: string; effectColor: string;
  nameEffect: string; descriptionEffect: string; cardEffect: string; cardGlare: boolean; card3d: boolean;
  cursorEffect: string; clickEffect: string; cursorColor: string; visualizerColor: string; audioVisualizer: boolean; visualizerSensitivity: number; visualizerItems: boolean;
  parallax: boolean; videoAudio: boolean; likes: boolean; anonymousQuestions: boolean; signatures: boolean; titleEffect: boolean;
  volumeControl: boolean; hideViews: boolean; hideId: boolean; discordAvatar: boolean; discordDecoration: boolean;
  entryTitle: string; entrySubtitle: string; entryIcon: string; entryEffect: string; entranceEffect: string; entranceSpeed: string;
  guestSignatures: boolean; signatureStyle: string; asciiStyle: string; asciiEyes: string;
};
export const defaultCustomize: CustomizeState = {
  avatar: "", wallpaper: "", banner: "", cursor: "", sound: "", clickSound: "", displayName: "", location: "", bio: "",
  avatarStyle: "Tròn", avatarRotation: 0, brightness: 100, saturation: 100, embed: "Banner", embedSize: "Ảnh gốc",
  layout: "Grid", sections: false, intro: true, comment: false, questions: false, expandBio: true, largeLinks: false, cardAlignment: "Giữa", infoAlignment: "Cột", links: [], items: [], widgets: [], widgetSettings: {}, autoComments: false,
  socialGap: 10, socialColorMode: "Tùy chỉnh", socialColor: "#a78bfa", socialGlow: false,
  widgetButtonColor: "Mặc định", widgetUsername: true, widgetPlatformAvatar: false, widgetIconButtonColor: false,
  siteTitle: "", favicon: "", tabEffect: "Gõ chữ", embedImage: "",
  colors: { description: "#c4b5fd", name: "#eee7ff", tag: "#10091a", audio: "#a78bfa", background: "#08040d" },
  linkLayout: "Liên kết dạng thẻ", font: "Be Vietnam Pro", glow: 0, blur: 0, radius: 25, templateTheme: "",
  backgroundEffect: "Không", pageEffect: "Không", motionEffect: "Không", effectColor: "#a78bfa",
  nameEffect: "Không", descriptionEffect: "Không", cardEffect: "Không", cardGlare: false, card3d: false,
  cursorEffect: "None", clickEffect: "None", cursorColor: "#ffffff", visualizerColor: "#a78bfa", audioVisualizer: false, visualizerSensitivity: 20, visualizerItems: false,
  parallax: true, videoAudio: false, likes: true, anonymousQuestions: false, signatures: false, titleEffect: false,
  volumeControl: true, hideViews: false, hideId: false, discordAvatar: false, discordDecoration: false,
  entryTitle: "click to enter...", entrySubtitle: "", entryIcon: "", entryEffect: "Classic", entranceEffect: "Soft Rise", entranceSpeed: "Vừa",
  guestSignatures: false, signatureStyle: "Bloom", asciiStyle: "Bloom", asciiEyes: "Tự động",
};
export function readCustomize(): CustomizeState {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOM_KEY) ?? "{}") as Partial<CustomizeState>;
    const cursorEffect = saved.cursorEffect === "Trail" ? "Trailing" : saved.cursorEffect === "Sparkles" ? "Sparking" : saved.cursorEffect === "Snow" ? "Snowflakes" : saved.cursorEffect;
    const clickEffect = saved.clickEffect === "Heart" ? "Heartburst" : saved.clickEffect === "Star" ? "Starburst" : saved.clickEffect;
    return { ...defaultCustomize, ...saved, ...(cursorEffect ? { cursorEffect } : {}), ...(clickEffect ? { clickEffect } : {}), colors: { ...defaultCustomize.colors, ...(saved.colors ?? {}) } };
  }
  catch { return defaultCustomize; }
}
export function saveCustomize(value: CustomizeState) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(value)); return true; }
  catch { return false; }
}
