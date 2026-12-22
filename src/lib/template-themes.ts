import { InvitationTemplate } from "@/types/invitme";

export interface TemplateThemeConfig {
  key: InvitationTemplate["componentKey"];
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
    layoutLabel: "Lengkung Botani",
    motifLabel: "Sulur Daun Pakis",
    fontLabel: "Cormorant & Jakarta",
    headingFont: "'Cormorant Garamond', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#14532D",
    secondary: "#4D7C5D",
    gold: "#B45309",
    canvasBg: "#F3F8F1",
    surfaceBg: "#FFFDF9",
    stageFill: "#DCEFE2",
    deepFill: "#14532D",
    textColor: "#1B2A1E",
    mutedColor: "#4E6353",
    borderColor: "#CBE0CF",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64' fill='none'><path d='M8 56C14 38 26 24 44 12' stroke='#14532D' stroke-opacity='0.09' stroke-width='1.2'/><ellipse cx='20' cy='38' rx='7' ry='3' transform='rotate(-35 20 38)' fill='#4D7C5D' fill-opacity='0.08'/><ellipse cx='34' cy='26' rx='6' ry='2.5' transform='rotate(20 34 26)' fill='#14532D' fill-opacity='0.07'/><circle cx='50' cy='48' r='1.5' fill='#B45309' fill-opacity='0.14'/></svg>`
    ),
    motifSize: "64px 64px",
  },
  "forest-serif": {
    key: "forest-serif",
    layoutLabel: "Sidebar Pendopo",
    motifLabel: "Batik Kawung",
    fontLabel: "Playfair & Raleway",
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "var(--font-raleway), sans-serif",
    primary: "#6B3418",
    secondary: "#B46535",
    gold: "#D97706",
    canvasBg: "#FAF1E6",
    surfaceBg: "#FFFBF5",
    stageFill: "#F2DFC8",
    deepFill: "#5C2B12",
    textColor: "#2C1A10",
    mutedColor: "#75523E",
    borderColor: "#E5CBB0",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none'><circle cx='24' cy='24' r='2' fill='#6B3418' fill-opacity='0.12'/><ellipse cx='24' cy='12' rx='5' ry='9' stroke='#6B3418' stroke-opacity='0.09' stroke-width='1'/><ellipse cx='24' cy='36' rx='5' ry='9' stroke='#6B3418' stroke-opacity='0.09' stroke-width='1'/><ellipse cx='12' cy='24' rx='9' ry='5' stroke='#6B3418' stroke-opacity='0.09' stroke-width='1'/><ellipse cx='36' cy='24' rx='9' ry='5' stroke='#6B3418' stroke-opacity='0.09' stroke-width='1'/></svg>`
    ),
    motifSize: "48px 48px",
  },
  "linen-pressed": {
    key: "linen-pressed",
    layoutLabel: "Swiss Letterpress",
    motifLabel: "Grid Titik Presisi",
    fontLabel: "Space Grotesk & Mono",
    headingFont: "'Space Grotesk', sans-serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#0F4C5C",
    secondary: "#3B7A8C",
    gold: "#9A5B32",
    canvasBg: "#EEF6F7",
    surfaceBg: "#FFFFFF",
    stageFill: "#D5E9EC",
    deepFill: "#0D3B47",
    textColor: "#13292E",
    mutedColor: "#4A666E",
    borderColor: "#BED8DD",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32' fill='none'><path d='M16 12V20M12 16H20' stroke='#0F4C5C' stroke-opacity='0.1' stroke-width='1'/><circle cx='2' cy='2' r='1' fill='#0F4C5C' fill-opacity='0.12'/></svg>`
    ),
    motifSize: "32px 32px",
  },
  "clay-minimal": {
    key: "clay-minimal",
    layoutLabel: "Karnaval Ceria",
    motifLabel: "Konfeti & Bintang",
    fontLabel: "Fredoka & Nunito",
    headingFont: "'Fredoka', sans-serif",
    bodyFont: "'Nunito', sans-serif",
    primary: "#C2410C",
    secondary: "#0D9488",
    gold: "#F59E0B",
    canvasBg: "#FFF7EB",
    surfaceBg: "#FFFEFA",
    stageFill: "#FDE5C4",
    deepFill: "#9A3412",
    textColor: "#2E1A11",
    mutedColor: "#785340",
    borderColor: "#F5CFA4",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60' fill='none'><circle cx='12' cy='14' r='3' fill='#F59E0B' fill-opacity='0.18'/><circle cx='46' cy='42' r='2.5' fill='#0D9488' fill-opacity='0.16'/><path d='M42 12L44 17L49 17L45 20L46 25L42 22L38 25L39 20L35 17L40 17Z' fill='#C2410C' fill-opacity='0.12'/><rect x='14' y='44' width='6' height='3' rx='1.5' transform='rotate(-25 14 44)' fill='#C2410C' fill-opacity='0.14'/></svg>`
    ),
    motifSize: "60px 60px",
  },
  "sage-garden": {
    key: "sage-garden",
    layoutLabel: "Kubah Aqiqah",
    motifLabel: "Geometri Bintang 8",
    fontLabel: "Amiri & Jakarta",
    headingFont: "'Amiri', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#144D36",
    secondary: "#528E6C",
    gold: "#C58B32",
    canvasBg: "#EBF5EE",
    surfaceBg: "#FAFDFA",
    stageFill: "#D2E8D8",
    deepFill: "#103D2B",
    textColor: "#142B20",
    mutedColor: "#466857",
    borderColor: "#BBD9C4",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56' fill='none'><rect x='18' y='18' width='20' height='20' stroke='#144D36' stroke-opacity='0.09' stroke-width='1'/><rect x='18' y='18' width='20' height='20' transform='rotate(45 28 28)' stroke='#C58B32' stroke-opacity='0.12' stroke-width='1'/><circle cx='28' cy='28' r='2' fill='#144D36' fill-opacity='0.1'/></svg>`
    ),
    motifSize: "56px 56px",
  },
  "olive-classic": {
    key: "olive-classic",
    layoutLabel: "Piagam Akademik",
    motifLabel: "Garis Guilloche",
    fontLabel: "Libre Baskerville",
    headingFont: "'Libre Baskerville', Georgia, serif",
    bodyFont: "var(--font-raleway), sans-serif",
    primary: "#365314",
    secondary: "#65832D",
    gold: "#A16207",
    canvasBg: "#F5F8EC",
    surfaceBg: "#FFFFFF",
    stageFill: "#E3ECC9",
    deepFill: "#283E0E",
    textColor: "#1F2912",
    mutedColor: "#54633E",
    borderColor: "#CDDAA7",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40' fill='none'><path d='M0 40L40 0M-10 10L10 -10M30 50L50 30' stroke='#365314' stroke-opacity='0.06' stroke-width='1'/><circle cx='20' cy='20' r='1.5' fill='#A16207' fill-opacity='0.14'/></svg>`
    ),
    motifSize: "40px 40px",
  },
  "terracotta-warm": {
    key: "terracotta-warm",
    layoutLabel: "Tiket Gala Pass",
    motifLabel: "Herringbone Modern",
    fontLabel: "Syne & Jakarta",
    headingFont: "'Syne', sans-serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#8A2C0F",
    secondary: "#1E3A5F",
    gold: "#D97706",
    canvasBg: "#FAF0E6",
    surfaceBg: "#FFFDFB",
    stageFill: "#F2DBC6",
    deepFill: "#75250D",
    textColor: "#241914",
    mutedColor: "#6B5246",
    borderColor: "#E4C4A8",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40' fill='none'><path d='M0 20L20 0L40 20M0 40L20 20L40 40' stroke='#8A2C0F' stroke-opacity='0.07' stroke-width='1.2'/></svg>`
    ),
    motifSize: "40px 40px",
  },
  "emerald-heirloom": {
    key: "emerald-heirloom",
    layoutLabel: "Mahkota Songket",
    motifLabel: "Belah Ketupat Emas",
    fontLabel: "Cinzel & Cormorant",
    headingFont: "'Cinzel', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#064E3B",
    secondary: "#0F766E",
    gold: "#D97706",
    canvasBg: "#ECF7F2",
    surfaceBg: "#FDFBF5",
    stageFill: "#CCF0DF",
    deepFill: "#043927",
    textColor: "#0D2920",
    mutedColor: "#3D6155",
    borderColor: "#E8C988",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48' fill='none'><path d='M24 4L44 24L24 44L4 24Z' stroke='#D97706' stroke-opacity='0.14' stroke-width='1'/><path d='M24 14L34 24L24 34L14 24Z' fill='#064E3B' fill-opacity='0.05'/></svg>`
    ),
    motifSize: "48px 48px",
  },
  "canopy-atelier": {
    key: "canopy-atelier",
    layoutLabel: "Rumah Kaca Editorial",
    motifLabel: "Kisi Lengkung Kaca",
    fontLabel: "Bodoni & Jakarta",
    headingFont: "'Bodoni Moda', Georgia, serif",
    bodyFont: "'Plus Jakarta Sans', sans-serif",
    primary: "#5B2338",
    secondary: "#2E604C",
    gold: "#C88A36",
    canvasBg: "#F9F1F3",
    surfaceBg: "#FFFDFC",
    stageFill: "#E2EFE9",
    deepFill: "#471B2C",
    textColor: "#29171E",
    mutedColor: "#6B4F5A",
    borderColor: "#E2CCD3",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='52' height='52' viewBox='0 0 52 52' fill='none'><path d='M0 52V26C0 11.6 11.6 0 26 0C40.4 0 52 11.6 52 26V52' stroke='#5B2338' stroke-opacity='0.08' stroke-width='1'/><line x1='26' y1='0' x2='26' y2='52' stroke='#2E604C' stroke-opacity='0.07' stroke-width='1'/></svg>`
    ),
    motifSize: "52px 52px",
  },
  "solstice-grand": {
    key: "solstice-grand",
    layoutLabel: "Triptych Solstis",
    motifLabel: "Kipas Art Deco",
    fontLabel: "DM Serif & Nunito",
    headingFont: "'DM Serif Display', Georgia, serif",
    bodyFont: "'Nunito', sans-serif",
    primary: "#1B2A4A",
    secondary: "#C2592B",
    gold: "#D97706",
    canvasBg: "#F7F3EA",
    surfaceBg: "#FFFDF8",
    stageFill: "#F2DFCE",
    deepFill: "#16223C",
    textColor: "#172033",
    mutedColor: "#546078",
    borderColor: "#D9C6A8",
    motifCssUrl: toDataUri(
      `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='36' viewBox='0 0 64 36' fill='none'><path d='M0 36A32 32 0 0 1 64 36M8 36A24 24 0 0 1 56 36M16 36A16 16 0 0 1 48 36M32 36V4' stroke='#1B2A4A' stroke-opacity='0.08' stroke-width='1'/></svg>`
    ),
    motifSize: "64px 36px",
  },
};

export function getTemplateTheme(
  componentKey: InvitationTemplate["componentKey"]
): TemplateThemeConfig {
  return (
    TEMPLATE_THEMES[componentKey] || TEMPLATE_THEMES["botanical-ivory"]
  );
}
