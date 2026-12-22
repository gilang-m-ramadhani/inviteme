"use client";
import React from "react";
import type {InvitationTemplate} from "@/types/invitme";
import {getTemplateTheme,type TemplateThemeConfig} from "@/lib/template-themes";
import {invitationArt,themeTokens} from "./TemplateHeroLayouts";
import css from "./InvitationPremium.module.css";
export type ArtworkPalette=TemplateThemeConfig;
interface Props {componentKey:InvitationTemplate["componentKey"];pal?:ArtworkPalette;className?:string;compact?:boolean}
export function TemplateArtworkSvg({componentKey,pal,className="w-full block",compact=false}:Props){
 const theme=pal||getTemplateTheme(componentKey);
 return <div aria-hidden="true" className={`${css.specimen} ${className}`} data-kit={theme.kitId} data-compact={compact} style={themeTokens(theme)}>
   <img src={invitationArt(theme)} alt=""/><div><p className={css.kicker}>{theme.sampleOverline}</p><strong>{theme.sampleTitle}</strong><p>{compact?theme.kitName:theme.sampleMeta}</p></div>
 </div>;
}
