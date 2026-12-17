"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/* "Comment ça marche" — a motion-design film built live in the page with GSAP (no video
   file: sharp on every screen, light, never uses the Blob store).

   One continuous journey through YALM's own photos: through the doors of the wedding
   hall into the reception room, the prestations floating in 3D, a calendar whose chosen
   day opens the next scene, an arch-framed 360° booth, a photo cut into strips and
   rebuilt, a circle reveal, instant prints thrown under flashes, a mosaic assembling
   into the coffret, then every photo converging into the logo — and back to the start
   with no visible seam. Each scene matches one sentence of the voice-over.

   Sound (off until the visitor asks): subtle synthesized whooshes and chimes, no music,
   plus the voice (recorded /voix/NN-key.mp3 if present, else the browser's French
   voice). Reduced motion: nothing plays on its own; chapters show each scene at rest. */

const DEPOSIT = 40;
const BALANCE_DAYS = 7;

const PHOTO = {
  portes: "/motion/portes.webp",
  salle: "/motion/salle.webp",
  arche: "/hero-salle.webp",
  miroirDeco: "/galerie/miroir-photobooth-deco.webp",
  miroirDuo: "/galerie/miroir-photobooth-duo.webp",
  miroirInvites: "/galerie/miroir-photobooth-invites.webp",
  livreDor: "/galerie/miroir-et-livre-dor-audio.webp",
  colonnes: "/galerie/colonnes-plissees.webp",
  b360: "/galerie/photobooth-360.webp",
  b360plateau: "/galerie/photobooth-360-plateau.webp",
  b360invite: "/galerie/photobooth-360-invite.webp",
};

type Chapter = { key: string; label: string; base: number; voice: string };

const CHAPTERS: Chapter[] = [
  {
    key: "intro",
    label: "Intro",
    base: 7,
    voice: `Votre événement mérite d'être inoubliable. Chez YALM Events, on s'occupe de tout pour que vous n'ayez qu'une chose à faire : profiter ! Découvrez comment ça marche, en quelques clics.`,
  },
  {
    key: "choose",
    label: "Choisir",
    base: 10,
    voice: `Tout commence par vos envies ! Photobooth, photobooth 360, livre d'or audio, décoration sur mesure… Piochez ce qui vous fait rêver, choisissez une formule déjà prête, ou composez la vôtre !`,
  },
  {
    key: "date",
    label: "Date",
    base: 8.5,
    voice: `Une date en tête ? Indiquez-la, et le site vous dit instantanément si c'est disponible. Simple, rapide, sans attendre !`,
  },
  {
    key: "pay",
    label: "Réserver",
    base: 9.5,
    voice: `Coup de cœur ? Réservez tout de suite ! Un acompte de ${DEPOSIT} %, ou la totalité si vous préférez, et votre date est à vous. Le paiement est rapide et entièrement sécurisé.`,
  },
  {
    key: "email",
    label: "Confirmation",
    base: 9,
    voice: `Et voilà, c'est réservé ! Vous recevez aussitôt votre confirmation par email, et notre équipe vous contacte pour préparer chaque détail avec vous.`,
  },
  {
    key: "balance",
    label: "Solde",
    base: 9,
    voice: `Pour le solde, rien de plus simple : un lien vous arrive par email, à régler en ligne jusqu'à ${BALANCE_DAYS} jours avant le grand jour. Même principe pour nos prestations sur devis.`,
  },
  {
    key: "dday",
    label: "Jour J",
    base: 9.5,
    voice: `Le grand jour est arrivé ! On installe tout sur place, et la magie opère : vos invités prennent la pose, rient, dansent… et vous laissent des messages pleins d'émotion.`,
  },
  {
    key: "coffret",
    label: "Coffret",
    base: 10,
    voice: `Et la fête continue ! Retrouvez toutes vos photos, vos vidéos et les messages de vos invités dans votre coffret souvenir en ligne, rien que pour vous, à revivre encore et encore.`,
  },
  {
    key: "end",
    label: "À vous",
    base: 8.5,
    voice: `Alors, prêts à créer des souvenirs inoubliables ? Découvrez nos prestations, ou parlons ensemble de votre événement. On a hâte de vous rencontrer !`,
  },
];

// Scene length: its own pace, longer if its sentence needs it.
const duration = (c: Chapter) => Math.max(c.base, c.voice.length * 0.068 + 1.2);
const STARTS = CHAPTERS.reduce<number[]>((acc, c, i) => [...acc, i === 0 ? 0 : acc[i - 1] + duration(CHAPTERS[i - 1])], []);
const TOTAL = STARTS[STARTS.length - 1] + duration(CHAPTERS[CHAPTERS.length - 1]);
const voiceFile = (i: number) => `/voix/${String(i + 1).padStart(2, "0")}-${CHAPTERS[i].key}.mp3`;

/* ───── Sound design: tiny synthesized cues (Web Audio), only after the visitor's click ───── */
type Sfx = "whoosh" | "pop" | "shimmer" | "flash";
function makeSfx() {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const out = ctx.createGain();
  out.gain.value = 0.32;
  out.connect(ctx.destination);
  const noise = (len: number) => {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource();
    s.buffer = b;
    return s;
  };
  return {
    ctx,
    play(kind: Sfx) {
      const t = ctx.currentTime;
      if (kind === "whoosh" || kind === "flash") {
        const len = kind === "whoosh" ? 0.9 : 0.25;
        const src = noise(len);
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.Q.value = 0.8;
        f.frequency.setValueAtTime(kind === "whoosh" ? 300 : 2500, t);
        f.frequency.exponentialRampToValueAtTime(kind === "whoosh" ? 2200 : 6000, t + len * 0.7);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(kind === "whoosh" ? 0.5 : 0.35, t + len * 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        src.connect(f).connect(g).connect(out);
        src.start(t);
        src.stop(t + len);
      } else {
        const notes = kind === "pop" ? [880] : [1320, 1760, 2640];
        notes.forEach((hz, i) => {
          const o = ctx.createOscillator();
          o.type = "sine";
          o.frequency.value = hz;
          const g = ctx.createGain();
          const s = t + i * 0.06;
          const len = kind === "pop" ? 0.18 : 1.1;
          g.gain.setValueAtTime(0.0001, s);
          g.gain.exponentialRampToValueAtTime(kind === "pop" ? 0.18 : 0.08, s + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, s + len);
          o.connect(g).connect(out);
          o.start(s);
          o.stop(s + len);
        });
      }
    },
  };
}

function frenchVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
  const rank = (v: SpeechSynthesisVoice) =>
    (/natural|online|neural|google/i.test(v.name) ? 0 : 2) + (v.lang.toLowerCase() === "fr-fr" ? 0 : 1);
  return voices.sort((x, y) => rank(x) - rank(y))[0] ?? null;
}

/* Words split for kinetic type: each word rises from behind its own mask. */
function Kinetic({ text, className = "", cls }: { text: string; className?: string; cls: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-top">
          <span className={`${cls} inline-block`}>{w}</span>
          {" "}
        </span>
      ))}
    </span>
  );
}

const fill = "absolute inset-0 h-full w-full object-cover";

export function SiteExplainer() {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const barRef = useRef<HTMLSpanElement[]>([]);
  const soundRef = useRef<{ sfx: ReturnType<typeof makeSfx> | null; on: boolean; audio: HTMLAudioElement | null }>({
    sfx: null,
    on: false,
    audio: null,
  });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);

  // Build the whole choreography once.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const S = STARTS;
      const D = CHAPTERS.map(duration);
      const end = (i: number) => S[i] + D[i];
      const tl = gsap.timeline({ repeat: -1, paused: reduced, defaults: { ease: "power3.out" } });
      tlRef.current = tl;

      const cue = (kind: Sfx, at: number) =>
        tl.call(() => soundRef.current.on && soundRef.current.sfx?.play(kind), [], at);

      // Every layer starts hidden; the opening state equals the closing one (seamless loop).
      gsap.set(q("[data-layer]"), { autoAlpha: 0 });
      gsap.set(q(".k-word"), { yPercent: 110 });

      CHAPTERS.forEach((_, i) => tl.addLabel(`c${i}`, S[i]));

      /* 0 — Intro: kinetic headline, then the doors of the wedding hall open into the room */
      tl.set(q(".l-intro"), { autoAlpha: 1 }, S[0]);
      tl.fromTo(q(".l-intro .k-word"), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.08, ease: "expo.out" }, S[0] + 0.2);
      tl.fromTo(q(".intro-line"), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, S[0] + 0.6);
      tl.to(q(".l-intro .k-word"), { yPercent: -110, duration: 0.8, stagger: 0.04, ease: "power3.in" }, S[0] + 2.6);
      tl.to(q(".intro-line"), { scaleX: 0, transformOrigin: "right", duration: 0.8, ease: "power3.in" }, S[0] + 2.7);
      tl.set(q(".l-portes"), { autoAlpha: 1 }, S[0] + 3.4);
      tl.fromTo(
        q(".portes-mask"),
        { clipPath: "inset(42% 44% 42% 44% round 999px 999px 0 0)" },
        { clipPath: "inset(10% 30% 0% 30% round 999px 999px 0 0)", duration: 1.6, ease: "expo.inOut" },
        S[0] + 3.4,
      );
      tl.fromTo(q(".portes-img"), { scale: 1.5 }, { scale: 1.1, duration: 2.2, ease: "power2.out" }, S[0] + 3.4);
      cue("whoosh", S[0] + 3.5);
      tl.to(q(".portes-img"), { scale: 1.32, xPercent: 2, duration: Math.max(0.5, end(0) - 2.3 - (S[0] + 5.6)), ease: "sine.inOut" }, S[0] + 5.6);
      tl.to(q(".portes-mask"), { clipPath: "inset(4% 24% 0% 24% round 999px 999px 0 0)", duration: Math.max(0.5, end(0) - 2.3 - (S[0] + 5.0)), ease: "sine.inOut" }, S[0] + 5.0);
      // Push through the doors: the arch opens to the full frame, then the camera dives in.
      tl.to(q(".portes-mask"), { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0 0)", duration: 1.2, ease: "power3.inOut" }, end(0) - 2.3);
      tl.to(q(".portes-img"), { scale: 3.2, filter: "blur(6px)", duration: 1.6, ease: "power3.in" }, end(0) - 1.6);
      cue("whoosh", end(0) - 1.4);
      tl.set(q(".l-salle"), { autoAlpha: 1 }, end(0) - 0.9);
      tl.fromTo(q(".salle-img"), { scale: 0.6, filter: "blur(8px)" }, { scale: 1.08, filter: "blur(0px)", duration: 1.8, ease: "expo.out" }, end(0) - 0.9);
      tl.to(q(".l-portes"), { autoAlpha: 0, duration: 0.7 }, end(0) - 0.5);

      /* 1 — Choose: the room becomes a stage; prestations float in 3D, words cycle */
      tl.to(q(".salle-img"), { scale: 1.25, xPercent: -4, duration: D[1], ease: "none" }, S[1]);
      tl.to(q(".salle-dim"), { autoAlpha: 0.55, duration: 1.2 }, S[1]);
      tl.set(q(".l-choose"), { autoAlpha: 1 }, S[1]);
      q(".choose-card").forEach((c, k) => {
        tl.fromTo(
          c,
          { z: -900, rotateY: k === 1 ? 0 : k === 0 ? 55 : -55, autoAlpha: 0, yPercent: 30 },
          { z: 0, rotateY: k === 1 ? 0 : k === 0 ? 14 : -14, autoAlpha: 1, yPercent: 0, duration: 1.8, ease: "expo.out" },
          S[1] + 0.4 + k * 0.18,
        );
        const floatFor = Math.max(1, end(1) - 1.6 - (S[1] + 2.2));
        tl.to(c, { y: k % 2 ? -16 : 16, rotateY: (k === 1 ? 0 : k === 0 ? 14 : -14) + (k % 2 ? 6 : -6), duration: floatFor / 3, ease: "sine.inOut", yoyo: true, repeat: 2 }, S[1] + 2.2);
      });
      cue("whoosh", S[1] + 0.4);
      const words = q(".choose-word");
      words.forEach((w, k) => {
        const gap = Math.max(1.3, (D[1] - 4) / words.length);
        const at = S[1] + 1.4 + k * gap;
        tl.fromTo(w, { yPercent: 110, autoAlpha: 1 }, { yPercent: 0, duration: 0.7, ease: "expo.out" }, at);
        if (k < words.length - 1) tl.to(w, { yPercent: -110, duration: 0.5, ease: "power3.in" }, at + gap - 0.25);
        cue("pop", at + 0.1);
      });
      // The centre card (mirror) flies to the camera and becomes the next environment.
      tl.to(q(".choose-card-0, .choose-card-2"), { z: -600, autoAlpha: 0, duration: 1.1, ease: "power3.in" }, end(1) - 1.6);
      tl.to(q(".choose-word"), { autoAlpha: 0, duration: 0.5 }, end(1) - 1.4);
      tl.to(q(".choose-card-1"), { z: 0, scale: 6, rotateY: 0, duration: 1.4, ease: "expo.in" }, end(1) - 1.4);
      cue("whoosh", end(1) - 1.2);

      /* 2 — Date: the mirror photo lives on; a calendar settles, the day fills to a circle */
      tl.set(q(".l-date"), { autoAlpha: 1 }, end(1) - 0.3);
      tl.to(q(".l-choose, .l-salle"), { autoAlpha: 0, duration: 0.4 }, end(1) - 0.2);
      tl.fromTo(q(".date-img"), { scale: 1.35 }, { scale: 1.05, duration: D[2] + 0.6, ease: "power1.out" }, end(1) - 0.3);
      tl.fromTo(q(".date-cal"), { yPercent: 40, rotateX: -35, autoAlpha: 0 }, { yPercent: 0, rotateX: 0, autoAlpha: 1, duration: 1.3, ease: "expo.out" }, S[2] + 0.5);
      tl.fromTo(q(".date-cell"), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, stagger: { each: 0.025, from: "start" }, ease: "back.out(2)" }, S[2] + 0.9);
      tl.fromTo(q(".date-pick"), { scale: 0 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.5)" }, S[2] + 2.6);
      cue("pop", S[2] + 2.6);
      tl.fromTo(q(".date-ok"), { xPercent: -20, autoAlpha: 0 }, { xPercent: 0, autoAlpha: 1, duration: 0.7 }, S[2] + 3.2);
      cue("shimmer", S[2] + 3.2);
      tl.to(q(".date-cal"), { rotateY: 8, rotateX: 4, y: -10, duration: Math.max(1, end(2) - 1.3 - (S[2] + 2)), ease: "sine.inOut" }, S[2] + 2);
      tl.fromTo(q(".k-date .k-word"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: "expo.out" }, S[2] + 0.6);
      // The chosen day grows into a full-frame circle that carries the next scene.
      tl.to(q(".date-cal, .date-ok, .k-date"), { autoAlpha: 0, duration: 0.5 }, end(2) - 1.3);
      tl.set(q(".l-pay"), { autoAlpha: 1 }, end(2) - 1.1);
      tl.fromTo(q(".pay-reveal"), { clipPath: "circle(0% at 62% 58%)" }, { clipPath: "circle(150% at 62% 58%)", duration: 1.5, ease: "expo.inOut" }, end(2) - 1.1);
      cue("whoosh", end(2) - 1.0);
      tl.set(q(".l-date"), { autoAlpha: 0 }, end(2) + 0.4);

      /* 3 — Pay: the 360° booth turns in its arch; the deposit counts up; the date is yours */
      tl.fromTo(q(".pay-arch"), { rotateY: -70, xPercent: -30, autoAlpha: 0 }, { rotateY: -12, xPercent: 0, autoAlpha: 1, duration: 1.6, ease: "expo.out" }, S[3] + 0.2);
      tl.to(q(".pay-arch"), { rotateY: 8, duration: D[3] - 2, ease: "sine.inOut" }, S[3] + 1.8);
      tl.fromTo(q(".pay-arch-img"), { scale: 1.4 }, { scale: 1.05, duration: D[3], ease: "power1.out" }, S[3]);
      tl.fromTo(q(".pay-card"), { x: 80, rotateY: 25, autoAlpha: 0 }, { x: 0, rotateY: 0, autoAlpha: 1, duration: 1.3, ease: "expo.out" }, S[3] + 0.8);
      const counter = { v: 0 };
      tl.to(counter, {
        v: DEPOSIT,
        duration: 1.6,
        ease: "power2.out",
        onUpdate: () => q(".pay-num").forEach((n) => (n.textContent = `${Math.round(counter.v)} %`)),
      }, S[3] + 1.6);
      tl.fromTo(q(".pay-btn"), { scale: 1 }, { scale: 0.92, duration: 0.15, yoyo: true, repeat: 1, ease: "power2.inOut" }, S[3] + 3.6);
      cue("pop", S[3] + 3.6);
      tl.fromTo(q(".pay-lock"), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.6 }, S[3] + 3.9);
      tl.fromTo(q(".k-pay .k-word"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.07, ease: "expo.out" }, S[3] + 4.2);
      cue("shimmer", S[3] + 4.3);
      tl.to(q(".pay-card"), { y: -12, rotateY: -6, duration: Math.max(1, end(3) - 1.2 - (S[3] + 2.2)), ease: "sine.inOut" }, S[3] + 2.2);
      // Card and arch fold away along a diagonal sweep.
      tl.to(q(".pay-card"), { x: 200, rotateZ: 8, autoAlpha: 0, duration: 0.9, ease: "power3.in" }, end(3) - 1.2);
      tl.to(q(".pay-arch"), { x: -200, rotateZ: -8, autoAlpha: 0, duration: 0.9, ease: "power3.in" }, end(3) - 1.1);
      tl.to(q(".k-pay"), { autoAlpha: 0, duration: 0.5 }, end(3) - 1.0);
      cue("whoosh", end(3) - 1.1);

      /* 4 — Confirmation: a check is drawn, the email lands; the pleated columns are cut
            into strips and rebuilt, slat by slat */
      tl.set(q(".l-email"), { autoAlpha: 1 }, end(3) - 0.4);
      tl.to(q(".l-pay"), { autoAlpha: 0, duration: 0.4 }, end(3) - 0.2);
      q(".email-strip").forEach((s, k) => {
        tl.fromTo(s, { yPercent: k % 2 ? -105 : 105 }, { yPercent: 0, duration: 1.2, ease: "expo.out" }, S[4] + 0.05 * k);
      });
      cue("whoosh", S[4]);
      tl.fromTo(q(".email-strips"), { scale: 1.25 }, { scale: 1, duration: D[4], ease: "power1.out" }, S[4]);
      tl.fromTo(q(".email-check-ring"), { strokeDashoffset: 190 }, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" }, S[4] + 1);
      tl.fromTo(q(".email-check-tick"), { strokeDashoffset: 60 }, { strokeDashoffset: 0, duration: 0.6, ease: "power2.out" }, S[4] + 1.8);
      cue("shimmer", S[4] + 1.9);
      tl.fromTo(q(".email-card"), { y: 70, rotateX: 40, autoAlpha: 0 }, { y: 0, rotateX: 0, autoAlpha: 1, duration: 1.2, ease: "expo.out" }, S[4] + 2.3);
      tl.fromTo(q(".email-row"), { x: -16, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.5, stagger: 0.18 }, S[4] + 3);
      tl.to(q(".email-card"), { y: -10, rotateX: -6, duration: Math.max(1, end(4) - 1.3 - (S[4] + 3.6)), ease: "sine.inOut" }, S[4] + 3.6);
      tl.fromTo(q(".k-email .k-word"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: "expo.out" }, S[4] + 3.8);
      // The strips split open again (deconstruction) to reveal the next photo behind.
      tl.to(q(".email-card, .email-check, .k-email"), { autoAlpha: 0, duration: 0.5 }, end(4) - 1.3);
      tl.set(q(".l-balance"), { autoAlpha: 1 }, end(4) - 1.1);
      q(".email-strip").forEach((s, k) => {
        tl.to(s, { yPercent: k % 2 ? 105 : -105, duration: 1, ease: "expo.in" }, end(4) - 1.2 + 0.04 * k);
      });
      cue("whoosh", end(4) - 1.0);
      tl.set(q(".l-email"), { autoAlpha: 0 }, end(4) + 0.1);

      /* 5 — Balance: the guest-book mirror slides in parallax; the payment link glides */
      tl.fromTo(q(".bal-img"), { scale: 1.3, yPercent: 6 }, { scale: 1.05, yPercent: -4, duration: D[5] + 1, ease: "none" }, end(4) - 1.1);
      tl.fromTo(q(".bal-card"), { y: 120, autoAlpha: 0, rotateZ: -4 }, { y: 0, autoAlpha: 1, rotateZ: 0, duration: 1.4, ease: "expo.out" }, S[5] + 0.6);
      tl.fromTo(q(".bal-link"), { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "expo.inOut" }, S[5] + 1.6);
      tl.fromTo(q(".bal-btn"), { scale: 1 }, { scale: 0.92, duration: 0.15, yoyo: true, repeat: 1 }, S[5] + 3.2);
      cue("pop", S[5] + 3.2);
      tl.fromTo(q(".bal-ok"), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(2)" }, S[5] + 3.6);
      cue("shimmer", S[5] + 3.7);
      tl.to(q(".bal-card"), { y: -12, rotateZ: 1.5, duration: Math.max(1, end(5) - 0.9 - (S[5] + 2)), ease: "sine.inOut" }, S[5] + 2);
      tl.fromTo(q(".k-bal .k-word"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: "expo.out" }, S[5] + 0.8);
      // A camera flash whites the frame and opens on the floral arch.
      tl.to(q(".bal-card, .bal-ok, .k-bal"), { autoAlpha: 0, duration: 0.4 }, end(5) - 0.9);
      tl.fromTo(q(".flash"), { autoAlpha: 0 }, { autoAlpha: 0.95, duration: 0.18, ease: "power1.in" }, end(5) - 0.5);
      cue("flash", end(5) - 0.5);
      tl.set(q(".l-dday"), { autoAlpha: 1 }, end(5) - 0.32);
      tl.set(q(".l-balance"), { autoAlpha: 0 }, end(5) - 0.3);
      tl.to(q(".flash"), { autoAlpha: 0, duration: 0.9, ease: "power2.out" }, end(5) - 0.3);

      /* 6 — D-day: the arch, prints thrown under the flashes, sparkles drifting */
      tl.fromTo(q(".dday-img"), { scale: 1.25 }, { scale: 1.02, duration: D[6] + 0.5, ease: "power1.out" }, end(5) - 0.3);
      q(".dday-print").forEach((p, k) => {
        const at = S[6] + 0.9 + k * 0.85;
        tl.fromTo(
          p,
          { x: k === 1 ? 0 : k === 0 ? -400 : 400, y: 380, rotateZ: k === 0 ? -40 : k === 1 ? 25 : 35, autoAlpha: 0, scale: 0.6 },
          { x: 0, y: 0, rotateZ: [-8, 5, 10][k], autoAlpha: 1, scale: 1, duration: 1.3, ease: "expo.out" },
          at,
        );
        tl.fromTo(q(".flash"), { autoAlpha: 0 }, { autoAlpha: 0.5, duration: 0.08, yoyo: true, repeat: 1 }, at - 0.1);
        cue("flash", at - 0.1);
      });
      tl.to(q(".dday-print"), { y: -14, rotateZ: "+=4", duration: Math.max(1, end(6) - 1.1 - (S[6] + 4)), stagger: 0.2, ease: "sine.inOut" }, S[6] + 4);
      tl.fromTo(q(".spark"), { scale: 0, autoAlpha: 0, rotate: 0 }, { scale: 1, autoAlpha: 1, rotate: 90, duration: 1.1, stagger: 0.12, ease: "back.out(2)" }, S[6] + 2);
      tl.to(q(".spark"), { y: -40, autoAlpha: 0, duration: 2, stagger: 0.12, ease: "power1.in" }, S[6] + 4.5);
      tl.fromTo(q(".k-dday .k-word"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: "expo.out" }, S[6] + 0.5);
      // Prints and arch scatter into the tiles of the coffret.
      tl.to(q(".dday-print, .k-dday"), { autoAlpha: 0, scale: 0.5, duration: 0.7, ease: "power3.in" }, end(6) - 1.1);
      tl.to(q(".dday-img"), { scale: 0.35, borderRadius: "24px", duration: 1.2, ease: "expo.inOut" }, end(6) - 1.2);
      cue("whoosh", end(6) - 1.1);
      tl.set(q(".l-coffret"), { autoAlpha: 1 }, end(6) - 0.4);
      tl.to(q(".l-dday"), { autoAlpha: 0, duration: 0.4 }, end(6) - 0.2);

      /* 7 — Coffret: scattered photos assemble into the grid; a voice message plays */
      q(".tile").forEach((t, k) => {
        const a = (k / 8) * Math.PI * 2;
        tl.fromTo(
          t,
          { x: Math.cos(a) * 520, y: Math.sin(a) * 340, rotateZ: (k % 2 ? 1 : -1) * 35, scale: 0.4, autoAlpha: 0 },
          { x: 0, y: 0, rotateZ: 0, scale: 1, autoAlpha: 1, duration: 1.5, ease: "expo.out" },
          S[7] - 0.2 + k * 0.07,
        );
      });
      cue("shimmer", S[7] + 0.4);
      tl.fromTo(q(".coffret-grid"), { rotateX: 30, rotateZ: -6 }, { rotateX: 0, rotateZ: 0, duration: 2.2, ease: "expo.out" }, S[7]);
      tl.to(q(".coffret-grid"), { rotateY: 10, rotateX: 6, scale: 1.04, duration: Math.max(1, S[8] - 0.6 - (S[7] + 2.2)), ease: "sine.inOut" }, S[7] + 2.2);
      tl.fromTo(q(".coffret-player"), { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9 }, S[7] + 2);
      tl.fromTo(q(".wave"), { scaleY: 0.2 }, { scaleY: 1, duration: 0.35, stagger: { each: 0.05, repeat: 9, yoyo: true }, ease: "sine.inOut" }, S[7] + 2.4);
      tl.fromTo(q(".k-coffret .k-word"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.06, ease: "expo.out" }, S[7] + 0.9);

      /* 8 — Finale: every tile converges into a disc that unveils the logo */
      tl.to(q(".coffret-player, .k-coffret"), { autoAlpha: 0, duration: 0.5 }, S[8] - 0.6);
      tl.to(q(".tile"), { x: 0, y: 0, scale: 0.2, rotateZ: 180, borderRadius: "999px", duration: 1.3, stagger: 0.04, ease: "expo.inOut" }, S[8] - 0.4);
      cue("whoosh", S[8] - 0.3);
      tl.set(q(".l-end"), { autoAlpha: 1 }, S[8] + 0.6);
      tl.fromTo(q(".end-disc"), { scale: 0 }, { scale: 1, duration: 1, ease: "expo.out" }, S[8] + 0.6);
      tl.to(q(".l-coffret"), { autoAlpha: 0, duration: 0.3 }, S[8] + 0.8);
      tl.to(q(".end-disc"), { scale: 9, duration: 1.4, ease: "expo.inOut" }, S[8] + 1.4);
      tl.fromTo(q(".end-logo"), { clipPath: "inset(0 100% 0 0)", scale: 1.15, letterSpacing: "0.4em" }, { clipPath: "inset(0 0% 0 0)", scale: 1, duration: 1.6, ease: "expo.inOut" }, S[8] + 2);
      cue("shimmer", S[8] + 2.4);
      tl.fromTo(q(".k-end .k-word"), { yPercent: 110 }, { yPercent: 0, duration: 0.9, stagger: 0.05, ease: "expo.out" }, S[8] + 3);
      tl.fromTo(q(".end-cta"), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12 }, S[8] + 3.6);
      // Close back to the opening state (empty bordeaux frame) for a seamless loop.
      tl.to(q(".l-end"), { autoAlpha: 0, duration: 0.8, ease: "power2.in" }, TOTAL - 0.8);

      // Chapter tracking, the progress bar, and the voice of each chapter.
      let last = -1;
      tl.eventCallback("onUpdate", () => {
        const t = tl.time();
        let i = 0;
        while (i < CHAPTERS.length - 1 && t >= S[i + 1]) i++;
        const p = Math.min(1, (t - S[i]) / D[i]);
        barRef.current.forEach((b, k) => b && (b.style.width = `${k < i ? 100 : k === i ? p * 100 : 0}%`));
        if (i !== last) {
          last = i;
          setIndex(i);
          speak(i);
        }
      });

      if (reduced) tl.seek(S[0] + D[0] - 0.01);
    }, el);

    return () => {
      ctx.revert();
      // (speak/stopVoice only read refs, so the first render's copies stay valid)
      tlRef.current = null;
      stopVoice();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopVoice() {
    soundRef.current.audio?.pause();
    soundRef.current.audio = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function speak(i: number) {
    stopVoice();
    if (!soundRef.current.on) return;
    const audio = new Audio(voiceFile(i));
    soundRef.current.audio = audio;
    let fellBack = false;
    const tts = () => {
      if (fellBack || soundRef.current.audio !== audio || !("speechSynthesis" in window)) return;
      fellBack = true;
      const u = new SpeechSynthesisUtterance(CHAPTERS[i].voice);
      u.lang = "fr-FR";
      u.rate = 1;
      const v = frenchVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    };
    audio.onerror = tts;
    audio.play().catch(() => {
      if (!audio.error) tts();
    });
  }

  function toggleSound() {
    const s = soundRef.current;
    if (s.on) {
      s.on = false;
      stopVoice();
      setSoundOn(false);
      return;
    }
    if (!s.sfx) {
      try {
        s.sfx = makeSfx();
      } catch {
        s.sfx = null;
      }
    }
    s.sfx?.ctx.resume();
    s.on = true;
    setSoundOn(true);
    // Replay the current chapter from its start with its sentence.
    seek(index);
  }

  function seek(i: number) {
    const tl = tlRef.current;
    if (!tl) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      tl.seek(STARTS[i] + duration(CHAPTERS[i]) - 0.01);
      setIndex(i);
      return;
    }
    tl.seek(STARTS[i] + 0.001);
    setIndex(i);
    speak(i);
    if (!playing) {
      tl.play();
      setPlaying(true);
    }
  }

  function togglePlay() {
    const tl = tlRef.current;
    if (!tl) return;
    if (playing) {
      tl.pause();
      stopVoice();
      setPlaying(false);
    } else {
      seek(index);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div
        ref={root}
        className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-bordeaux-rich text-cream shadow-[0_40px_80px_-40px_rgba(78,13,21,0.7)] [perspective:1400px] sm:aspect-video"
      >
        {/* 0 — Intro headline */}
        <div data-layer className="l-intro absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="font-serif text-[clamp(1.6rem,4.4vw,3.4rem)] uppercase leading-[1.1] tracking-[0.05em]">
            <Kinetic cls="k-word" text="Votre événement" />
            <br />
            <Kinetic cls="k-word" text="mérite d'être inoubliable" />
          </p>
          <span className="intro-line mt-6 block h-px w-40 origin-left bg-cream/60" />
        </div>

        {/* 0 — Doors of the wedding hall */}
        <div data-layer className="l-portes absolute inset-0">
          <div className="portes-mask absolute inset-0 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PHOTO.portes} alt="" className={`portes-img ${fill}`} />
          </div>
        </div>

        {/* 0→1 — The reception room */}
        <div data-layer className="l-salle absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTO.salle} alt="Salle de réception décorée" className={`salle-img ${fill}`} />
          <div className="salle-dim absolute inset-0 bg-[#2a0509] opacity-0" />
        </div>

        {/* 1 — Prestations floating in 3D */}
        <div data-layer className="l-choose absolute inset-0 [transform-style:preserve-3d]">
          <div className="absolute inset-x-0 top-[12%] flex items-center justify-center gap-[3%] [transform-style:preserve-3d]">
            {[PHOTO.b360, PHOTO.miroirDeco, PHOTO.livreDor].map((src, k) => (
              <div
                key={src}
                className={`choose-card choose-card-${k} relative aspect-[3/4] w-[24%] overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(0,0,0,0.7)] sm:w-[20%] ${
                  k === 1 ? "z-10 sm:w-[23%]" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className={fill} />
              </div>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-[9%] text-center">
            <p className="label-caps text-cream/70">Tout commence par vos envies</p>
            <div className="relative mt-3 h-[1.3em] overflow-hidden font-serif text-[clamp(1.4rem,3.4vw,2.6rem)] uppercase tracking-[0.06em]">
              {["Photobooth", "Photobooth 360°", "Livre d'or audio", "Décoration sur mesure"].map((w) => (
                <span key={w} className="choose-word absolute inset-x-0">
                  {w}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 2 — Date */}
        <div data-layer className="l-date absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTO.miroirDeco} alt="Miroir photobooth" className={`date-img ${fill}`} />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2a0509]/80 via-[#2a0509]/40 to-transparent" />
          <p className="k-date absolute left-[7%] top-[12%] max-w-[46%] font-serif text-[clamp(1.4rem,3.6vw,2.8rem)] uppercase leading-[1.1] tracking-[0.04em]">
            <Kinetic cls="k-word" text={"Une date en tête\u00a0?"} />
          </p>
          <div className="date-cal absolute bottom-[10%] left-[7%] w-[78%] rounded-2xl bg-cream/95 p-4 text-bordeaux shadow-2xl sm:w-[40%] sm:p-5">
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-bordeaux/60">Date de l&apos;événement</p>
            <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[0.6rem]">
              {Array.from({ length: 28 }, (_, k) => (
                <span key={k} className="date-cell relative rounded-md bg-bordeaux/5 py-1">
                  {k === 19 && <span className="date-pick absolute inset-0 rounded-md bg-bordeaux" />}
                  <span className={`relative ${k === 19 ? "text-cream" : ""}`}>{k + 1}</span>
                </span>
              ))}
            </div>
          </div>
          <p className="date-ok absolute bottom-[10%] right-[7%] rounded-full bg-cream px-4 py-2 text-xs text-bordeaux shadow-xl sm:bottom-[14%] sm:right-[12%]">
            ✓ Disponible le 20
          </p>
        </div>

        {/* 3 — Booking & deposit (revealed by a circle from the chosen day) */}
        <div data-layer className="l-pay absolute inset-0">
          <div className="pay-reveal absolute inset-0 bg-bordeaux-rich [perspective:1200px]">
            <div className="pay-arch absolute bottom-0 left-[6%] h-[78%] w-[40%] overflow-hidden rounded-t-full shadow-2xl sm:left-[9%] sm:w-[30%]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PHOTO.b360plateau} alt="Photobooth 360°" className={`pay-arch-img ${fill}`} />
            </div>
            <div className="pay-card absolute right-[6%] top-[14%] w-[48%] rounded-2xl bg-cream p-4 text-bordeaux shadow-2xl sm:right-[10%] sm:w-[34%] sm:p-6">
              <p className="text-[0.65rem] uppercase tracking-[0.18em] text-bordeaux/60">Acompte</p>
              <p className="pay-num mt-1 font-serif text-[clamp(1.8rem,4vw,3rem)]">0 %</p>
              <p className="text-[0.65rem] text-bordeaux/60">ou la totalité</p>
              <div className="mt-3 rounded-lg bg-bordeaux/5 px-3 py-2 text-[0.6rem] tracking-[0.25em] text-bordeaux/60">•••• 4242</div>
              <div className="pay-btn mt-3 rounded-full bg-bordeaux py-2 text-center text-[0.6rem] uppercase tracking-[0.18em] text-cream">
                Réserver
              </div>
              <p className="pay-lock mt-2 text-center text-[0.6rem] text-bordeaux/60">Paiement sécurisé</p>
            </div>
            <p className="k-pay absolute bottom-[9%] right-[6%] text-right font-serif text-[clamp(1.3rem,3.2vw,2.4rem)] uppercase tracking-[0.05em] sm:right-[10%]">
              <Kinetic cls="k-word" text="Votre date est à vous" />
            </p>
          </div>
        </div>

        {/* 4 — Confirmation over the pleated columns, cut into strips */}
        <div data-layer className="l-email absolute inset-0 overflow-hidden">
          <div className="email-strips absolute inset-0 flex">
            {Array.from({ length: 7 }, (_, k) => (
              <div key={k} className="relative h-full flex-1 overflow-hidden">
                <div
                  className="email-strip absolute inset-0 bg-cover"
                  style={{ backgroundImage: `url(${PHOTO.colonnes})`, backgroundSize: "700% auto", backgroundPosition: `${(k / 6) * 100}% 45%` }}
                />
              </div>
            ))}
          </div>
          <div className="absolute inset-0 bg-[#2a0509]/45" />
          <svg className="email-check absolute left-1/2 top-[16%] h-16 w-16 -translate-x-1/2 sm:h-20 sm:w-20" viewBox="0 0 64 64" fill="none" aria-hidden>
            <circle className="email-check-ring" cx="32" cy="32" r="29" stroke="#fcf5ea" strokeWidth="2" strokeDasharray="190" />
            <path className="email-check-tick" d="M20 33l8 8 17-18" stroke="#fcf5ea" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="60" />
          </svg>
          <div className="email-card absolute left-1/2 top-[40%] w-[80%] -translate-x-1/2 rounded-2xl bg-cream p-4 text-bordeaux shadow-2xl sm:w-[36%]">
            <p className="text-xs">YALM Events · Réservation confirmée</p>
            {["Prestation réservée", "Date bloquée", "Acompte reçu"].map((r) => (
              <p key={r} className="email-row mt-2 flex items-center gap-2 text-[0.7rem]">
                <span className="text-bordeaux/50">✓</span>
                {r}
              </p>
            ))}
          </div>
          <p className="k-email absolute inset-x-0 bottom-[9%] text-center font-serif text-[clamp(1.2rem,3vw,2.2rem)] uppercase tracking-[0.05em]">
            <Kinetic cls="k-word" text="Chaque détail, préparé avec vous" />
          </p>
        </div>

        {/* 5 — Balance */}
        <div data-layer className="l-balance absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTO.livreDor} alt="Miroir et livre d'or audio" className={`bal-img ${fill} object-[50%_30%]`} />
          <div className="absolute inset-0 bg-gradient-to-l from-[#2a0509]/85 via-[#2a0509]/35 to-transparent" />
          <p className="k-bal absolute right-[7%] top-[12%] max-w-[50%] text-right font-serif text-[clamp(1.3rem,3.3vw,2.6rem)] uppercase leading-[1.1] tracking-[0.04em]">
            <Kinetic cls="k-word" text="Le solde, en un clic" />
          </p>
          <div className="bal-card absolute bottom-[12%] right-[7%] w-[78%] rounded-2xl bg-cream p-4 text-bordeaux shadow-2xl sm:w-[36%] sm:p-5">
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-bordeaux/60">Lien de paiement</p>
            <span className="bal-link mt-2 block h-px origin-left bg-bordeaux/30" />
            <p className="mt-2 text-[0.7rem]">À régler au plus tard {BALANCE_DAYS} jours avant</p>
            <div className="bal-btn mt-3 rounded-full bg-bordeaux py-2 text-center text-[0.6rem] uppercase tracking-[0.18em] text-cream">
              Payer le solde
            </div>
          </div>
          <p className="bal-ok absolute bottom-[12%] left-[7%] hidden rounded-full bg-cream px-4 py-2 text-xs text-bordeaux shadow-xl sm:block">
            ✓ Tout est réglé
          </p>
        </div>

        {/* 6 — D-day */}
        <div data-layer className="l-dday absolute inset-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PHOTO.arche} alt="Arche fleurie" className={`dday-img ${fill}`} />
          <div className="absolute inset-0 bg-[#2a0509]/35" />
          <div className="absolute inset-x-0 bottom-[16%] flex justify-center gap-[3%]">
            {[PHOTO.miroirDuo, PHOTO.b360invite, PHOTO.miroirInvites].map((src) => (
              <div key={src} className="dday-print w-[26%] bg-cream p-1.5 pb-5 shadow-2xl sm:w-[16%] sm:p-2 sm:pb-7">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="aspect-square w-full object-cover" />
              </div>
            ))}
          </div>
          {[
            [14, 18],
            [30, 10],
            [52, 16],
            [70, 8],
            [86, 20],
            [22, 34],
            [78, 36],
          ].map(([x, y], k) => (
            <span key={k} className="spark absolute text-cream" style={{ left: `${x}%`, top: `${y}%`, fontSize: `${12 + (k % 3) * 6}px` }}>
              ✦
            </span>
          ))}
          <p className="k-dday absolute inset-x-0 top-[9%] text-center font-serif text-[clamp(1.4rem,3.6vw,2.8rem)] uppercase tracking-[0.05em]">
            <Kinetic cls="k-word" text="Le grand jour est arrivé" />
          </p>
        </div>

        {/* 7 — Coffret: the photos assemble */}
        <div data-layer className="l-coffret absolute inset-0 flex flex-col items-center justify-center [perspective:1200px]">
          <p className="k-coffret mb-4 text-center font-serif text-[clamp(1.2rem,3vw,2.2rem)] uppercase tracking-[0.05em] sm:mb-6">
            <Kinetic cls="k-word" text="À revivre encore et encore" />
          </p>
          <div className="coffret-grid grid w-[84%] grid-cols-4 gap-1.5 sm:w-[52%] sm:gap-2">
            {[PHOTO.miroirDuo, PHOTO.b360, PHOTO.arche, PHOTO.miroirInvites, PHOTO.colonnes, PHOTO.b360invite, PHOTO.livreDor, PHOTO.miroirDeco].map((src) => (
              <div key={src} className="tile aspect-square overflow-hidden rounded-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
          <div className="coffret-player mt-4 flex w-[84%] items-center gap-3 rounded-full bg-cream/12 px-4 py-2 backdrop-blur sm:w-[52%]">
            <span className="text-xs">▶</span>
            <span className="flex h-5 flex-1 items-center gap-[3px]">
              {Array.from({ length: 28 }, (_, k) => (
                <span key={k} className="wave block h-full flex-1 origin-center rounded-full bg-cream/70" style={{ transform: `scaleY(${0.3 + ((k * 37) % 10) / 14})` }} />
              ))}
            </span>
            <span className="hidden text-[0.65rem] text-cream/80 sm:inline">Message de vos invités</span>
          </div>
        </div>

        {/* 8 — Finale */}
        <div data-layer className="l-end absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="end-disc absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-bordeaux" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-cream.png" alt="YALM Events" className="end-logo relative h-auto w-40 sm:w-56" />
          <p className="k-end relative mt-5 font-serif text-[clamp(1.1rem,2.6vw,1.9rem)] uppercase tracking-[0.06em]">
            <Kinetic cls="k-word" text="Créons ensemble vos moments inoubliables" />
          </p>
          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <a href="/prestations" className="end-cta btn btn-cream">
              Voir les prestations
            </a>
            <a href="/contact" className="end-cta btn border border-cream/60 text-cream hover:bg-cream hover:text-bordeaux">
              Nous contacter
            </a>
          </div>
        </div>

        {/* Camera flash */}
        <div aria-hidden className="flash pointer-events-none absolute inset-0 bg-cream opacity-0" />

        {/* Controls */}
        <button
          type="button"
          id="explainer-sound"
          onClick={toggleSound}
          aria-pressed={soundOn}
          className={`absolute bottom-4 left-4 z-20 flex items-center gap-2 rounded-full px-4 py-2.5 text-[0.65rem] uppercase tracking-[0.16em] backdrop-blur transition-colors ${
            soundOn ? "bg-cream/15 text-cream hover:bg-cream/25" : "bg-cream text-bordeaux hover:bg-cream-light"
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M11 5 6 9H3v6h3l5 4z" />
            {soundOn ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 6 6M22 9l-6 6" />}
          </svg>
          {soundOn ? "Son activé" : "Activer le son"}
        </button>
        <button
          type="button"
          id="explainer-play"
          onClick={togglePlay}
          aria-label={playing ? "Mettre en pause" : "Lire"}
          className="absolute bottom-4 right-4 z-20 grid h-10 w-10 place-items-center rounded-full bg-cream/15 text-cream backdrop-blur transition-colors hover:bg-cream/25"
        >
          {playing ? "❚❚" : "▶"}
        </button>
      </div>

      {/* Chapters */}
      <div className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${CHAPTERS.length}, minmax(0, 1fr))` }}>
        {CHAPTERS.map((c, i) => (
          <button key={c.key} type="button" onClick={() => seek(i)} className="group text-left" aria-label={`Chapitre ${c.label}`} aria-current={i === index ? "step" : undefined}>
            <span className="block h-1 overflow-hidden rounded-full bg-bordeaux/15">
              <span
                ref={(n) => {
                  if (n) barRef.current[i] = n;
                }}
                className="block h-full w-0 bg-bordeaux"
              />
            </span>
            <span
              className={`mt-1.5 hidden text-[0.6rem] uppercase tracking-[0.12em] sm:block ${
                i === index ? "text-bordeaux" : "text-bordeaux/45 group-hover:text-bordeaux/75"
              }`}
            >
              {c.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
