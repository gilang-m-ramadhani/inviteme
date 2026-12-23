"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import {
  InvitationContentData,
  InvitationStatus,
  InvitationTemplate,
  RSVPItem,
  WishItem,
} from "@/types/invitme";
import { ROYALTY_FREE_TRACKS } from "@/lib/initial-data";
import { useInvitme } from "@/context/InvitmeContext";
import { TemplateArtworkSvg } from "@/components/TemplateArtworkSvg";
import { TemplateHeroLayouts, invitationArt, imageSource, themeTokens } from "@/components/TemplateHeroLayouts";
import css from "./InvitationPremium.module.css";
import {
  TEMPLATE_THEMES,
  getTemplateTheme,
} from "@/lib/template-themes";

interface InvitationPreviewCardProps {
  template: InvitationTemplate;
  data: InvitationContentData;
  slug: string;
  status?: InvitationStatus;
  guestRecipient?: string;
  forceCoverGate?: boolean;
  isDraftWatermark?: boolean;
  compactMode?: boolean;
  allowPrimaryButton?: boolean;
  rsvps?: RSVPItem[];
  wishes?: WishItem[];
  onSubmitRsvp?: (
    guestName: string,
    attendance: "hadir" | "tidak_hadir" | "masih_ragu",
    paxCount: number
  ) => { ok: boolean; message: string };
  onSubmitWish?: (
    guestName: string,
    message: string
  ) => { ok: boolean; message: string };
  onReportContent?: (
    reporterName: string,
    reason: string
  ) => { ok: boolean; message: string };
}

export function TemplateBotanicalMotif({
  componentKey,
  accentHex,
}: {
  componentKey: InvitationTemplate["componentKey"];
  accentHex?: string;
}) {
  const strokeColor = accentHex || "var(--gl-primary-text)";

  if (
    componentKey === "emerald-heirloom" ||
    componentKey === "solstice-grand"
  ) {
    return (
      <svg
        aria-hidden="true"
        width="36"
        height="22"
        viewBox="0 0 36 22"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 18C10 18 15 13 18 3C21 13 26 18 32 18" />
        <path d="M9 14C12 12 15 9 18 3C21 9 24 12 27 14" />
        <circle cx="18" cy="18" r="2" />
      </svg>
    );
  }

  if (componentKey === "forest-serif" || componentKey === "terracotta-warm") {
    return (
      <svg
        aria-hidden="true"
        width="32"
        height="20"
        viewBox="0 0 32 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 16C8 8 24 8 29 16" />
        <path d="M16 4L20 10L16 16L12 10L16 4Z" />
      </svg>
    );
  }

  if (componentKey === "clay-minimal" || componentKey === "canopy-atelier") {
    return (
      <svg
        aria-hidden="true"
        width="32"
        height="20"
        viewBox="0 0 32 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 15C9 15 12 10 16 4C20 10 23 15 28 15" />
        <circle cx="8" cy="10" r="1.5" />
        <circle cx="24" cy="10" r="1.5" />
      </svg>
    );
  }

  if (componentKey === "linen-pressed" || componentKey === "olive-classic") {
    return (
      <svg
        aria-hidden="true"
        width="32"
        height="20"
        viewBox="0 0 32 20"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M4 10H28" />
        <path d="M12 6L16 10L12 14" />
        <path d="M20 6L16 10L20 14" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      width="28"
      height="20"
      viewBox="0 0 28 20"
      fill="none"
      stroke={strokeColor}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 18C8 18 14 12 14 2C14 12 20 18 26 18" />
      <path d="M14 18V4" />
    </svg>
  );
}

export interface ThemeColorPalette {
  primary: string;
  secondary: string;
  gold: string;
  canvasBg: string;
  stageFill: string;
  deepFill: string;
}

export const THEME_COLOR_PALETTES = TEMPLATE_THEMES;

export type TemplateLayoutArchetype =
  | "editorial-split"
  | "letterpress-swiss"
  | "festive-celebration"
  | "regal-heirloom";

export function getTemplateLayoutArchetype(
  componentKey: InvitationTemplate["componentKey"]
): TemplateLayoutArchetype {
  if (
    componentKey === "forest-serif" ||
    componentKey === "terracotta-warm" ||
    componentKey === "olive-classic"
  ) {
    return "editorial-split";
  }
  if (componentKey === "linen-pressed") {
    return "letterpress-swiss";
  }
  if (componentKey === "clay-minimal" || componentKey === "sage-garden") {
    return "festive-celebration";
  }
  return "regal-heirloom";
}

export function getTemplateLayoutLabel(
  componentKey: InvitationTemplate["componentKey"]
): string {
  return getTemplateTheme(componentKey).layoutLabel;
}

export function TemplateSpecimenCanvas({
  template,
  compact = false,
}: {
  template: Pick<
    InvitationTemplate,
    "componentKey" | "accentHex" | "paperHex" | "tier"
  >;
  compact?: boolean;
}) {
  const theme = getTemplateTheme(template.componentKey);

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{
        backgroundColor: theme.canvasBg,
        padding: compact ? 8 : 16,
      }}
    >
      <TemplateArtworkSvg
        componentKey={template.componentKey}
        pal={theme}
        compact={compact}
      />
    </div>
  );
}

function SectionHeading({theme,title,kicker}: {theme:ReturnType<typeof getTemplateTheme>;title:string;kicker?:string}) {
  return <div className={css.sectionHead}>{kicker&&<p className={css.kicker}>{kicker}</p>}<h2>{title}</h2><img src={invitationArt(theme,"divider.svg")} alt="" aria-hidden="true"/></div>;
}
function shortInitials(name:string) {return name.trim().split(/\s+/).filter(Boolean).slice(0,2).map(s=>s[0]).join("").toUpperCase();}
function dateIndonesian(input:string) {
 const d=new Date(`${input}T00:00:00`);return Number.isNaN(d.getTime())?input:d.toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
}
function Countdown({date,time}:{date:string;time:string}) {
 const [seconds,setSeconds]=useState<number|null>(null);
 useEffect(()=>{
  // The existing data uses WIB in its displayed schedule. Parse an explicit WIB/WITA/WIT when present.
  const match=time?.match(/\b(\d{1,2})[.:](\d{2})\b/);
  const zone=/\bWITA\b/i.test(time)?"+08:00":/\bWIT\b/i.test(time)?"+09:00":"+07:00";
  const iso=`${date}T${match?match[1].padStart(2,"0")+":"+match[2]:"00:00"}:00${zone}`;
  const target=Date.parse(iso);
  if (!Number.isFinite(target)) return;
  const tick=()=>setSeconds(Math.max(0,Math.floor((target-Date.now())/1000)));
  tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer);
 },[date,time]);
 const values=seconds===null?["–","–","–","–"]:[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,"0"));
 return <div className={css.countdown} aria-label="Hitung mundur menuju acara">{values.map((v,i)=><div key={i}><strong>{v}</strong><span>{["Hari","Jam","Menit","Detik"][i]}</span></div>)}</div>;
}
export function InvitationPreviewCard({
 template,data,slug,status="published",guestRecipient,forceCoverGate=false,isDraftWatermark=false,
 compactMode=false,allowPrimaryButton=false,rsvps=[],wishes=[],onSubmitRsvp,onSubmitWish,onReportContent
}:InvitationPreviewCardProps) {
 const {settings}=useInvitme();
 const id=useId();
 const [coverOpened,setCoverOpened]=useState(!forceCoverGate&&!guestRecipient);
 const [coverClosing,setCoverClosing]=useState(false);
 const [audioPlaying,setAudioPlaying]=useState(false);
 const tone=useRef<AudioContext|null>(null);
 const openerTimer=useRef<number|null>(null);
 const rootRef=useRef<HTMLElement|null>(null);
 const sectionNavRef=useRef<HTMLElement|null>(null);
 const [activeGalleryIdx,setActiveGalleryIdx]=useState(0);
 const [isCarouselPlaying,setIsCarouselPlaying]=useState(true);
 const [isCarouselHovered,setIsCarouselHovered]=useState(false);
 const [isCarouselFocused,setIsCarouselFocused]=useState(false);
 const [rsvpName,setRsvpName]=useState(guestRecipient||"");
 const [rsvpAttendance,setRsvpAttendance]=useState<"hadir"|"tidak_hadir"|"masih_ragu">("hadir");
 const [rsvpPax,setRsvpPax]=useState(2);
 const [rsvpFeedback,setRsvpFeedback]=useState<string|null>(null);
 const [wishName,setWishName]=useState(guestRecipient||"");
 const [wishMessage,setWishMessage]=useState("");
 const [wishFeedback,setWishFeedback]=useState<string|null>(null);
 const [reportOpen,setReportOpen]=useState(false);
 const [reporterName,setReporterName]=useState("");
 const [reportReason,setReportReason]=useState("");
 const [reportFeedback,setReportFeedback]=useState<string|null>(null);
 const galleryCount=data.galleryItems?.length||0;
 const activeTheme=getTemplateTheme(template.componentKey);
 const selectedTrack=ROYALTY_FREE_TRACKS.find(t=>t.id===data.musicTrackId)||ROYALTY_FREE_TRACKS[0];
 useEffect(()=>{setCoverOpened(!forceCoverGate&&!guestRecipient);setCoverClosing(false);if(openerTimer.current!==null){window.clearTimeout(openerTimer.current);openerTimer.current=null;}},[forceCoverGate,slug,guestRecipient]);
 useEffect(()=>{if(guestRecipient){setRsvpName(prev=>prev||guestRecipient);setWishName(prev=>prev||guestRecipient);}},[guestRecipient]);
 useEffect(()=>{if(compactMode||!data.enableGallery||galleryCount<2||!isCarouselPlaying||isCarouselHovered||isCarouselFocused||!coverOpened||status==="suspended"||status==="archived"||status==="ended"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const timer=window.setInterval(()=>{if(!document.hidden)setActiveGalleryIdx(p=>(p+1)%galleryCount);},4500);return()=>window.clearInterval(timer);},[compactMode,data.enableGallery,galleryCount,isCarouselPlaying,isCarouselHovered,isCarouselFocused,coverOpened,status]);
 useEffect(()=>()=>{if(openerTimer.current!==null)window.clearTimeout(openerTimer.current);if(tone.current&&tone.current.state!=="closed")tone.current.close().catch(()=>{});},[]);
 // Existing project currently uses a Web Audio preview tone, not an audio URL. Preserve that functionality.
 function handleToggleAudio() {
   if(!selectedTrack||selectedTrack.id==="track-none")return;
   if(tone.current&&tone.current.state!=="closed"){tone.current.close().catch(()=>{});tone.current=null;setAudioPlaying(false);return;}
   try {
     const AudioCtx=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
     if(!AudioCtx)return;
     const ctx=new AudioCtx();tone.current=ctx;setAudioPlaying(true);
     ctx.resume().catch(()=>{});
     [261.63,329.63,392].forEach((f,i)=>{const osc=ctx.createOscillator(),gain=ctx.createGain();const start=ctx.currentTime+i*.12;osc.type="sine";osc.frequency.value=f;gain.gain.setValueAtTime(.04,start);gain.gain.exponentialRampToValueAtTime(.0001,start+.9);osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.9);});
     window.setTimeout(()=>{if(tone.current===ctx){tone.current=null;setAudioPlaying(false);if(ctx.state!=="closed")ctx.close().catch(()=>{});}},1250);
   }catch{setAudioPlaying(false);}
 }
 function openCover(){
  if(coverClosing)return;
  setCoverClosing(true);
  if(selectedTrack&&selectedTrack.id!=="track-none"&&!audioPlaying)handleToggleAudio();
  openerTimer.current=window.setTimeout(()=>{setCoverOpened(true);setCoverClosing(false);openerTimer.current=null;requestAnimationFrame(() => {
    const destination = sectionNavRef.current || rootRef.current;
    destination?.focus({preventScroll: true});
    sectionNavRef.current?.scrollIntoView({block: "start"});
  });},window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:220);
 }
 function handleRsvpSubmit(e:React.FormEvent){e.preventDefault();if(!onSubmitRsvp){setRsvpFeedback("Mode pratinjau. Konfirmasi belum dikirim.");return;}try{const res=onSubmitRsvp(rsvpName,rsvpAttendance,rsvpPax);setRsvpFeedback(res.message);if(res.ok&&!guestRecipient)setRsvpName("");}catch{setRsvpFeedback("Konfirmasi gagal dikirim. Silakan coba lagi.");}}
 function handleWishSubmit(e:React.FormEvent){e.preventDefault();if(!onSubmitWish){setWishFeedback("Mode pratinjau. Ucapan belum dikirim.");return;}try{const res=onSubmitWish(wishName,wishMessage);setWishFeedback(res.message);if(res.ok){if(!guestRecipient)setWishName("");setWishMessage("");}}catch{setWishFeedback("Ucapan gagal dikirim. Silakan coba lagi.");}}
  if (status === "suspended") {
    return (
      <div className="gl-card p-8 text-center border-[var(--gl-chip-error-border)] bg-[var(--gl-chip-error-bg)] text-[var(--gl-chip-error-text)] space-y-2">
        <span className="gl-status-chip gl-status-error">Ditangguhkan</span>
        <h2 className="font-serif-heading text-xl font-bold">
          Halaman Undangan Tidak Tersedia
        </h2>
        <p className="text-sm max-w-md mx-auto">
          Undangan pada tautan <code className="font-mono-code">/{slug}</code> sedang ditangguhkan karena pelanggaran ketentuan layanan.
        </p>
      </div>
    );
  }

  if (status === "ended" || status === "archived") {
    return (
      <div className="gl-card p-8 text-center space-y-3">
        <span className="gl-status-chip gl-status-warn">
          Masa Aktif Berakhir ({settings.activeDaysAfterEvent} Hari Setelah Acara)
        </span>
        <h2 className="font-serif-heading text-2xl font-bold text-[var(--gl-text)]">
          {data.eventTitle}
        </h2>
        <p className="text-sm text-[var(--gl-text-secondary)] max-w-md mx-auto leading-relaxed">
          Acara pada tanggal <strong>{data.eventDate}</strong> telah selesai diselenggarakan. Terima kasih atas doa dan kehadiran seluruh tamu undangan. Pemilik undangan dapat memperpanjang masa aktif dari dashboard ({settings.extensionCoinCost} koin untuk +{settings.extensionMonths} bulan).
        </p>
      </div>
    );
  }

 const formattedDate=dateIndonesian(data.eventDate);
 const calStart=(data.eventDate||"").replace(/-/g,"");
 const calNext=new Date(data.eventDate+"T00:00:00Z");calNext.setUTCDate(calNext.getUTCDate()+1);
 const calEnd=Number.isNaN(calNext.getTime())?calStart:calNext.toISOString().slice(0,10).replace(/-/g,"");
 const googleCalendarUrl=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(data.eventTitle)}&dates=${calStart}/${calEnd}&details=${encodeURIComponent(data.greetingText)}&location=${encodeURIComponent(data.venueName+", "+data.venueAddress)}`;
 const googleMapsUrl=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.mapsQuery||data.venueName+" "+data.venueAddress)}`;
 const showCoverGate=!coverOpened&&(forceCoverGate||Boolean(guestRecipient));
 const safeIdx=galleryCount?activeGalleryIdx%galleryCount:0;
 const galleryItem=data.galleryItems?.[safeIdx];
 const visibleWishes=wishes.filter(w=>w.isVisible!==false);
 function galleryMove(step:number){if(galleryCount)setActiveGalleryIdx(prev=>(prev+step+galleryCount)%galleryCount);}
 return <article ref={rootRef} tabIndex={-1} aria-label={`Undangan Digital ${data.eventTitle}`} className={css.invitation} data-kit={activeTheme.kitId} data-compact={compactMode} data-primary={allowPrimaryButton} style={themeTokens(activeTheme)}>
   <div className={css.tools}>
    {isDraftWatermark&&template.tier!=="free"&&<span className={css.draft}>Pratinjau draf premium</span>}
    {selectedTrack&&selectedTrack.id!=="track-none"&&!compactMode&&<button type="button" className={css.musicButton} onClick={handleToggleAudio} aria-pressed={audioPlaying} title={selectedTrack.title}><span aria-hidden="true">{audioPlaying?"II":"♪"}</span><span>{audioPlaying?"Jeda":"Musik"}</span></button>}
   </div>
   <TemplateHeroLayouts template={template} data={data} theme={activeTheme} formattedDate={formattedDate} compactMode={compactMode} coverGate={showCoverGate} guestRecipient={guestRecipient} closing={coverClosing} onOpen={openCover}/>
   {!showCoverGate&&<>
     {!compactMode && (
       <nav ref={sectionNavRef} tabIndex={-1} aria-label="Bagian undangan" className={css.sectionNav}>
         <a href={`#${id}acara`}>Acara</a>
         {data.enableGallery && galleryItem && <a href={`#${id}galeri`}>Galeri</a>}
         {data.enableRsvp && <a href={`#${id}kehadiran`}>Kehadiran</a>}
         {data.enableWishes && <a href={`#${id}ucapan`}>Ucapan</a>}
       </nav>
     )}
     <section className={`${css.section} ${css.intro}`}>
       <img src={invitationArt(activeTheme,"divider.svg")} alt="" aria-hidden="true" className={css.introDivider}/>
       {data.greetingText&&<p className={css.greeting}>{data.greetingText}</p>}
       {!compactMode&&(data.hostParentsPrimary||data.hostParentsSecondary)&&<div className={css.hosts}>
         <div><h3>{data.hostPrimary}</h3>{data.hostParentsPrimary&&<p>{data.hostParentsPrimary}</p>}</div>
         {data.hostSecondary&&<><span className={css.coupleAmp} aria-hidden="true">&amp;</span><div><h3>{data.hostSecondary}</h3>{data.hostParentsSecondary&&<p>{data.hostParentsSecondary}</p>}</div></>}
       </div>}
     </section>
     <section id={id + "acara"} className={`${css.section} ${css.dateSection}`}>
       <SectionHeading theme={activeTheme} kicker={template.categorySlug==="wedding"?"SAVE THE DATE":undefined} title="Waktu & Lokasi"/>
       <div className={css.eventCard}>
         <div className={css.eventWhen}>
           <p className={css.eventDate}>{formattedDate}</p>
           <p>{data.eventTime}</p>
         </div>
         <div className={css.venue}>
           <h3>{data.venueName}</h3>
           <p>{data.venueAddress}</p>
         </div>
       </div>
       {!compactMode && <>
         <Countdown date={data.eventDate} time={data.eventTime} />
         <div className={css.linkRow}>
           <a href={googleCalendarUrl} target="_blank" rel="noopener noreferrer" className={css.outlineButton}>Simpan Kalender</a>
           <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className={css.solidButton}>Buka Peta ↗</a>
         </div>
       </>}
     </section>
     {!compactMode&&data.schedules?.length>0&&<section className={`${css.section} ${css.scheduleSection}`}><SectionHeading theme={activeTheme} title="Susunan Acara"/>
       <div className={css.scheduleList}>{data.schedules.map(s=><div className={css.schedule} key={s.id}><div className={css.scheduleTime}>{s.timeRange}</div><div><h3>{s.title}</h3><p>{s.venue}</p><p className={css.small}>{s.address}</p></div></div>)}</div>
     </section>}
     {!compactMode&&data.enableStory&&data.storyNote&&<section className={`${css.section} ${css.story}`}><SectionHeading theme={activeTheme} title={template.categorySlug==="wedding"?"Kisah Kami":"Catatan & Doa"}/><blockquote>{data.storyNote}</blockquote></section>}
     {!compactMode&&data.enableGallery&&galleryItem&&<section id={id + "galeri"} className={`${css.section} ${css.gallerySection}`} aria-label="Galeri Foto Acara" onMouseEnter={()=>setIsCarouselHovered(true)} onMouseLeave={()=>setIsCarouselHovered(false)} onFocusCapture={()=>setIsCarouselFocused(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setIsCarouselFocused(false);}} onKeyDown={e=>{if(e.key==="ArrowLeft"){e.preventDefault();galleryMove(-1);}else if(e.key==="ArrowRight"){e.preventDefault();galleryMove(1);}}}>
       <SectionHeading theme={activeTheme} title="Galeri Foto"/>
       <figure className={css.galleryFigure} key={galleryItem.id}>
         {imageSource(galleryItem.imageUrl)?<img className={css.galleryPhoto} src={imageSource(galleryItem.imageUrl)} alt={galleryItem.caption}/>:<div className={css.galleryPlaceholder}><img src={invitationArt(activeTheme)} alt="" aria-hidden="true"/><div><img src={invitationArt(activeTheme,"divider.svg")} alt=""/><p>Foto belum tersedia</p></div></div>}
         <figcaption>{galleryItem.caption}</figcaption>
       </figure>
       {galleryCount>1&&<div className={css.galleryControls}><button type="button" className={css.galleryArrow} onClick={()=>galleryMove(-1)} aria-label="Foto sebelumnya"><span aria-hidden="true">←</span></button><span className={css.galleryCounter} aria-live="polite">{safeIdx+1} / {galleryCount}</span><button type="button" className={css.galleryArrow} onClick={()=>galleryMove(1)} aria-label="Foto berikutnya"><span aria-hidden="true">→</span></button><button type="button" className={css.galleryToggle} onClick={()=>setIsCarouselPlaying(p=>!p)} aria-pressed={!isCarouselPlaying} aria-label={isCarouselPlaying?"Jeda slideshow":"Putar slideshow"}>{isCarouselPlaying?"Jeda":"Putar"}</button></div>}
     </section>}
     {!compactMode&&data.enableRsvp&&<section id={id + "kehadiran"} className={`${css.section} ${css.rsvpSection}`}>
       <SectionHeading theme={activeTheme} title="Konfirmasi Kehadiran"/><p className={css.sectionDescription}>Kami menantikan kehadiran Anda. Mohon konfirmasi melalui formulir berikut.</p>
       <form onSubmit={handleRsvpSubmit} className={css.form}>
         <label htmlFor={id+"rsvp"}>Nama tamu</label><input id={id+"rsvp"} required value={rsvpName} maxLength={120} onChange={e=>setRsvpName(e.target.value)} placeholder="Nama lengkap atau keluarga"/>
         <fieldset className={css.attendance}><legend>Kehadiran</legend><div>{([{val:"hadir",label:"Hadir"},{val:"tidak_hadir",label:"Berhalangan"},{val:"masih_ragu",label:"Masih ragu"}] as const).map(opt=><button key={opt.val} type="button" aria-pressed={rsvpAttendance===opt.val} onClick={()=>setRsvpAttendance(opt.val)}>{opt.label}</button>)}</div></fieldset>
         {rsvpAttendance==="hadir"&&<><label htmlFor={id+"pax"}>Jumlah tamu</label><select id={id+"pax"} value={rsvpPax} onChange={e=>setRsvpPax(Number(e.target.value))}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{n} orang</option>)}</select></>}
         <button type="submit" className={css.solidButton}>Kirim Konfirmasi</button>{rsvpFeedback&&<p role="status" className={css.feedback}>{rsvpFeedback}</p>}
       </form>
       <div className={css.responses} tabIndex={0} role="region" aria-label="Daftar konfirmasi"><h3>Daftar Konfirmasi <span>({rsvps.length})</span></h3>{rsvps.length?rsvps.map(r=><div className={css.responseRow} key={r.id}><span>{r.guestName}</span><span>{r.attendance==="hadir"?`Hadir · ${r.paxCount} org`:r.attendance==="tidak_hadir"?"Berhalangan":"Masih ragu"}</span></div>):<p>Belum ada konfirmasi kehadiran.</p>}</div>
     </section>}
     {!compactMode&&data.enableWishes&&<section id={id + "ucapan"} className={`${css.section} ${css.wishesSection}`}><SectionHeading theme={activeTheme} title="Doa & Ucapan"/><p className={css.sectionDescription}>Tuliskan doa dan harapan terbaik Anda.</p>
       <form onSubmit={handleWishSubmit} className={css.form}><label htmlFor={id+"wishname"}>Nama pengirim</label><input id={id+"wishname"} required value={wishName} maxLength={120} onChange={e=>setWishName(e.target.value)} placeholder="Nama Anda"/>
         <label htmlFor={id+"wish"}>Ucapan & doa</label><textarea id={id+"wish"} required rows={4} value={wishMessage} onChange={e=>setWishMessage(e.target.value)} placeholder="Tulis ucapan Anda…"/><button className={css.solidButton} type="submit">Kirim Ucapan</button>{wishFeedback&&<p className={css.feedback} role="status">{wishFeedback}</p>}
       </form>
       <div className={css.responses} tabIndex={0} role="region" aria-label="Buku tamu"><h3>Buku Tamu <span>({visibleWishes.length})</span></h3>{visibleWishes.length?visibleWishes.map(w=><div className={css.wish} key={w.id}><span className={css.avatar} aria-hidden="true">{shortInitials(w.guestName)}</span><div><strong>{w.guestName}</strong><p>{w.message}</p><time>{w.createdAt.slice(0,10)}</time></div></div>):<p>Belum ada ucapan tertulis.</p>}</div>
     </section>}
     {!compactMode&&<footer className={css.footer}><img className={css.footerArt} src={invitationArt(activeTheme)} aria-hidden="true" alt=""/><div><img src={invitationArt(activeTheme,"divider.svg")} alt=""/><h2>Terima Kasih</h2><p>Atas doa dan kehadiran Anda.</p><p className={css.signature}>{data.hostPrimary}{data.hostSecondary&&` & ${data.hostSecondary}`}</p><p className={css.credit}>Dibuat dengan inviteme</p>{onReportContent&&<button className={css.reportLink} type="button" onClick={()=>setReportOpen(p=>!p)} aria-expanded={reportOpen}>Laporkan konten</button>}</div></footer>}
     {!compactMode&&reportOpen&&onReportContent&&<section className={css.section}><SectionHeading theme={activeTheme} title="Laporkan Konten"/>
       <form className={css.form} onSubmit={e=>{e.preventDefault();try{const res=onReportContent(reporterName,reportReason);setReportFeedback(res.message);if(res.ok)setReportReason("");}catch{setReportFeedback("Laporan gagal dikirim.");}}}>
         <label htmlFor={id+"reportname"}>Nama pelapor (opsional)</label><input id={id+"reportname"} value={reporterName} onChange={e=>setReporterName(e.target.value)}/><label htmlFor={id+"reason"}>Alasan laporan</label><textarea id={id+"reason"} required rows={3} value={reportReason} onChange={e=>setReportReason(e.target.value)}/><button className={css.solidButton} type="submit">Kirim Laporan</button><button className={css.outlineButton} type="button" onClick={()=>setReportOpen(false)}>Batal</button>{reportFeedback&&<p role="status" className={css.feedback}>{reportFeedback}</p>}
       </form></section>}
   </>}
 </article>;
}
