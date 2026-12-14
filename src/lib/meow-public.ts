import ocean from "@/assets/meow-ocean.jpg.asset.json";
import gallery from "@/assets/meow-gallery.jpg.asset.json";

export const bioBackground = ocean.url;
export const galleryBackground = gallery.url;
export const publicProfilePath = (username: string) => `/u/${encodeURIComponent(username)}`;

export function cleanUsername(value: string) {
  return value.trim().replace(/^@/, "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 32);
}

export const checkoutPlans = {
  premium: { name: "Premium", price: "4.99€", desc: "Mở khóa hiệu ứng, bố cục và huy hiệu nâng cao cho hồ sơ." },
  imagehost: { name: "Image Host", price: "3€", desc: "Lưu ảnh và clip với link ngắn và embed Discord tùy chỉnh." },
};

export const templateImages = [gallery.url, ocean.url];