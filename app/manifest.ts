import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/$/, "");
  return {
    name: "训练助手",
    short_name: "训练助手",
    description: "聚焦训练进行中辅助、休息倒计时和训练记录的健身训练助手。",
    start_url: "./index.html",
    scope: "./",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0f172a",
    lang: "zh-CN",
    orientation: "portrait",
    icons: [{
      src: `${basePath}/icon`,
      sizes: "512x512",
      type: "image/png",
    }],
  };
}
