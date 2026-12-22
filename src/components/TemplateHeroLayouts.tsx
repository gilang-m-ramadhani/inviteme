"use client";
import React from "react";
import type {InvitationContentData,InvitationTemplate} from "@/types/invitme";
import type {TemplateThemeConfig} from "@/lib/template-themes";
import css from "./InvitationPremium.module.css";

export function invitationArt(theme: TemplateThemeConfig, file = "hero-art.svg") {
  return `/wedding/${theme.kitId}/${file}`;
}
export function imageSource(value?: string) {
  if (!value || !value.trim()) return undefined;
  const url=value.trim();
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try { const p=new URL(url); if(p.protocol==="https:"||p.protocol==="http:") return p.href; } catch {}
  return undefined;
}
export function themeTokens(theme: TemplateThemeConfig): React.CSSProperties {
  return {
    "--iv-hero":theme.kitBg,"--iv-hero-ink":theme.kitFg,"--iv-accent":theme.kitAccent,
    "--iv-paper":theme.surfaceBg,"--iv-panel":theme.stageFill,"--iv-ink":theme.textColor,
    "--iv-line":theme.borderColor,"--iv-heading":theme.headingFont,"--iv-body":theme.bodyFont,
  } as React.CSSProperties;
}
interface Props {
 template: InvitationTemplate; data: InvitationContentData; theme: TemplateThemeConfig;
 formattedDate: string; compactMode?: boolean; guestRecipient?: string;
 coverGate?: boolean; closing?: boolean; onOpen?:()=>void;
}
export function TemplateHeroLayouts({template,data,theme,formattedDate,compactMode=false,guestRecipient,coverGate=false,closing=false,onOpen}:Props) {
 const primary=data.hostPrimary?.trim() || data.eventTitle;
 const secondary=data.hostSecondary?.trim();
 const coverPhoto=imageSource(data.coverPhotoUrl);
 return <header className={`${css.hero} ${coverGate?css.gate:""} ${compactMode?css.compactHero:""} ${closing?css.closing:""} ${coverPhoto?css.withPhoto:""}`} data-kit={theme.kitId} data-category={template.categorySlug} style={themeTokens(theme)}>
    <img className={css.heroArt} src={invitationArt(theme)} alt="" aria-hidden="true"/>
    <div className={css.heroInner}>
      <p className={css.kicker}>{template.categorySlug==="wedding"?"THE WEDDING OF":data.eventTitle}</p>
      {coverPhoto&&<div className={css.heroPortrait}><img src={coverPhoto} alt={primary+(secondary?` dan ${secondary}`:"")}/></div>}
      <h1 className={css.heroNames}><span>{primary}</span>{secondary&&<><em>&amp;</em><span>{secondary}</span></>}</h1>
      <p className={css.heroDate}>{formattedDate}</p>
      {coverGate ? <div className={css.recipient}>
        <p>Kepada Yth. Bapak/Ibu/Saudara/i</p><strong>{guestRecipient || "Tamu Undangan"}</strong>
        <button type="button" className={css.heroButton} onClick={onOpen} disabled={closing}>{closing?"Membuka…":"Buka Undangan"} <span aria-hidden="true">↓</span></button>
      </div> : !compactMode && <p className={css.scrollHint}>Gulir untuk melihat detail <span aria-hidden="true">↓</span></p>}
    </div>
 </header>;
}
