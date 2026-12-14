import type { SVGProps } from "react";

const paths: Record<string, string[]> = {
  overview: ["M256 144c0-26.5 21.5-48 48-48h32c26.5 0 48 21.5 48 48v352c0 26.5-21.5 48-48 48h-32c-26.5 0-48-21.5-48-48zM64 336c0-26.5 21.5-48 48-48h32c26.5 0 48 21.5 48 48v160c0 26.5-21.5 48-48 48h-32c-26.5 0-48-21.5-48-48zm432-176h32c26.5 0 48 21.5 48 48v288c0 26.5-21.5 48-48 48h-32c-26.5 0-48-21.5-48-48V208c0-26.5 21.5-48 48-48"],
  user: ["M21 20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 6 6 0 0 1 6-6h6a6 6 0 0 1 6 6m-9-8a5 5 0 1 0-5-5 5 5 0 0 0 5 5"],
  monitor: ["M19 3H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h6v2H7a1 1 0 0 0 0 2h10a1 1 0 0 0 0-2h-4v-2h6a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3m1 11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1Z"],
  template: ["M5 3h14a2 2 0 0 1 2 2v4H3V5a2 2 0 0 1 2-2m-2 8h7v10H5a2 2 0 0 1-2-2zm9 0h9v8a2 2 0 0 1-2 2h-7z"],
  premium: ["M12 2.2 14.5 3l2.7-.7 1.6 2.2 2.7.9.1 2.8 1.8 2.1-1.3 2.5.4 2.8-2.5 1.2-1.3 2.4-2.8-.4-2.2 1.7-2.2-1.7-2.8.4-1.3-2.4-2.5-1.2.4-2.8L4 10.2l1.8-2.1.1-2.8 2.7-.9L10.2 2.2z", "M12 6.5 13.6 10l3.8.5-2.8 2.6.7 3.8-3.3-1.9-3.3 1.9.7-3.8-2.8-2.6 3.8-.5z"],
  image: ["M3 5.5A2.5 2.5 0 0 1 5.5 3h13A2.5 2.5 0 0 1 21 5.5v13a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5z", "M21 16l-5-5-9 9", "M9 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4"],
};
const viewBoxes: Record<string, string> = { overview: "0 0 640 640" };

export function ZyoIcon({ name, size = 18, ...props }: { name: keyof typeof paths; size?: number } & SVGProps<SVGSVGElement>) {
  const isOutline = name === "image";
  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBoxes[name] ?? "0 0 24 24"}
      fill={isOutline ? "none" : "currentColor"}
      stroke={isOutline ? "currentColor" : undefined}
      strokeWidth={isOutline ? 2 : undefined}
      strokeLinecap={isOutline ? "round" : undefined}
      strokeLinejoin={isOutline ? "round" : undefined}
      aria-hidden="true"
      {...props}
    >
      {paths[name].map((d, index) => <path key={index} d={d} />)}
    </svg>
  );
}
