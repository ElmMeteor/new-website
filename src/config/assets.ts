import { publicUrl } from "./site.ts";

// 图片资源按业务含义命名；首页及详情页共用同一资源地址。
export const assets = {
  hero: publicUrl("assets/hero-it-team.jpg"),
  logo: publicUrl("assets/logo-hd.png"),
  vision: publicUrl("assets/vision-technology.jpg"),
  system: publicUrl("assets/service-system.jpg"),
  dx: publicUrl("assets/service-dx.jpg"),
  international: publicUrl("assets/service-global.jpg"),
  recycling: publicUrl("assets/service-recycling.jpg"),
  recruit: publicUrl("assets/recruit-team.jpg"),
} as const;
