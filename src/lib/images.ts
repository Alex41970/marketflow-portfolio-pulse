import heroBay from "@/assets/site/hero-bay.jpg";
import bayDusk from "@/assets/site/bay-dusk.jpg";
import canal from "@/assets/site/canal.jpg";
import bridge from "@/assets/site/bridge.jpg";
import facade from "@/assets/site/facade.jpg";
import cascoViejo from "@/assets/site/casco-viejo.jpg";
import bankerMeeting from "@/assets/site/banker-meeting.jpg";
import lobby from "@/assets/site/lobby.jpg";
import lounge from "@/assets/site/lounge.jpg";
import signing from "@/assets/site/signing.jpg";
import family from "@/assets/site/family.jpg";
import entrepreneur from "@/assets/site/entrepreneur.jpg";
import traveller from "@/assets/site/traveller.jpg";
import vault from "@/assets/site/vault.jpg";
import cafePhone from "@/assets/site/cafe-phone.jpg";
import staircase from "@/assets/site/staircase.jpg";
import desk from "@/assets/site/desk.jpg";
import ledger from "@/assets/site/ledger.jpg";
import scale from "@/assets/site/scale.jpg";
import documents from "@/assets/site/documents.jpg";
import globe from "@/assets/site/globe.jpg";
import hourglass from "@/assets/site/hourglass.jpg";
import phoneKeys from "@/assets/site/phone-keys.jpg";
import bankerPortrait from "@/assets/site/banker-portrait.jpg";
import district from "@/assets/site/district.jpg";
import palmShadow from "@/assets/site/palm-shadow.jpg";

/** A site photograph with its pixel size, so the page reserves its space before it loads. */
export type Img = { src: string; w: number; h: number };
const im = (src: string, w: number, h: number): Img => ({ src, w, h });

export const IMG = {
  heroBay: im(heroBay, 2048, 1152),
  bayDusk: im(bayDusk, 2000, 1125),
  canal: im(canal, 2000, 1123),
  bridge: im(bridge, 2000, 1123),
  facade: im(facade, 2000, 1123),
  cascoViejo: im(cascoViejo, 1800, 1200),
  bankerMeeting: im(bankerMeeting, 1800, 1200),
  lobby: im(lobby, 1800, 1200),
  lounge: im(lounge, 1800, 1200),
  signing: im(signing, 1800, 1200),
  family: im(family, 1800, 1200),
  entrepreneur: im(entrepreneur, 1800, 1200),
  traveller: im(traveller, 1800, 1200),
  vault: im(vault, 1800, 1200),
  cafePhone: im(cafePhone, 1800, 1200),
  staircase: im(staircase, 1800, 1200),
  desk: im(desk, 1800, 1200),
  ledger: im(ledger, 1800, 1200),
  scale: im(scale, 1800, 1200),
  documents: im(documents, 1800, 1200),
  globe: im(globe, 1800, 1200),
  hourglass: im(hourglass, 1800, 1200),
  phoneKeys: im(phoneKeys, 1800, 1200),
  bankerPortrait: im(bankerPortrait, 1280, 1606),
  district: im(district, 1280, 1606),
  palmShadow: im(palmShadow, 1280, 1606),
};
export type ImgKey = keyof typeof IMG;
