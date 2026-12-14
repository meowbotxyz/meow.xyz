import { bioBackground, galleryBackground } from "./meow-public";

export type BioTemplate = { id: number; name: string; author: string; tag: string; uses: number; stars: number; official: boolean; theme: string; image: string; mood: string };
export const bioTemplates: BioTemplate[] = [
  { id: 110, name: "Giữa ngàn vì sao", author: "@meowstudio", tag: "cute", uses: 5616, stars: 411, official: true, theme: "starlight", image: galleryBackground, mood: "Một chút mơ, một chút thương." },
  { id: 111, name: "Tuyết trắng", author: "@mimi", tag: "modern", uses: 1254, stars: 170, official: true, theme: "snow", image: galleryBackground, mood: "Bình yên trong những điều giản dị." },
  { id: 112, name: "Đêm không màu", author: "@noir", tag: "dark", uses: 3293, stars: 220, official: false, theme: "noir", image: galleryBackground, mood: "Để âm nhạc nói thay lời." },
  { id: 113, name: "Chạm vào đại dương", author: "@kitty", tag: "anime", uses: 2478, stars: 306, official: true, theme: "ocean", image: bioBackground, mood: "Mang theo mùa hè của riêng mình." },
  { id: 114, name: "Khu vườn trong mơ", author: "@luna", tag: "nature", uses: 1840, stars: 193, official: false, theme: "garden", image: galleryBackground, mood: "Hẹn nhau ở một nơi thật xanh." },
  { id: 115, name: "Gửi một chiếc ôm", author: "@nana", tag: "romantic", uses: 986, stars: 128, official: false, theme: "rose", image: galleryBackground, mood: "Những ngày dịu dàng, có bạn." },
];
export function getBioTemplate(value: unknown) {
  return bioTemplates.find((template) => template.id === Number(value));
}
export function templateProfilePath(username: string, id: number) {
  return `/u/${encodeURIComponent(username)}?templateId=${id}`;
}