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
    kitBg: "#F9F6ED",
    kitAccent: "#84977A",
    kitFg: "#344832",
    kitIsDark: false,
    frameUrl: "/wedding/garden/frame.svg",
    ornamentUrl: "/wedding/garden/ornament.svg",
    coverSvgUrl: "/wedding/garden/cover-editable.svg",
    sampleOverline: "THE WEDDING OF",
    sampleTitle: "Rina & Adhi",
    sampleMeta: "22 November 2026 · Bogor",
    layoutLabel: "Lengkung Botani",
    motifLabel: "Secret Garden",
    fontLabel: "Cormorant & Jakarta",
    headingFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#344832",
    secondary: "#84977A",
    gold: "#B45309",
    canvasBg: "#F9F6ED",
    surfaceBg: "#FFFDF9",
    stageFill: "#E6EFE2",
    deepFill: "#344832",
    textColor: "#243322",
    mutedColor: "#546652",
    borderColor: "#CFDDC9",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64' fill='none'><path d='M8 56C14 38 26 24 44 12' stroke='#344832' stroke-opacity='0.08' stroke-width='1.2'/><ellipse cx='20' cy='38' rx='7' ry='3' transform='rotate(-35 20 38)' fill='#84977A' fill-opacity='0.1'/></svg>`
    ),
    motifSize: "64px 64px",
  },
  "forest-serif": {
    key: "forest-serif",
    kitId: "nusantara",
    kitName: "Nusantara Heritage",
    kitBg: "#513021",
    kitAccent: "#B78B48",
    kitFg: "#E9D3AD",
    kitIsDark: true,
    frameUrl: "/wedding/nusantara/frame.svg",
    ornamentUrl: "/wedding/nusantara/ornament.svg",
    coverSvgUrl: "/wedding/nusantara/cover-editable.svg",
    sampleOverline: "UNDANGAN RESEPSI",
    sampleTitle: "Nadia & Bima",
    sampleMeta: "14 Desember 2026 · Yogyakarta",
    layoutLabel: "Sidebar Pendopo",
    motifLabel: "Nusantara Heritage",
    fontLabel: "Playfair & Raleway",
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "var(--font-raleway), sans-serif",
    primary: "#513021",
    secondary: "#B78B48",
    gold: "#B78B48",
    canvasBg: "#F7EFE4",
    surfaceBg: "#FFFBF5",
    stageFill: "#EFE0CC",
    deepFill: "#513021",
    textColor: "#2C1A10",
    mutedColor: "#6E503D",
    borderColor: "#DFC4A0",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none'><circle cx='24' cy='24' r='2' fill='#513021' fill-opacity='0.1'/><ellipse cx='24' cy='12' rx='5' ry='9' stroke='#B78B48' stroke-opacity='0.14' stroke-width='1'/><ellipse cx='24' cy='36' rx='5' ry='9' stroke='#B78B48' stroke-opacity='0.14' stroke-width='1'/></svg>`
    ),
    motifSize: "48px 48px",
  },
  "linen-pressed": {
    key: "linen-pressed",
    kitId: "ivory",
    kitName: "Eternal Ivory",
    kitBg: "#F7F3EA",
    kitAccent: "#A18B70",
    kitFg: "#514438",
    kitIsDark: false,
    frameUrl: "/wedding/ivory/frame.svg",
    ornamentUrl: "/wedding/ivory/ornament.svg",
    coverSvgUrl: "/wedding/ivory/cover-editable.svg",
    sampleOverline: "ETERNAL IVORY",
    sampleTitle: "Clara & Reza",
    sampleMeta: "22 November 2026 · Jakarta",
    layoutLabel: "Swiss Letterpress",
    motifLabel: "Eternal Ivory",
    fontLabel: "Space Grotesk & Jakarta",
    headingFont: "'Space Grotesk', sans-serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#514438",
    secondary: "#A18B70",
    gold: "#A18B70",
    canvasBg: "#F7F3EA",
    surfaceBg: "#FFFDF9",
    stageFill: "#EDE5D6",
    deepFill: "#514438",
    textColor: "#332A22",
    mutedColor: "#6B5D4F",
    borderColor: "#DCD0BE",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32' fill='none'><path d='M16 12V20M12 16H20' stroke='#A18B70' stroke-opacity='0.16' stroke-width='1'/></svg>`
    ),
    motifSize: "32px 32px",
  },
  "clay-minimal": {
    key: "clay-minimal",
    kitId: "boho",
    kitName: "Bohemian Soul",
    kitBg: "#FAF0E3",
    kitAccent: "#B86D4C",
    kitFg: "#79452F",
    kitIsDark: false,
    frameUrl: "/wedding/boho/frame.svg",
    ornamentUrl: "/wedding/boho/ornament.svg",
    coverSvgUrl: "/wedding/boho/cover-editable.svg",
    sampleOverline: "ULANG TAHUN CERIA",
    sampleTitle: "Arkana ke-4",
    sampleMeta: "5 Desember 2026 · 10.00 WIB",
    layoutLabel: "Karnaval Ceria",
    motifLabel: "Bohemian Soul",
    fontLabel: "Fredoka & Nunito",
    headingFont: "'Fredoka', sans-serif",
    bodyFont: "'Nunito', sans-serif",
    primary: "#79452F",
    secondary: "#B86D4C",
    gold: "#D97706",
    canvasBg: "#FAF0E3",
    surfaceBg: "#FFFCF8",
    stageFill: "#F5DFC6",
    deepFill: "#79452F",
    textColor: "#3D2217",
    mutedColor: "#785340",
    borderColor: "#E8C6A8",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56' fill='none'><circle cx='14' cy='16' r='2.5' fill='#B86D4C' fill-opacity='0.16'/><path d='M36 32 Q42 22 48 32' stroke='#B86D4C' stroke-opacity='0.14' stroke-width='1.2'/></svg>`
    ),
    motifSize: "56px 56px",
  },
  "sage-garden": {
    key: "sage-garden",
    kitId: "ocean",
    kitName: "Ocean Serenity",
    kitBg: "#F4F9FA",
    kitAccent: "#528FA8",
    kitFg: "#285D80",
    kitIsDark: false,
    frameUrl: "/wedding/ocean/frame.svg",
    ornamentUrl: "/wedding/ocean/ornament.svg",
    coverSvgUrl: "/wedding/ocean/cover-editable.svg",
    sampleOverline: "TASYAKURAN AQIQAH",
    sampleTitle: "Alesha Zahra",
    sampleMeta: "Putri Bpk. Budi & Ibu Rani",
    layoutLabel: "Kubah Aqiqah",
    motifLabel: "Ocean Serenity",
    fontLabel: "Amiri & Jakarta",
    headingFont: "'Amiri', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#285D80",
    secondary: "#528FA8",
    gold: "#C58B32",
    canvasBg: "#F4F9FA",
    surfaceBg: "#FBFDFF",
    stageFill: "#DDEEF4",
    deepFill: "#285D80",
    textColor: "#16354A",
    mutedColor: "#4A728A",
    borderColor: "#C1DCE6",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='36' viewBox='0 0 56 36' fill='none'><path d='M0 18 Q14 8 28 18 T56 18' stroke='#528FA8' stroke-opacity='0.14' stroke-width='1.2'/></svg>`
    ),
    motifSize: "56px 36px",
  },
  "olive-classic": {
    key: "olive-classic",
    kitId: "mono",
    kitName: "Monochrome",
    kitBg: "#171717",
    kitAccent: "#888888",
    kitFg: "#F4F4F4",
    kitIsDark: true,
    frameUrl: "/wedding/mono/frame.svg",
    ornamentUrl: "/wedding/mono/ornament.svg",
    coverSvgUrl: "/wedding/mono/cover-editable.svg",
    sampleOverline: "SYUKURAN WISUDA",
    sampleTitle: "Dimas Mahendra",
    sampleMeta: "29 November 2026 · S.Kom",
    layoutLabel: "Piagam Akademik",
    motifLabel: "Monochrome Editorial",
    fontLabel: "Libre Baskerville",
    headingFont: "'Libre Baskerville', Georgia, serif",
    bodyFont: "var(--font-raleway), sans-serif",
    primary: "#1F2937",
    secondary: "#6B7280",
    gold: "#888888",
    canvasBg: "#F4F4F4",
    surfaceBg: "#FFFFFF",
    stageFill: "#E5E7EB",
    deepFill: "#171717",
    textColor: "#171717",
    mutedColor: "#525252",
    borderColor: "#D4D4D4",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40' fill='none'><path d='M0 40L40 0' stroke='#171717' stroke-opacity='0.05' stroke-width='1'/></svg>`
    ),
    motifSize: "40px 40px",
  },
  "terracotta-warm": {
    key: "terracotta-warm",
    kitId: "sakura",
    kitName: "Sakura Dreams",
    kitBg: "#FFF6E9",
    kitAccent: "#B85454",
    kitFg: "#713C40",
    kitIsDark: false,
    frameUrl: "/wedding/sakura/frame.svg",
    ornamentUrl: "/wedding/sakura/ornament.svg",
    coverSvgUrl: "/wedding/sakura/cover-editable.svg",
    sampleOverline: "REUNI & GALA",
    sampleTitle: "Temu Kolega 2026",
    sampleMeta: "18 Desember 2026 · Bandung",
    layoutLabel: "Tiket Gala Pass",
    motifLabel: "Sakura Dreams",
    fontLabel: "Syne & Jakarta",
    headingFont: "'Syne', sans-serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#713C40",
    secondary: "#B85454",
    gold: "#D97706",
    canvasBg: "#FFF6E9",
    surfaceBg: "#FFFDF9",
    stageFill: "#FBE5E5",
    deepFill: "#713C40",
    textColor: "#3D1E21",
    mutedColor: "#785155",
    borderColor: "#EBC8C8",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56' fill='none'><circle cx='28' cy='28' r='4' fill='#B85454' fill-opacity='0.08'/><circle cx='12' cy='12' r='2' fill='#B85454' fill-opacity='0.12'/></svg>`
    ),
    motifSize: "56px 56px",
  },
  "emerald-heirloom": {
    key: "emerald-heirloom",
    kitId: "emerald",
    kitName: "Emerald Royal",
    kitBg: "#123C32",
    kitAccent: "#C9A45C",
    kitFg: "#F6EFDD",
    kitIsDark: true,
    frameUrl: "/wedding/emerald/frame.svg",
    ornamentUrl: "/wedding/emerald/ornament.svg",
    coverSvgUrl: "/wedding/emerald/cover-editable.svg",
    sampleOverline: "WALIMATUL URSY",
    sampleTitle: "Ayu & Mahendra",
    sampleMeta: "19 Desember 2026 · Solo",
    layoutLabel: "Mahkota Songket",
    motifLabel: "Emerald Royal",
    fontLabel: "Cinzel & Jakarta",
    headingFont: "'Cinzel', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#123C32",
    secondary: "#2D6A5B",
    gold: "#C9A45C",
    canvasBg: "#ECF5F1",
    surfaceBg: "#FDFBF5",
    stageFill: "#D5EAE2",
    deepFill: "#123C32",
    textColor: "#0F2F27",
    mutedColor: "#40635A",
    borderColor: "#DFC896",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none'><path d='M24 4L44 24L24 44L4 24Z' stroke='#C9A45C' stroke-opacity='0.18' stroke-width='1'/></svg>`
    ),
    motifSize: "48px 48px",
  },
  "canopy-atelier": {
    key: "canopy-atelier",
    kitId: "fleur",
    kitName: "Fleur Amour",
    kitBg: "#F3DDE1",
    kitAccent: "#C48F99",
    kitFg: "#855663",
    kitIsDark: false,
    frameUrl: "/wedding/fleur/frame.svg",
    ornamentUrl: "/wedding/fleur/ornament.svg",
    coverSvgUrl: "/wedding/fleur/cover-editable.svg",
    sampleOverline: "FLEUR AMOUR",
    sampleTitle: "Larissa & Devan",
    sampleMeta: "27 Desember 2026 · Bogor",
    layoutLabel: "Rumah Kaca Editorial",
    motifLabel: "Fleur Amour",
    fontLabel: "Bodoni & Jakarta",
    headingFont: "'Bodoni Moda', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#855663",
    secondary: "#C48F99",
    gold: "#C88A36",
    canvasBg: "#F3DDE1",
    surfaceBg: "#FFFDFD",
    stageFill: "#F6E5E8",
    deepFill: "#855663",
    textColor: "#42272F",
    mutedColor: "#7A5660",
    borderColor: "#E4C4CA",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52' fill='none'><circle cx='26' cy='26' r='5' stroke='#C48F99' stroke-opacity='0.18' stroke-width='1'/></svg>`
    ),
    motifSize: "52px 52px",
  },
  "solstice-grand": {
    key: "solstice-grand",
    kitId: "celestial",
    kitName: "Celestial Night",
    kitBg: "#101D39",
    kitAccent: "#D9B66D",
    kitFg: "#E3E8F2",
    kitIsDark: true,
    frameUrl: "/wedding/celestial/frame.svg",
    ornamentUrl: "/wedding/celestial/ornament.svg",
    coverSvgUrl: "/wedding/celestial/cover-editable.svg",
    sampleOverline: "CELESTIAL NIGHT",
    sampleTitle: "Sora & Rayhan",
    sampleMeta: "10 Januari 2027 · Ubud, Bali",
    layoutLabel: "Triptych Solstis",
    motifLabel: "Celestial Night",
    fontLabel: "DM Serif & Nunito",
    headingFont: "'DM Serif Display', Georgia, serif",
    bodyFont: "'Nunito', sans-serif",
    primary: "#101D39",
    secondary: "#3B5284",
    gold: "#D9B66D",
    canvasBg: "#EEF1F7",
    surfaceBg: "#FCFDFE",
    stageFill: "#DCE3F0",
    deepFill: "#101D39",
    textColor: "#101D39",
    mutedColor: "#4B5975",
    borderColor: "#CFD7E6",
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
