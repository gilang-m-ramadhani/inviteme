"use client";

import React from "react";
import { InvitationTemplate } from "@/types/invitme";

export interface ArtworkPalette {
  primary: string;
  secondary: string;
  gold: string;
  canvasBg: string;
  stageFill: string;
  deepFill: string;
}

interface TemplateArtworkSvgProps {
  componentKey: InvitationTemplate["componentKey"];
  pal: ArtworkPalette;
  className?: string;
}

export function TemplateArtworkSvg({
  componentKey,
  pal,
  className = "w-full aspect-[18/11] rounded-lg block",
}: TemplateArtworkSvgProps) {
  switch (componentKey) {
    case "botanical-ivory":
      // 1. Daun Rimba Klasik — Botanical Arch, Layered Eucalyptus/Fern Fronds & Wax Seal
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />
          {/* Inner cream stationery frame */}
          <rect
            x="12"
            y="12"
            width="336"
            height="196"
            rx="8"
            fill="#FFFDF9"
            stroke={pal.primary}
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          {/* Cathedral botanical arch */}
          <path
            d="M84 208V96C84 44 120 22 180 22C240 22 276 44 276 96V208Z"
            fill={pal.stageFill}
            fillOpacity="0.55"
            stroke={pal.primary}
            strokeWidth="1.5"
          />
          <path
            d="M94 208V98C94 52 126 32 180 32C234 32 266 52 266 98V208"
            stroke={pal.primary}
            strokeOpacity="0.35"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {/* Left botanical eucalyptus & fern branch */}
          <path
            d="M36 196C42 152 56 112 88 76"
            stroke={pal.primary}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <ellipse cx="44" cy="166" rx="14" ry="7" transform="rotate(-35 44 166)" fill="#86EFAC" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="62" cy="154" rx="12" ry="6" transform="rotate(20 62 154)" fill="#BBF7D0" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="52" cy="134" rx="13" ry="6.5" transform="rotate(-40 52 134)" fill="#4D7C5D" fillOpacity="0.45" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="74" cy="122" rx="11" ry="5.5" transform="rotate(15 74 122)" fill="#86EFAC" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="66" cy="100" rx="12" ry="5.5" transform="rotate(-42 66 100)" fill="#BBF7D0" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="86" cy="84" rx="9" ry="4.5" transform="rotate(-15 86 84)" fill="#166534" fillOpacity="0.7" />
          <circle cx="42" cy="116" r="2.8" fill={pal.gold} />
          <circle cx="76" cy="142" r="2.4" fill={pal.gold} />

          {/* Right botanical branch (mirrored) */}
          <path
            d="M324 196C318 152 304 112 272 76"
            stroke={pal.primary}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <ellipse cx="316" cy="166" rx="14" ry="7" transform="rotate(35 316 166)" fill="#86EFAC" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="298" cy="154" rx="12" ry="6" transform="rotate(-20 298 154)" fill="#BBF7D0" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="308" cy="134" rx="13" ry="6.5" transform="rotate(40 308 134)" fill="#4D7C5D" fillOpacity="0.45" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="286" cy="122" rx="11" ry="5.5" transform="rotate(-15 286 122)" fill="#86EFAC" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="294" cy="100" rx="12" ry="5.5" transform="rotate(42 294 100)" fill="#BBF7D0" stroke={pal.primary} strokeWidth="1" />
          <ellipse cx="274" cy="84" rx="9" ry="4.5" transform="rotate(15 274 84)" fill="#166534" fillOpacity="0.7" />
          <circle cx="318" cy="116" r="2.8" fill={pal.gold} />
          <circle cx="284" cy="142" r="2.4" fill={pal.gold} />

          {/* Wax seal emblem */}
          <circle cx="180" cy="64" r="18" fill="#FEF3C7" stroke={pal.gold} strokeWidth="1.6" />
          <circle cx="180" cy="64" r="13.5" stroke={pal.gold} strokeOpacity="0.55" strokeWidth="1" strokeDasharray="2 2" />
          <text x="180" y="68" textAnchor="middle" fill={pal.gold} fontSize="11" fontFamily="Georgia, serif" fontWeight="700">
            R&amp;A
          </text>

          {/* Real typography preview */}
          <text x="180" y="102" textAnchor="middle" fill={pal.secondary} fontSize="8.5" fontFamily="sans-serif" letterSpacing="2.2" fontWeight="600">
            THE WEDDING OF
          </text>
          <text x="180" y="130" textAnchor="middle" fill={pal.primary} fontSize="22" fontFamily="Georgia, serif" fontWeight="700">
            Rina &amp; Adhi
          </text>
          <line x1="138" y1="144" x2="222" y2="144" stroke={pal.primary} strokeOpacity="0.3" strokeWidth="1" />
          <text x="180" y="162" textAnchor="middle" fill="#57534E" fontSize="10" fontFamily="sans-serif" fontWeight="600" letterSpacing="1.4">
            22 · 11 · 2026
          </text>
          <rect x="134" y="174" width="92" height="20" rx="10" fill={pal.primary} />
          <text x="180" y="187" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="sans-serif" fontWeight="600" letterSpacing="0.8">
            Buka Undangan
          </text>
        </svg>
      );

    case "forest-serif":
      // 2. Serat Kayu Jati — Teak Joglo Architecture Panel & Warm Parchment Editorial Split
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />
          {/* Left Deep Teak Carved Panel */}
          <rect x="14" y="14" width="128" height="192" rx="8" fill={pal.deepFill} />
          <rect x="22" y="22" width="112" height="176" rx="5" stroke="#FDE68A" strokeOpacity="0.35" strokeWidth="1" />
          {/* Subtle wood grain waves */}
          <path d="M22 150Q78 142 134 150M22 166Q78 158 134 166M22 182Q78 176 134 182" stroke="#FDE68A" strokeOpacity="0.14" strokeWidth="1.2" />
          {/* Joglo Pavilion Vector */}
          <path d="M78 44L104 68H52L78 44Z" fill="#D97706" fillOpacity="0.4" stroke="#FDE68A" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M40 82L52 68H104L116 82H40Z" fill="#FDE68A" fillOpacity="0.2" stroke="#FDE68A" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M48 82V124M108 82V124M66 82V124M90 82V124M36 124H120" stroke="#FDE68A" strokeWidth="1.3" />
          {/* Kawung ornamental diamond */}
          <path d="M78 96L86 104L78 112L70 104L78 96Z" fill="#FDE68A" fillOpacity="0.85" />
          <text x="78" y="146" textAnchor="middle" fill="#FDE68A" fontSize="8" fontFamily="sans-serif" letterSpacing="2" fontWeight="600">
            NUSANTARA
          </text>
          <text x="78" y="160" textAnchor="middle" fill="#FAFAF5" fillOpacity="0.75" fontSize="8" fontFamily="Georgia, serif" fontStyle="italic">
            Pendopo Jati
          </text>

          {/* Right Parchment Editorial Sheet */}
          <rect x="152" y="14" width="194" height="192" rx="8" fill="#FFFDF9" stroke={pal.primary} strokeOpacity="0.3" strokeWidth="1.2" />
          <rect x="168" y="30" width="96" height="18" rx="4" fill={pal.stageFill} />
          <text x="216" y="42" textAnchor="middle" fill={pal.primary} fontSize="8" fontFamily="sans-serif" fontWeight="700" letterSpacing="1.2">
            UNDANGAN RESEPSI
          </text>
          <text x="168" y="76" fill={pal.primary} fontSize="22" fontFamily="Georgia, serif" fontWeight="700">
            Nadia
          </text>
          <text x="168" y="102" fill={pal.secondary} fontSize="20" fontFamily="Georgia, serif" fontStyle="italic">
            &amp; Bima
          </text>
          <line x1="168" y1="118" x2="328" y2="118" stroke={pal.primary} strokeOpacity="0.22" strokeWidth="1" />
          <text x="168" y="138" fill="#1C1917" fontSize="10" fontFamily="sans-serif" fontWeight="600">
            Minggu, 14 Desember 2026
          </text>
          <text x="168" y="153" fill="#57534E" fontSize="8.5" fontFamily="sans-serif">
            Pendopo Agung · Yogyakarta
          </text>
          <rect x="168" y="168" width="76" height="22" rx="5" fill={pal.primary} />
          <text x="206" y="182" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="sans-serif" fontWeight="600">
            Lihat Jadwal
          </text>
          <rect x="252" y="168" width="76" height="22" rx="5" fill={pal.stageFill} stroke={pal.primary} strokeOpacity="0.35" strokeWidth="1" />
          <text x="290" y="182" textAnchor="middle" fill={pal.primary} fontSize="8.5" fontFamily="sans-serif" fontWeight="600">
            Peta Lokasi
          </text>
        </svg>
      );

    case "linen-pressed":
      // 3. Linen Embun Pagi — Swiss Letterpress Grid, Brass Crop Marks & Vertical Pine Date Stamp
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />
          {/* Subtle Swiss baseline grid */}
          <path d="M18 55H342M18 110H342M18 165H342M120 18V202M240 18V202" stroke={pal.primary} strokeOpacity="0.08" strokeWidth="1" />
          {/* Main crisp cotton paper */}
          <rect x="18" y="18" width="324" height="184" rx="4" fill="#FFFFFF" stroke={pal.primary} strokeOpacity="0.35" strokeWidth="1.2" />
          {/* Brass letterpress corner crop marks */}
          <path d="M18 34H34M34 18V34M326 18V34M326 34H342M18 186H34M34 186V202M326 186H342M326 186V202" stroke={pal.gold} strokeWidth="1.6" />

          {/* Left Pine Vertical Date Block */}
          <rect x="34" y="34" width="76" height="152" rx="4" fill={pal.deepFill} />
          <text x="72" y="64" textAnchor="middle" fill="#86EFAC" fontSize="9" fontFamily="monospace" letterSpacing="2">
            NOV
          </text>
          <text x="72" y="106" textAnchor="middle" fill="#FFFFFF" fontSize="34" fontFamily="Georgia, serif" fontWeight="700">
            22
          </text>
          <line x1="48" y1="120" x2="96" y2="120" stroke="#FDE68A" strokeOpacity="0.5" strokeWidth="1" />
          <text x="72" y="138" textAnchor="middle" fill="#FDE68A" fontSize="9" fontFamily="monospace">
            2026
          </text>
          <text x="72" y="168" textAnchor="middle" fill="#D1FAE5" fontSize="7.5" fontFamily="sans-serif" letterSpacing="1">
            09.00 WIB
          </text>

          {/* Right Editorial Letterpress Typography */}
          <text x="130" y="54" fill={pal.gold} fontSize="8" fontFamily="monospace" letterSpacing="1.8" fontWeight="600">
            NO. 03 / LETTERPRESS EDITION
          </text>
          <line x1="130" y1="64" x2="322" y2="64" stroke={pal.primary} strokeOpacity="0.2" strokeWidth="1" />
          <text x="130" y="100" fill={pal.primary} fontSize="24" fontFamily="Georgia, serif" fontWeight="700">
            Clara &amp; Reza
          </text>
          <text x="130" y="122" fill="#57534E" fontSize="9.5" fontFamily="sans-serif">
            Merayakan hari bahagia kami bersama
          </text>
          <text x="130" y="137" fill="#57534E" fontSize="9.5" fontFamily="sans-serif">
            di Glasshouse Menteng, Jakarta Pusat.
          </text>
          {/* Minimal eucalyptus twig accent */}
          <path d="M286 154C298 148 310 140 318 128" stroke={pal.secondary} strokeWidth="1.4" strokeLinecap="round" />
          <ellipse cx="300" cy="140" rx="6" ry="3" transform="rotate(-35 300 140)" fill={pal.stageFill} stroke={pal.secondary} strokeWidth="0.9" />
          <ellipse cx="312" cy="134" rx="5" ry="2.5" transform="rotate(20 312 134)" fill={pal.stageFill} stroke={pal.secondary} strokeWidth="0.9" />

          <rect x="130" y="156" width="102" height="24" rx="4" fill={pal.stageFill} stroke={pal.primary} strokeWidth="1" />
          <text x="181" y="171" textAnchor="middle" fill={pal.primary} fontSize="8.5" fontFamily="monospace" fontWeight="700">
            RSVP &amp; PETA →
          </text>
        </svg>
      );

    case "clay-minimal":
      // 4. Kebun Ceria Anak — Playful Bunting, Floating Balloons, Warm Sun & Confetti
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />
          <rect x="12" y="12" width="336" height="196" rx="14" fill="#FFFDF9" stroke={pal.primary} strokeOpacity="0.3" strokeWidth="1.4" />

          {/* Colorful Festive Bunting Flags */}
          <path d="M18 28Q100 54 180 28Q260 54 342 28" stroke={pal.primary} strokeWidth="1.5" />
          <path d="M36 33L48 56L60 38Z" fill="#C2410C" />
          <path d="M74 40L86 62L98 42Z" fill="#F59E0B" />
          <path d="M112 41L124 62L136 37Z" fill="#15803D" />
          <path d="M224 37L236 62L248 41Z" fill="#15803D" />
          <path d="M262 42L274 62L286 40Z" fill="#F59E0B" />
          <path d="M300 38L312 56L324 33Z" fill="#C2410C" />

          {/* Left Floating Balloons */}
          <ellipse cx="52" cy="112" rx="16" ry="20" fill="#FED7AA" stroke="#C2410C" strokeWidth="1.3" />
          <path d="M52 132C50 148 58 158 54 176" stroke="#C2410C" strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="76" cy="128" rx="12" ry="15" fill="#BBF7D0" stroke="#15803D" strokeWidth="1.3" />
          <path d="M76 143C78 156 72 168 74 182" stroke="#15803D" strokeWidth="1.2" strokeLinecap="round" />

          {/* Right Floating Balloons */}
          <ellipse cx="308" cy="112" rx="16" ry="20" fill="#FEF08A" stroke="#D97706" strokeWidth="1.3" />
          <path d="M308 132C310 148 302 158 306 176" stroke="#D97706" strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="284" cy="128" rx="12" ry="15" fill="#FDE68A" stroke="#C2410C" strokeWidth="1.3" />
          <path d="M284 143C282 156 288 168 286 182" stroke="#C2410C" strokeWidth="1.2" strokeLinecap="round" />

          {/* Confetti dots & stars */}
          <circle cx="110" cy="96" r="3" fill="#F59E0B" />
          <circle cx="250" cy="94" r="3" fill="#15803D" />
          <circle cx="122" cy="176" r="2.5" fill="#C2410C" />
          <circle cx="240" cy="174" r="2.5" fill="#F59E0B" />

          {/* Sunburst Badge */}
          <circle cx="180" cy="72" r="22" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
          <text x="180" y="78" textAnchor="middle" fill="#B45309" fontSize="18" fontFamily="Georgia, serif" fontWeight="700">
            4th
          </text>

          {/* Typography */}
          <text x="180" y="114" textAnchor="middle" fill={pal.secondary} fontSize="8.5" fontFamily="sans-serif" fontWeight="700" letterSpacing="1.8">
            ULANG TAHUN CERIA
          </text>
          <text x="180" y="140" textAnchor="middle" fill={pal.primary} fontSize="22" fontFamily="Georgia, serif" fontWeight="700">
            Arkana Putra
          </text>
          <text x="180" y="160" textAnchor="middle" fill="#57534E" fontSize="9.5" fontFamily="sans-serif">
            Sabtu, 5 Desember 2026 · 10.00 WIB
          </text>
          <rect x="118" y="172" width="124" height="22" rx="11" fill={pal.primary} />
          <text x="180" y="186" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="sans-serif" fontWeight="700">
            Ayo Datang &amp; Bermain!
          </text>
        </svg>
      );

    case "sage-garden":
      // 5. Tasyakuran Aqiqah Sage — Islamic Layered Dome, Hanging Lanterns & Crescent Star
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />
          {/* Outer pointed Islamic arch */}
          <path
            d="M44 208V104C44 54 112 24 180 12C248 24 316 54 316 104V208Z"
            fill={pal.stageFill}
            stroke={pal.secondary}
            strokeWidth="1.4"
          />
          {/* Inner deep emerald-sage sanctum dome */}
          <path
            d="M72 208V108C72 64 126 36 180 26C234 36 288 64 288 108V208Z"
            fill={pal.deepFill}
          />
          <path
            d="M82 208V110C82 70 130 44 180 35C230 44 278 70 278 110V208"
            stroke="#FDE68A"
            strokeOpacity="0.4"
            strokeWidth="1"
            strokeDasharray="3 3"
          />

          {/* Hanging Golden Lanterns (Left & Right) */}
          <line x1="112" y1="54" x2="112" y2="76" stroke="#FDE68A" strokeWidth="1.2" />
          <path d="M105 76H119L122 90L112 98L102 90L105 76Z" fill="#FEF08A" fillOpacity="0.25" stroke="#FDE68A" strokeWidth="1.2" />
          <circle cx="112" cy="86" r="3" fill="#FDE047" />

          <line x1="248" y1="54" x2="248" y2="76" stroke="#FDE68A" strokeWidth="1.2" />
          <path d="M241 76H255L258 90L248 98L238 90L241 76Z" fill="#FEF08A" fillOpacity="0.25" stroke="#FDE68A" strokeWidth="1.2" />
          <circle cx="248" cy="86" r="3" fill="#FDE047" />

          {/* Golden Crescent Moon & Stars */}
          <path
            d="M186 52C176 52 168 60 168 70C168 80 176 88 186 88C179 87 175 80 175 70C175 60 179 53 186 52Z"
            fill="#FDE047"
          />
          <circle cx="192" cy="64" r="3" fill="#FDE047" />
          <circle cx="154" cy="68" r="1.8" fill="#86EFAC" />
          <circle cx="206" cy="72" r="1.8" fill="#86EFAC" />

          {/* Typography inside deep dome */}
          <text x="180" y="112" textAnchor="middle" fill="#86EFAC" fontSize="8.5" fontFamily="sans-serif" letterSpacing="2" fontWeight="600">
            TASYAKURAN AQIQAH
          </text>
          <text x="180" y="140" textAnchor="middle" fill="#FAFAF5" fontSize="22" fontFamily="Georgia, serif" fontWeight="700">
            Alesha Zahra
          </text>
          <text x="180" y="160" textAnchor="middle" fill="#D1FAE5" fontSize="9.5" fontFamily="sans-serif">
            Putri Pertama Bpk. Budi &amp; Ibu Rani
          </text>
          <rect x="132" y="174" width="96" height="20" rx="10" fill="#FDE68A" />
          <text x="180" y="187" textAnchor="middle" fill="#16462F" fontSize="8.5" fontFamily="sans-serif" fontWeight="700">
            Kirim Doa Restu
          </text>
        </svg>
      );

    case "olive-classic":
      // 6. Lembar Akademik Zaitun — Academic Certificate Frame, Mortarboard & Olive Laurel Wreath
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />
          <rect x="14" y="14" width="332" height="192" rx="6" fill="#FFFFFF" stroke={pal.primary} strokeWidth="1.6" />
          <rect x="20" y="20" width="320" height="180" rx="3" stroke={pal.primary} strokeOpacity="0.28" strokeWidth="1" />

          {/* Top Deep Olive Ribbon Header */}
          <rect x="20" y="20" width="320" height="32" fill={pal.deepFill} />
          <circle cx="38" cy="36" r="3.5" fill="#FDE047" />
          <text x="50" y="39" fill="#ECFCCB" fontSize="8.5" fontFamily="sans-serif" letterSpacing="1.8" fontWeight="600">
            SYUKURAN WISUDA &amp; KELULUSAN
          </text>

          {/* Laurel Wreath & Mortarboard Crest */}
          <circle cx="180" cy="86" r="24" fill="#FEF3C7" stroke={pal.gold} strokeWidth="1.5" />
          <path d="M150 96C144 82 148 68 160 60M210 96C216 82 212 68 200 60" stroke={pal.secondary} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M164 83L180 74L196 83L180 92L164 83Z" fill={pal.deepFill} />
          <path d="M170 87V95C170 98 190 98 190 95V87" stroke={pal.gold} strokeWidth="1.6" />
          <line x1="196" y1="83" x2="196" y2="96" stroke={pal.gold} strokeWidth="1.4" />

          {/* Academic Typography */}
          <text x="180" y="134" textAnchor="middle" fill={pal.primary} fontSize="20" fontFamily="Georgia, serif" fontWeight="700">
            Dimas Mahendra, S.Kom
          </text>
          <text x="180" y="153" textAnchor="middle" fill="#57534E" fontSize="9.5" fontFamily="sans-serif">
            Minggu, 29 November 2026 · Restoran Kebun Bambu
          </text>
          {/* Two detail pills */}
          <rect x="74" y="166" width="98" height="22" rx="4" fill={pal.stageFill} />
          <text x="123" y="180" textAnchor="middle" fill={pal.primary} fontSize="8.5" fontFamily="sans-serif" fontWeight="600">
            Pukul 11.00 - 14.00
          </text>
          <rect x="188" y="166" width="98" height="22" rx="4" fill={pal.deepFill} />
          <text x="237" y="180" textAnchor="middle" fill="#FFFFFF" fontSize="8.5" fontFamily="sans-serif" fontWeight="600">
            Konfirmasi Hadir
          </text>
        </svg>
      );

    case "terracotta-warm":
      // 7. Temu Kolega Terakota — Perforated Event Pass Ticket with Terracotta Stub & Vector QR
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />
          {/* Left Ticket Main Body */}
          <rect x="16" y="20" width="224" height="180" rx="8" fill="#FFFDF9" stroke={pal.primary} strokeWidth="1.5" />
          {/* Right Burnt Terracotta Stub */}
          <rect x="240" y="20" width="104" height="180" rx="8" fill={pal.deepFill} />
          {/* Perforation Notch Circles */}
          <circle cx="240" cy="20" r="8" fill={pal.canvasBg} />
          <circle cx="240" cy="200" r="8" fill={pal.canvasBg} />
          <line x1="240" y1="32" x2="240" y2="188" stroke="#FDE68A" strokeDasharray="4 4" strokeWidth="1.5" />

          {/* Left Ticket Content */}
          <rect x="32" y="38" width="84" height="18" rx="4" fill="#DCFCE7" stroke="#166534" strokeWidth="1" />
          <text x="74" y="50" textAnchor="middle" fill="#166534" fontSize="8" fontFamily="sans-serif" fontWeight="700" letterSpacing="1">
            REUNI &amp; GALA
          </text>
          <text x="32" y="88" fill={pal.primary} fontSize="21" fontFamily="Georgia, serif" fontWeight="700">
            Temu Kolega
          </text>
          <text x="32" y="112" fill={pal.secondary} fontSize="18" fontFamily="Georgia, serif" fontWeight="700">
            Angkatan 2016
          </text>
          <line x1="32" y1="128" x2="220" y2="128" stroke={pal.primary} strokeOpacity="0.2" strokeWidth="1" />
          <text x="32" y="148" fill="#1C1917" fontSize="9.5" fontFamily="sans-serif" fontWeight="600">
            Jumat, 18 Desember 2026 · 18.30 WIB
          </text>
          <text x="32" y="164" fill="#57534E" fontSize="8.5" fontFamily="sans-serif">
            Ballroom Taman Sari · Bandung
          </text>
          <text x="32" y="184" fill={pal.primary} fontSize="8.5" fontFamily="monospace" fontWeight="600">
            DRESS CODE: SMART EARTH TONE
          </text>

          {/* Right Stub Emblem & Vector QR */}
          <text x="292" y="48" textAnchor="middle" fill="#FDE68A" fontSize="8" fontFamily="monospace" letterSpacing="1.6">
            GUEST PASS
          </text>
          <rect x="264" y="62" width="56" height="56" rx="6" fill="#FFFDF9" />
          {/* Geometric vector QR pattern */}
          <rect x="270" y="68" width="14" height="14" rx="2" fill={pal.deepFill} />
          <rect x="273" y="71" width="8" height="8" fill="#FFFDF9" />
          <rect x="275" y="73" width="4" height="4" fill={pal.deepFill} />
          <rect x="300" y="68" width="14" height="14" rx="2" fill={pal.deepFill} />
          <rect x="303" y="71" width="8" height="8" fill="#FFFDF9" />
          <rect x="305" y="73" width="4" height="4" fill={pal.deepFill} />
          <rect x="270" y="98" width="14" height="14" rx="2" fill={pal.deepFill} />
          <rect x="273" y="101" width="8" height="8" fill="#FFFDF9" />
          <rect x="275" y="103" width="4" height="4" fill={pal.deepFill} />
          <rect x="288" y="74" width="6" height="6" fill={pal.deepFill} />
          <rect x="288" y="86" width="10" height="6" fill={pal.deepFill} />
          <rect x="302" y="88" width="10" height="10" fill={pal.deepFill} />
          <rect x="290" y="98" width="8" height="12" fill={pal.deepFill} />
          <rect x="304" y="104" width="8" height="8" fill={pal.deepFill} />

          <text x="292" y="142" textAnchor="middle" fill="#FAFAF5" fontSize="10" fontFamily="monospace" fontWeight="700">
            #TK-2026
          </text>
          <rect x="258" y="156" width="68" height="22" rx="4" fill="#FDE68A" />
          <text x="292" y="170" textAnchor="middle" fill={pal.deepFill} fontSize="8" fontFamily="sans-serif" fontWeight="700">
            ADMIT ONE
          </text>
        </svg>
      );

    case "emerald-heirloom":
      // 8. Zamrud Pusaka Nusantara (Premium 1) — Royal Deep Emerald, Gold Filigree & Gunungan Crown
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          {/* Deep Royal Emerald Background */}
          <rect width="360" height="220" rx="10" fill={pal.deepFill} />
          {/* Double Gold Filigree Border */}
          <rect x="10" y="10" width="340" height="200" rx="7" stroke="#F59E0B" strokeWidth="1.6" />
          <rect x="16" y="16" width="328" height="188" rx="4" stroke="#FDE68A" strokeOpacity="0.45" strokeWidth="1" />
          {/* Gold Corner Ornaments */}
          <path d="M10 34L34 10M326 10L350 34M10 186L34 210M326 210L350 186" stroke="#FDE047" strokeWidth="1.6" />
          <circle cx="24" cy="24" r="3" fill="#FDE047" />
          <circle cx="336" cy="24" r="3" fill="#FDE047" />
          <circle cx="24" cy="196" r="3" fill="#FDE047" />
          <circle cx="336" cy="196" r="3" fill="#FDE047" />

          {/* Warm Ivory Heirloom Sanctuary Arch */}
          <path
            d="M66 204V94C66 50 120 26 180 18C240 26 294 50 294 94V204Z"
            fill="#FAFAF5"
            stroke="#F59E0B"
            strokeWidth="1.6"
          />
          {/* Nusantara Gunungan Crown Motif */}
          <path
            d="M180 32L196 54L188 68H172L164 54L180 32Z"
            fill="#FEF3C7"
            stroke="#D97706"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M180 40V64M173 52L180 46L187 52" stroke="#D97706" strokeWidth="1.3" strokeLinecap="round" />

          {/* Typography */}
          <text x="180" y="88" textAnchor="middle" fill="#B45309" fontSize="8" fontFamily="sans-serif" letterSpacing="2.2" fontWeight="700">
            WALIMATUL URSY
          </text>
          <text x="180" y="118" textAnchor="middle" fill={pal.primary} fontSize="21" fontFamily="Georgia, serif" fontWeight="700">
            Ayu &amp; Mahendra
          </text>
          <path d="M126 130H168M192 130H234" stroke="#D97706" strokeOpacity="0.6" strokeWidth="1.2" />
          <path d="M180 125L185 130L180 135L175 130L180 125Z" fill="#D97706" />
          <text x="180" y="152" textAnchor="middle" fill="#57534E" fontSize="9.5" fontFamily="sans-serif" fontWeight="600">
            Sabtu, 19 Desember 2026 · Solo
          </text>
          <rect x="128" y="166" width="104" height="22" rx="11" fill={pal.deepFill} stroke="#F59E0B" strokeWidth="1.2" />
          <text x="180" y="180" textAnchor="middle" fill="#FDE68A" fontSize="8.5" fontFamily="sans-serif" fontWeight="700" letterSpacing="0.8">
            Buka Undangan
          </text>
        </svg>
      );

    case "canopy-atelier":
      // 9. Kanopi Atelier Botani (Premium 1) — Mint Glasshouse Conservatory & Warm Chandelier
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />
          {/* Outer Glasshouse Vault */}
          <path
            d="M24 208V94C24 44 92 16 180 16C268 16 336 44 336 94V208Z"
            fill={pal.stageFill}
            stroke={pal.primary}
            strokeWidth="1.6"
          />
          {/* Conservatory Glass Ribs */}
          <path
            d="M78 208V82C78 46 122 22 180 16C238 22 282 46 282 82V208"
            fill="#FFFDF9"
            stroke={pal.secondary}
            strokeOpacity="0.55"
            strokeWidth="1.3"
          />
          <line x1="24" y1="86" x2="336" y2="86" stroke={pal.primary} strokeOpacity="0.25" strokeWidth="1.2" />
          <line x1="52" y1="54" x2="52" y2="208" stroke={pal.primary} strokeOpacity="0.2" strokeWidth="1" />
          <line x1="308" y1="54" x2="308" y2="208" stroke={pal.primary} strokeOpacity="0.2" strokeWidth="1" />

          {/* Warm Glowing Chandelier Lantern */}
          <line x1="180" y1="16" x2="180" y2="40" stroke={pal.primary} strokeWidth="1.5" />
          <circle cx="180" cy="54" r="22" fill="#FEF08A" fillOpacity="0.55" />
          <path d="M167 40H193L187 64H173L167 40Z" fill="#FDE047" stroke={pal.primary} strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="180" cy="52" r="4" fill="#FFFDF9" />

          {/* Hanging Botanical Vines (tucked neatly near glasshouse ribs) */}
          <path d="M56 86C58 108 64 124 72 138" stroke={pal.secondary} strokeWidth="1.3" strokeLinecap="round" />
          <ellipse cx="62" cy="106" rx="7" ry="3.5" transform="rotate(30 62 106)" fill="#86EFAC" />
          <ellipse cx="68" cy="122" rx="6" ry="3" transform="rotate(-20 68 122)" fill="#4D7C5D" fillOpacity="0.6" />

          <path d="M304 86C302 108 296 124 288 138" stroke={pal.secondary} strokeWidth="1.3" strokeLinecap="round" />
          <ellipse cx="298" cy="106" rx="7" ry="3.5" transform="rotate(-30 298 106)" fill="#86EFAC" />
          <ellipse cx="292" cy="122" rx="6" ry="3" transform="rotate(20 292 122)" fill="#4D7C5D" fillOpacity="0.6" />

          {/* Typography */}
          <text x="180" y="102" textAnchor="middle" fill={pal.secondary} fontSize="8" fontFamily="sans-serif" letterSpacing="2" fontWeight="700">
            GARDEN RECEPTION
          </text>
          <text x="180" y="132" textAnchor="middle" fill={pal.primary} fontSize="21" fontFamily="Georgia, serif" fontWeight="700">
            Larissa &amp; Devan
          </text>
          <text x="180" y="154" textAnchor="middle" fill="#57534E" fontSize="9.5" fontFamily="sans-serif">
            Minggu, 27 Desember 2026 · Bogor
          </text>
          <rect x="132" y="168" width="96" height="22" rx="11" fill={pal.primary} />
          <text x="180" y="182" textAnchor="middle" fill="#FFFDF9" fontSize="8.5" fontFamily="sans-serif" fontWeight="600">
            Buka Undangan
          </text>
        </svg>
      );

    case "solstice-grand":
    default:
      // 10. Solstis Kertas Artisan (Premium 2) — Triptych Folded Card, Golden Sunburst & Tropical Fronds
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 360 220"
          fill="none"
          className={className}
        >
          <rect width="360" height="220" rx="10" fill={pal.canvasBg} fillOpacity="0.45" />

          {/* Left Triptych Wing */}
          <rect x="14" y="24" width="66" height="172" rx="6" fill={pal.stageFill} stroke={pal.secondary} strokeWidth="1.4" />
          <path d="M47 166V74" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M47 96C38 92 32 84 28 74M47 112C56 108 62 100 66 90M47 128C38 124 32 116 28 106M47 144C56 140 62 132 66 122" stroke="#166534" strokeWidth="1.4" strokeLinecap="round" />

          {/* Right Triptych Wing */}
          <rect x="280" y="24" width="66" height="172" rx="6" fill={pal.stageFill} stroke={pal.secondary} strokeWidth="1.4" />
          <path d="M313 166V74" stroke="#166534" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M313 96C322 92 328 84 332 74M313 112C304 108 298 100 294 90M313 128C322 124 328 116 332 106M313 144C304 140 298 132 294 122" stroke="#166534" strokeWidth="1.4" strokeLinecap="round" />

          {/* Center Deep Botanical Sanctuary Card */}
          <rect x="88" y="12" width="184" height="196" rx="8" fill={pal.deepFill} stroke="#F59E0B" strokeWidth="1.6" />
          <rect x="95" y="19" width="170" height="182" rx="5" stroke="#FDE68A" strokeOpacity="0.35" strokeWidth="1" />

          {/* Radiant Golden Sunburst Crest */}
          <circle cx="180" cy="64" r="18" fill="#FDE047" stroke="#F59E0B" strokeWidth="1.6" />
          <circle cx="180" cy="64" r="11" fill="#FEF9C3" />
          <path
            d="M180 34V42M152 44L159 50M208 44L201 50M144 64H154M206 64H216M156 84L162 78M204 84L198 78"
            stroke="#FDE047"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Typography */}
          <text x="180" y="106" textAnchor="middle" fill="#FDE68A" fontSize="8" fontFamily="sans-serif" letterSpacing="2.2" fontWeight="700">
            ARTISAN EDITION
          </text>
          <text x="180" y="134" textAnchor="middle" fill="#FAFAF5" fontSize="21" fontFamily="Georgia, serif" fontWeight="700">
            Sora &amp; Rayhan
          </text>
          <text x="180" y="154" textAnchor="middle" fill="#86EFAC" fontSize="9.5" fontFamily="sans-serif">
            10 · 01 · 2027 · Ubud, Bali
          </text>
          <rect x="132" y="168" width="96" height="22" rx="11" fill="#FDE047" />
          <text x="180" y="182" textAnchor="middle" fill={pal.deepFill} fontSize="8.5" fontFamily="sans-serif" fontWeight="700">
            Buka Undangan
          </text>
        </svg>
      );
  }
}
