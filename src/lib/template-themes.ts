import { InvitationTemplate } from "@/types/invitme";

export type WeddingKitId =
  | "garden"
  | "nusantara"
  | "ivory"
  | "boho"
  | "ocean"
  | "mono"
  | "sakura"
  | "emerald"
  | "fleur"
  | "celestial";

export interface TemplateThemeConfig {
  key: InvitationTemplate["componentKey"];
  kitId: WeddingKitId;
  kitName: string;
  kitBg: string;
  kitAccent: string;
  kitFg: string;
  kitIsDark: boolean;
  frameUrl: string;
  ornamentUrl: string;
  coverSvgUrl: string;
  sampleOverline: string;
  sampleTitle: string;
  sampleMeta: string;
  layoutLabel: string;
  motifLabel: string;
  fontLabel: string;
  headingFont: string;
  bodyFont: string;
  primary: string;
  secondary: string;
  gold: string;
  canvasBg: string;
  surfaceBg: string;
  stageFill: string;
  deepFill: string;
  textColor: string;
  mutedColor: string;
  borderColor: string;
  motifCssUrl: string;
  motifSize: string;
}

function toDataUri(svg: string): string {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const TEMPLATE_THEMES: Record<
  InvitationTemplate["componentKey"],
  TemplateThemeConfig
> = {
  "botanical-ivory": {
    key: "botanical-ivory",
    kitId: "garden",
    kitName: "Secret Garden",
    kitBg: "#E0E5D5",
    kitAccent: "#70856B",
    kitFg: "#294534",
    kitIsDark: false,
    frameUrl: "/wedding/garden/frame.svg",
    ornamentUrl: "/wedding/garden/ornament.svg",
    coverSvgUrl: "/wedding/garden/cover-editable.svg",
    sampleOverline: "THE WEDDING OF",
    sampleTitle: "Rina & Adhi",
    sampleMeta: "22 November 2026 · Bogor",
    layoutLabel: "Botanical arch",
    motifLabel: "Secret Garden",
    fontLabel: "Cormorant Garamond & DM Sans",
    headingFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'DM Sans', Arial, sans-serif",
    primary: "#294534",
    secondary: "#70856B",
    gold: "#B45309",
    canvasBg: "#E8ECDF",
    surfaceBg: "#F7F7EF",
    stageFill: "#E8ECDF",
    deepFill: "#E0E5D5",
    textColor: "#294534",
    mutedColor: "#294534",
    borderColor: "#A5B39C",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64' fill='none'><path d='M8 56C14 38 26 24 44 12' stroke='#344832' stroke-opacity='0.08' stroke-width='1.2'/><ellipse cx='20' cy='38' rx='7' ry='3' transform='rotate(-35 20 38)' fill='#84977A' fill-opacity='0.1'/></svg>`
    ),
    motifSize: "64px 64px",
  },
  "forest-serif": {
    key: "forest-serif",
    kitId: "nusantara",
    kitName: "Nusantara Heritage",
    kitBg: "#4A251C",
    kitAccent: "#C69A57",
    kitFg: "#F9E9CE",
    kitIsDark: true,
    frameUrl: "/wedding/nusantara/frame.svg",
    ornamentUrl: "/wedding/nusantara/ornament.svg",
    coverSvgUrl: "/wedding/nusantara/cover-editable.svg",
    sampleOverline: "UNDANGAN RESEPSI",
    sampleTitle: "Nadia & Bima",
    sampleMeta: "14 Desember 2026 · Yogyakarta",
    layoutLabel: "Pendopo heritage",
    motifLabel: "Nusantara Heritage",
    fontLabel: "Lora & DM Sans",
    headingFont: "'Lora', Georgia, serif",
    bodyFont: "'DM Sans', Arial, sans-serif",
    primary: "#512F22",
    secondary: "#C69A57",
    gold: "#B78B48",
    canvasBg: "#EBD5B7",
    surfaceBg: "#F5E7D0",
    stageFill: "#EBD5B7",
    deepFill: "#4A251C",
    textColor: "#512F22",
    mutedColor: "#512F22",
    borderColor: "#A77944",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none'><circle cx='24' cy='24' r='2' fill='#513021' fill-opacity='0.1'/><ellipse cx='24' cy='12' rx='5' ry='9' stroke='#B78B48' stroke-opacity='0.14' stroke-width='1'/><ellipse cx='24' cy='36' rx='5' ry='9' stroke='#B78B48' stroke-opacity='0.14' stroke-width='1'/></svg>`
    ),
    motifSize: "48px 48px",
  },
  "linen-pressed": {
    key: "linen-pressed",
    kitId: "ivory",
    kitName: "Eternal Ivory",
    kitBg: "#F4F0E7",
    kitAccent: "#9C7C59",
    kitFg: "#292925",
    kitIsDark: false,
    frameUrl: "/wedding/ivory/frame.svg",
    ornamentUrl: "/wedding/ivory/ornament.svg",
    coverSvgUrl: "/wedding/ivory/cover-editable.svg",
    sampleOverline: "ETERNAL IVORY",
    sampleTitle: "Clara & Reza",
    sampleMeta: "22 November 2026 · Jakarta",
    layoutLabel: "Editorial letterpress",
    motifLabel: "Eternal Ivory",
    fontLabel: "Bodoni Moda & DM Sans",
    headingFont: "'Bodoni Moda', Georgia, serif",
    bodyFont: "'DM Sans', Arial, sans-serif",
    primary: "#292925",
    secondary: "#9C7C59",
    gold: "#A18B70",
    canvasBg: "#EDE6DB",
    surfaceBg: "#FDFBF7",
    stageFill: "#EDE6DB",
    deepFill: "#F4F0E7",
    textColor: "#292925",
    mutedColor: "#292925",
    borderColor: "#B6A495",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32' fill='none'><path d='M16 12V20M12 16H20' stroke='#A18B70' stroke-opacity='0.16' stroke-width='1'/></svg>`
    ),
    motifSize: "32px 32px",
  },
  "clay-minimal": {
    key: "clay-minimal",
    kitId: "boho",
    kitName: "Bohemian Soul",
    kitBg: "#E9B89E",
    kitAccent: "#AD5A3C",
    kitFg: "#50251D",
    kitIsDark: false,
    frameUrl: "/wedding/boho/frame.svg",
    ornamentUrl: "/wedding/boho/ornament.svg",
    coverSvgUrl: "/wedding/boho/cover-editable.svg",
    sampleOverline: "ULANG TAHUN CERIA",
    sampleTitle: "Arkana ke-4",
    sampleMeta: "5 Desember 2026 · 10.00 WIB",
    layoutLabel: "Organic arch",
    motifLabel: "Bohemian Soul",
    fontLabel: "Lora & Jost",
    headingFont: "'Lora', Georgia, serif",
    bodyFont: "'Jost', Arial, sans-serif",
    primary: "#62392C",
    secondary: "#AD5A3C",
    gold: "#D97706",
    canvasBg: "#EEDAC8",
    surfaceBg: "#FFF4E9",
    stageFill: "#EEDAC8",
    deepFill: "#E9B89E",
    textColor: "#62392C",
    mutedColor: "#62392C",
    borderColor: "#C68769",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56' fill='none'><circle cx='14' cy='16' r='2.5' fill='#B86D4C' fill-opacity='0.16'/><path d='M36 32 Q42 22 48 32' stroke='#B86D4C' stroke-opacity='0.14' stroke-width='1.2'/></svg>`
    ),
    motifSize: "56px 56px",
  },
  "sage-garden": {
    key: "sage-garden",
    kitId: "ocean",
    kitName: "Ocean Serenity",
    kitBg: "#E6EFF0",
    kitAccent: "#558A9D",
    kitFg: "#224E63",
    kitIsDark: false,
    frameUrl: "/wedding/ocean/frame.svg",
    ornamentUrl: "/wedding/ocean/ornament.svg",
    coverSvgUrl: "/wedding/ocean/cover-editable.svg",
    sampleOverline: "TASYAKURAN AQIQAH",
    sampleTitle: "Alesha Zahra",
    sampleMeta: "Putri Bpk. Budi & Ibu Rani",
    layoutLabel: "Coastal waves",
    motifLabel: "Ocean Serenity",
    fontLabel: "Cormorant Garamond & DM Sans",
    headingFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'DM Sans', Arial, sans-serif",
    primary: "#224E63",
    secondary: "#558A9D",
    gold: "#C58B32",
    canvasBg: "#D9E8EA",
    surfaceBg: "#F6FAF9",
    stageFill: "#D9E8EA",
    deepFill: "#E6EFF0",
    textColor: "#224E63",
    mutedColor: "#224E63",
    borderColor: "#8CB2BD",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='36' viewBox='0 0 56 36' fill='none'><path d='M0 18 Q14 8 28 18 T56 18' stroke='#528FA8' stroke-opacity='0.14' stroke-width='1.2'/></svg>`
    ),
    motifSize: "56px 36px",
  },
  "olive-classic": {
    key: "olive-classic",
    kitId: "mono",
    kitName: "Monochrome",
    kitBg: "#17191D",
    kitAccent: "#A5A7A8",
    kitFg: "#F7F7F4",
    kitIsDark: true,
    frameUrl: "/wedding/mono/frame.svg",
    ornamentUrl: "/wedding/mono/ornament.svg",
    coverSvgUrl: "/wedding/mono/cover-editable.svg",
    sampleOverline: "SYUKURAN WISUDA",
    sampleTitle: "Dimas Mahendra",
    sampleMeta: "29 November 2026 · S.Kom",
    layoutLabel: "Cinematic editorial",
    motifLabel: "Monochrome Editorial",
    fontLabel: "Bodoni Moda & Jost",
    headingFont: "'Bodoni Moda', Georgia, serif",
    bodyFont: "'Jost', Arial, sans-serif",
    primary: "#252527",
    secondary: "#A5A7A8",
    gold: "#888888",
    canvasBg: "#E2E2E0",
    surfaceBg: "#F2F2F1",
    stageFill: "#E2E2E0",
    deepFill: "#17191D",
    textColor: "#252527",
    mutedColor: "#252527",
    borderColor: "#8C8E90",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40' fill='none'><path d='M0 40L40 0' stroke='#171717' stroke-opacity='0.05' stroke-width='1'/></svg>`
    ),
    motifSize: "40px 40px",
  },
  "terracotta-warm": {
    key: "terracotta-warm",
    kitId: "sakura",
    kitName: "Sakura Dreams",
    kitBg: "#F0EBDD",
    kitAccent: "#A24F3C",
    kitFg: "#36382F",
    kitIsDark: false,
    frameUrl: "/wedding/sakura/frame.svg",
    ornamentUrl: "/wedding/sakura/ornament.svg",
    coverSvgUrl: "/wedding/sakura/cover-editable.svg",
    sampleOverline: "REUNI & GALA",
    sampleTitle: "Temu Kolega 2026",
    sampleMeta: "18 Desember 2026 · Bandung",
    layoutLabel: "Japanese floral",
    motifLabel: "Sakura Dreams",
    fontLabel: "Lora & Jost",
    headingFont: "'Lora', Georgia, serif",
    bodyFont: "'Jost', Arial, sans-serif",
    primary: "#36382F",
    secondary: "#A24F3C",
    gold: "#D97706",
    canvasBg: "#EAE4D3",
    surfaceBg: "#FBF8F0",
    stageFill: "#EAE4D3",
    deepFill: "#F0EBDD",
    textColor: "#36382F",
    mutedColor: "#36382F",
    borderColor: "#AE9D85",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56' fill='none'><circle cx='28' cy='28' r='4' fill='#B85454' fill-opacity='0.08'/><circle cx='12' cy='12' r='2' fill='#B85454' fill-opacity='0.12'/></svg>`
    ),
    motifSize: "56px 56px",
  },
  "emerald-heirloom": {
    key: "emerald-heirloom",
    kitId: "emerald",
    kitName: "Emerald Royal",
    kitBg: "#113A35",
    kitAccent: "#C99B53",
    kitFg: "#F6EAD0",
    kitIsDark: true,
    frameUrl: "/wedding/emerald/frame.svg",
    ornamentUrl: "/wedding/emerald/ornament.svg",
    coverSvgUrl: "/wedding/emerald/cover-editable.svg",
    sampleOverline: "WALIMATUL URSY",
    sampleTitle: "Ayu & Mahendra",
    sampleMeta: "19 Desember 2026 · Solo",
    layoutLabel: "Art Deco royal",
    motifLabel: "Emerald Royal",
    fontLabel: "Cormorant Garamond & DM Sans",
    headingFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'DM Sans', Arial, sans-serif",
    primary: "#244640",
    secondary: "#C99B53",
    gold: "#C9A45C",
    canvasBg: "#E7DECA",
    surfaceBg: "#F5F0E5",
    stageFill: "#E7DECA",
    deepFill: "#113A35",
    textColor: "#244640",
    mutedColor: "#244640",
    borderColor: "#B79A62",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none'><path d='M24 4L44 24L24 44L4 24Z' stroke='#C9A45C' stroke-opacity='0.18' stroke-width='1'/></svg>`
    ),
    motifSize: "48px 48px",
  },
  "canopy-atelier": {
    key: "canopy-atelier",
    kitId: "fleur",
    kitName: "Fleur Amour",
    kitBg: "#F6E3E5",
    kitAccent: "#B26980",
    kitFg: "#633B49",
    kitIsDark: false,
    frameUrl: "/wedding/fleur/frame.svg",
    ornamentUrl: "/wedding/fleur/ornament.svg",
    coverSvgUrl: "/wedding/fleur/cover-editable.svg",
    sampleOverline: "FLEUR AMOUR",
    sampleTitle: "Larissa & Devan",
    sampleMeta: "27 Desember 2026 · Bogor",
    layoutLabel: "Oval floral",
    motifLabel: "Fleur Amour",
    fontLabel: "Playfair Display & DM Sans",
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'DM Sans', Arial, sans-serif",
    primary: "#633B49",
    secondary: "#B26980",
    gold: "#C88A36",
    canvasBg: "#F0DCE0",
    surfaceBg: "#FFF8F6",
    stageFill: "#F0DCE0",
    deepFill: "#F6E3E5",
    textColor: "#633B49",
    mutedColor: "#633B49",
    borderColor: "#D0A2AE",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52' fill='none'><circle cx='26' cy='26' r='5' stroke='#C48F99' stroke-opacity='0.18' stroke-width='1'/></svg>`
    ),
    motifSize: "52px 52px",
  },
  "solstice-grand": {
    key: "solstice-grand",
    kitId: "celestial",
    kitName: "Celestial Night",
    kitBg: "#192740",
    kitAccent: "#B79B69",
    kitFg: "#F5E8CF",
    kitIsDark: true,
    frameUrl: "/wedding/celestial/frame.svg",
    ornamentUrl: "/wedding/celestial/ornament.svg",
    coverSvgUrl: "/wedding/celestial/cover-editable.svg",
    sampleOverline: "CELESTIAL NIGHT",
    sampleTitle: "Sora & Rayhan",
    sampleMeta: "10 Januari 2027 · Ubud, Bali",
    layoutLabel: "Celestial orbit",
    motifLabel: "Celestial Night",
    fontLabel: "Cormorant Garamond & DM Sans",
    headingFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'DM Sans', Arial, sans-serif",
    primary: "#263D5B",
    secondary: "#B79B69",
    gold: "#D9B66D",
    canvasBg: "#DCE3EE",
    surfaceBg: "#EDF0F5",
    stageFill: "#DCE3EE",
    deepFill: "#192740",
    textColor: "#263D5B",
    mutedColor: "#263D5B",
    borderColor: "#A6A7B4",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64' fill='none'><path d='M32 14L34 22L42 24L34 26L32 34L30 26L22 24L30 22Z' fill='#D9B66D' fill-opacity='0.16'/></svg>`
    ),
    motifSize: "64px 64px",
  },
};

export function getTemplateTheme(
  componentKey: InvitationTemplate["componentKey"]
): TemplateThemeConfig {
  return (
    TEMPLATE_THEMES[componentKey] || TEMPLATE_THEMES["botanical-ivory"]
  );
}
