"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/* "Comment ça marche" — ~40 s looping motion film, built live with GSAP (no video file).
   A 3D phone turns and shows a clean version of the site; a touch ring marks each tap.
   The background slides from bordeaux to beige across the steps and back for a seamless
   loop. Steps: choose, date, book, confirmation + balance, coffret. Optional sound
   (subtle cues + voice: /voix/NN-key.mp3 if present, else the browser's French voice). */

const DEPOSIT = 40;

type Step = { key: string; label: string; title: string; line: string; voice: string; base: number };

const STEPS: Step[] = [
  {
    key: "choisir",
    label: "Choisir",
    title: "Choisissez vos prestations",
    line: "Photobooth, 360°, livre d'or audio… ou une formule toute prête.",
    voice: "Tout commence par vos envies : choisissez vos prestations, ou une formule toute prête.",
    base: 8,
  },
  {
    key: "date",
    label: "Date",
    title: "Indiquez votre date",
    line: "La disponibilité s'affiche instantanément.",
    voice: "Indiquez votre date : le site vous dit instantanément si c'est disponible.",
    base: 7.5,
  },
  {
    key: "reserver",
    label: "Réserver",
    title: "Réservez en un instant",
    line: `Un acompte de ${DEPOSIT} %, ou la totalité : votre date est à vous.`,
    voice: `Réservez en un instant : un acompte de ${DEPOSIT} %, ou la totalité, et votre date est à vous.`,
    base: 8,
  },
  {
    key: "solde",
    label: "Confirmation",
    title: "Confirmé, puis réglé",
    line: "Confirmation immédiate par email, puis le solde se règle en ligne.",
    voice: "Confirmation immédiate par email, puis le solde se règle en ligne, en un clic.",
    base: 8,
  },
  {
    key: "coffret",
    label: "Coffret",
    title: "Revivez vos souvenirs",
    line: "Photos, vidéos et messages de vos invités dans votre coffret.",
    voice: "Après la fête, retrouvez photos, vidéos et messages de vos invités dans votre coffret souvenir.",
    base: 8.5,
  },
];

const dur = (s: Step) => Math.max(s.base, s.voice.length * 0.068 + 1.2);
const STARTS = STEPS.reduce<number[]>((a, _, i) => [...a, i === 0 ? 0 : a[i - 1] + dur(STEPS[i - 1])], []);
const TOTAL = STARTS[STARTS.length - 1] + dur(STEPS[STEPS.length - 1]);
const voiceFile = (i: number) => `/voix/${String(i + 1).padStart(2, "0")}-${STEPS[i].key}.mp3`;

const BORDEAUX = "#4e0d15";
const BEIGE = "#f6ecdc";
const CREAM = "#fcf7f0";

/* ───── Sound: subtle synthesized cues (Web Audio), only after the visitor's click ───── */
type Sfx = "swish" | "tap" | "chime";
function makeSfx() {
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const out = ctx.createGain();
  out.gain.value = 0.28;
  out.connect(ctx.destination);
  return {
    ctx,
    play(kind: Sfx) {
      const t = ctx.currentTime;
      if (kind === "swish") {
        const len = 0.6;
        const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = ctx.createBufferSource();
        src.buffer = b;
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.Q.value = 0.9;
        f.frequency.setValueAtTime(400, t);
        f.frequency.exponentialRampToValueAtTime(2400, t + len * 0.7);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.4, t + len * 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        src.connect(f).connect(g).connect(out);
        src.start(t);
        src.stop(t + len);
        return;
      }
      const notes = kind === "tap" ? [1046] : [1318, 1760, 2637];
      notes.forEach((hz, i) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = hz;
        const g = ctx.createGain();
        const s = t + i * 0.07;
        const len = kind === "tap" ? 0.12 : 0.9;
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(kind === "tap" ? 0.14 : 0.07, s + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, s + len);
        o.connect(g).connect(out);
        o.start(s);
        o.stop(s + len);
      });
    },
  };
}

function frenchVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
  const rank = (v: SpeechSynthesisVoice) =>
    (/natural|online|neural|google/i.test(v.name) ? 0 : 2) + (v.lang.toLowerCase() === "fr-fr" ? 0 : 1);
  return voices.sort((x, y) => rank(x) - rank(y))[0] ?? null;
}

/* ───── Small drawn icons (no photos) ───── */
const Icon = {
  booth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="6" y="3" width="12" height="12" rx="2" />
      <circle cx="12" cy="9" r="3" />
      <path d="M12 15v6M8 21h8" />
    </svg>
  ),
  turn: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <ellipse cx="12" cy="17" rx="8" ry="3" />
      <path d="M12 4v10M9 7l3-3 3 3" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M7 3h6l1 4-2 1c1 3 3 5 6 6l1-2 4 1v6c-9 0-17-8-17-16z" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  ),
};

function Tap({ id, x, y }: { id: string; x: string; y: string }) {
  return (
    <span
      className={`tap ${id} pointer-events-none absolute z-30 h-[3.2em] w-[3.2em] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bordeaux/70 bg-bordeaux/15 opacity-0`}
      style={{ left: x, top: y }}
    />
  );
}

/* Words that rise from behind a mask. */
function Words({ text, cls }: { text: string; cls: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-top">
          <span className={`${cls} inline-block`}>{w}&nbsp;</span>
        </span>
      ))}
    </>
  );
}

export function SiteExplainer() {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const bars = useRef<HTMLSpanElement[]>([]);
  const sound = useRef<{ sfx: ReturnType<typeof makeSfx> | null; on: boolean; audio: HTMLAudioElement | null }>({
    sfx: null,
    on: false,
    audio: null,
  });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [soundOn, setSoundOn] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(el);
      const S = STARTS;
      const D = STEPS.map(dur);
      const end = (i: number) => S[i] + D[i];
      const tl = gsap.timeline({ repeat: -1, paused: reduced, defaults: { ease: "power3.out" } });
      tlRef.current = tl;
      const cue = (k: Sfx, at: number) => tl.call(() => sound.current.on && sound.current.sfx?.play(k), [], at);
      const tap = (id: string, at: number) => {
        tl.fromTo(q(`.${id}`), { scale: 0.3, autoAlpha: 0.9 }, { scale: 1.7, autoAlpha: 0, duration: 0.7, ease: "power2.out" }, at);
        cue("tap", at);
      };

      /* Opening state (identical to the closing one, so the loop is seamless) */
      tl.fromTo(el, { backgroundColor: BORDEAUX }, { backgroundColor: BORDEAUX, duration: 0.01 }, 0);
      tl.fromTo(q(".copy"), { color: CREAM }, { color: CREAM, duration: 0.01 }, 0);
      tl.fromTo(q(".phone"), { rotateY: -24, rotateX: 8, rotateZ: 0, y: 0 }, { rotateY: -24, rotateX: 8, duration: 0.01 }, 0);
      tl.fromTo(q(".scr"), { autoAlpha: 0, xPercent: 0, yPercent: 0 }, { autoAlpha: 0, duration: 0.01 }, 0);
      tl.fromTo(q(".scr-1"), { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, 0);
      tl.fromTo(q(".w"), { yPercent: 115 }, { yPercent: 115, duration: 0.01 }, 0);

      // Text of each step: words rise in, then leave upward before the next step.
      STEPS.forEach((_, i) => {
        tl.to(q(`.copy-${i} .w`), { yPercent: 0, duration: 0.9, stagger: 0.035, ease: "expo.out" }, S[i] + 0.25);
        tl.to(q(`.copy-${i} .w`), { yPercent: -115, duration: 0.55, stagger: 0.015, ease: "power3.in" }, end(i) - 0.75);
      });

      // The phone breathes gently all the time.
      STEPS.forEach((_, i) => {
        tl.to(q(".phone"), { y: -10, duration: D[i] / 2 - 0.5, ease: "sine.inOut", yoyo: true, repeat: 1 }, S[i] + 0.4);
      });

      /* 1 — Choose */
      tl.fromTo(q(".s1-row"), { x: 30, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.8, stagger: 0.12 }, S[0] + 0.5);
      tl.to(q(".phone"), { rotateY: -14, duration: 3, ease: "sine.inOut" }, S[0] + 0.5);
      tap("t1", S[0] + 3.4);
      tl.to(q(".s1-row-0"), { backgroundColor: "rgba(78,13,21,0.10)", scale: 1.03, duration: 0.35, ease: "back.out(3)" }, S[0] + 3.45);
      // Push to the next screen while the phone turns toward the other side.
      tl.to(q(".scr-1"), { xPercent: -35, autoAlpha: 0, duration: 0.8, ease: "expo.inOut" }, end(0) - 0.6);
      tl.fromTo(q(".scr-2"), { xPercent: 100, autoAlpha: 1 }, { xPercent: 0, duration: 0.8, ease: "expo.inOut" }, end(0) - 0.6);
      tl.to(q(".phone"), { rotateY: 18, rotateX: 6, duration: 1.4, ease: "expo.inOut" }, end(0) - 0.8);
      cue("swish", end(0) - 0.6);

      /* 2 — Date */
      tl.fromTo(q(".s2-cell"), { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.45, stagger: 0.018, ease: "back.out(2)" }, S[1] + 0.4);
      tap("t2", S[1] + 2.6);
      tl.fromTo(q(".s2-pick"), { scale: 0 }, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.55)" }, S[1] + 2.65);
      tl.fromTo(q(".s2-ok"), { y: 16, autoAlpha: 0, scale: 0.9 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.6, ease: "back.out(2)" }, S[1] + 3.3);
      cue("chime", S[1] + 3.3);
      // Full turn of the phone: the screen swaps while it is edge-on, the room turns beige.
      tl.to(q(".phone"), { rotateY: 18 + 180, duration: 0.7, ease: "power2.in" }, end(1) - 0.7);
      tl.set(q(".scr-2"), { autoAlpha: 0 }, end(1) - 0.35);
      tl.set(q(".scr-3"), { autoAlpha: 1, xPercent: 0 }, end(1) - 0.35);
      tl.to(q(".phone"), { rotateY: 360 - 20, rotateX: 8, duration: 0.9, ease: "power2.out" }, end(1));
      tl.set(q(".phone"), { rotateY: -20 }, end(1) + 0.9);
      tl.to(el, { backgroundColor: BEIGE, duration: 1.4, ease: "power2.inOut" }, end(1) - 0.6);
      tl.to(q(".copy"), { color: BORDEAUX, duration: 1.4, ease: "power2.inOut" }, end(1) - 0.6);
      cue("swish", end(1) - 0.6);

      /* 3 — Book */
      tl.fromTo(q(".s3-opt"), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.12 }, S[2] + 0.5);
      tap("t3a", S[2] + 2.1);
      tl.fromTo(q(".s3-opt-0"), { borderColor: "rgba(78,13,21,0.15)", backgroundColor: "rgba(78,13,21,0)" }, { borderColor: BORDEAUX, backgroundColor: "rgba(78,13,21,0.08)", duration: 0.3 }, S[2] + 2.15);
      const n = { v: 0 };
      tl.fromTo(n, { v: 0 }, { v: 140, duration: 1, ease: "power2.out", onUpdate: () => q(".s3-amount").forEach((e) => (e.textContent = `${Math.round(n.v)},00 €`)) }, S[2] + 2.2);
      tl.fromTo(q(".s3-btn"), { y: 16, autoAlpha: 0, width: "100%", height: "2.8em" }, { y: 0, autoAlpha: 1, duration: 0.6 }, S[2] + 2.8);
      tl.fromTo(q(".s3-btn-label"), { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, S[2] + 2.8);
      tl.fromTo(q(".s3-btn-check"), { scale: 0, autoAlpha: 0 }, { scale: 0, autoAlpha: 0, duration: 0.01 }, S[2] + 2.8);
      tap("t3b", S[2] + 4.2);
      // The button shrinks into a round check.
      tl.to(q(".s3-btn"), { width: "3.4em", height: "3.4em", duration: 0.6, ease: "expo.inOut" }, S[2] + 4.3);
      tl.to(q(".s3-btn-label"), { autoAlpha: 0, duration: 0.2 }, S[2] + 4.3);
      tl.to(q(".s3-btn-check"), { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(3)" }, S[2] + 4.8);
      cue("chime", S[2] + 4.85);
      // Push upward to the notifications.
      tl.to(q(".scr-3"), { yPercent: -30, autoAlpha: 0, duration: 0.8, ease: "expo.inOut" }, end(2) - 0.6);
      tl.fromTo(q(".scr-4"), { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, duration: 0.8, ease: "expo.inOut" }, end(2) - 0.6);
      tl.to(q(".phone"), { rotateY: 16, rotateX: 10, rotateZ: -2, duration: 1.4, ease: "expo.inOut" }, end(2) - 0.8);
      cue("swish", end(2) - 0.6);

      /* 4 — Confirmation then balance */
      tl.fromTo(q(".s4-list"), { autoAlpha: 1, scale: 1 }, { autoAlpha: 1, duration: 0.01 }, S[3]);
      tl.fromTo(q(".s4-paid"), { autoAlpha: 0 }, { autoAlpha: 0, duration: 0.01 }, S[3]);
      tl.fromTo(q(".s4-n1"), { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "back.out(1.6)" }, S[3] + 0.5);
      cue("chime", S[3] + 0.6);
      tl.fromTo(q(".s4-n2"), { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "back.out(1.6)" }, S[3] + 2.4);
      tap("t4", S[3] + 3.8);
      tl.to(q(".s4-list"), { autoAlpha: 0, scale: 0.94, duration: 0.5, ease: "power2.in" }, S[3] + 4.1);
      tl.fromTo(q(".s4-paid"), { scale: 0.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8, ease: "back.out(2)" }, S[3] + 4.5);
      cue("chime", S[3] + 4.6);
      // Full turn again into the coffret.
      tl.to(q(".phone"), { rotateY: 16 + 180, rotateZ: 0, duration: 0.7, ease: "power2.in" }, end(3) - 0.7);
      tl.set(q(".scr-4"), { autoAlpha: 0 }, end(3) - 0.35);
      tl.set(q(".scr-5"), { autoAlpha: 1, xPercent: 0, yPercent: 0 }, end(3) - 0.35);
      tl.to(q(".phone"), { rotateY: 360 - 22, rotateX: 8, duration: 0.9, ease: "power2.out" }, end(3));
      tl.set(q(".phone"), { rotateY: -22 }, end(3) + 0.9);
      cue("swish", end(3) - 0.6);

      /* 5 — Coffret */
      tl.fromTo(q(".s5-login"), { autoAlpha: 1, y: 0 }, { autoAlpha: 1, duration: 0.01 }, S[4]);
      q(".s5-dot").forEach((d, k) =>
        tl.fromTo(d, { backgroundColor: "rgba(78,13,21,0.15)", scale: 1 }, { backgroundColor: BORDEAUX, scale: 1.25, duration: 0.25, ease: "power2.out" }, S[4] + 0.5 + k * 0.25),
      );
      tl.to(q(".s5-login"), { autoAlpha: 0, y: -20, duration: 0.5, ease: "power2.in" }, S[4] + 2);
      tl.fromTo(q(".s5-tile"), { scale: 0, autoAlpha: 0, rotate: -12 }, { scale: 1, autoAlpha: 1, rotate: 0, duration: 0.6, stagger: { each: 0.07, from: "center" }, ease: "back.out(2)" }, S[4] + 2.3);
      cue("chime", S[4] + 2.4);
      tl.fromTo(q(".s5-audio"), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6 }, S[4] + 3.4);
      tl.fromTo(q(".s5-wave"), { scaleY: 0.25 }, { scaleY: 1, duration: 0.3, stagger: { each: 0.04, repeat: 7, yoyo: true }, ease: "sine.inOut" }, S[4] + 3.8);
      // Back to the opening: bordeaux room, the phone turns back with the first screen.
      tl.to(el, { backgroundColor: BORDEAUX, duration: 1.4, ease: "power2.inOut" }, TOTAL - 1.5);
      tl.to(q(".copy"), { color: CREAM, duration: 1.4, ease: "power2.inOut" }, TOTAL - 1.5);
      tl.to(q(".phone"), { rotateY: -22 - 180, duration: 0.75, ease: "power2.in" }, TOTAL - 1.5);
      tl.set(q(".scr-5"), { autoAlpha: 0 }, TOTAL - 1.1);
      tl.set(q(".scr-1"), { autoAlpha: 1, xPercent: 0 }, TOTAL - 1.1);
      tl.set(q(".s1-row"), { backgroundColor: "rgba(78,13,21,0)", scale: 1, autoAlpha: 0 }, TOTAL - 1.1);
      tl.to(q(".phone"), { rotateY: -360 - 24, rotateX: 8, duration: 0.74, ease: "power2.out" }, TOTAL - 0.75);
      cue("swish", TOTAL - 1.5);

      // Chapters, progress and voice.
      let last = -1;
      tl.eventCallback("onUpdate", () => {
        const t = tl.time();
        let i = 0;
        while (i < STEPS.length - 1 && t >= S[i + 1]) i++;
        const p = Math.min(1, (t - S[i]) / D[i]);
        bars.current.forEach((b, k) => b && (b.style.width = `${k < i ? 100 : k === i ? p * 100 : 0}%`));
        if (i !== last) {
          last = i;
          setIndex(i);
          speak(i);
        }
      });

      if (reduced) tl.seek(S[0] + 3.9);
    }, el);

    return () => {
      ctx.revert();
      tlRef.current = null;
      stopVoice();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function stopVoice() {
    sound.current.audio?.pause();
    sound.current.audio = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function speak(i: number) {
    stopVoice();
    if (!sound.current.on) return;
    const audio = new Audio(voiceFile(i));
    sound.current.audio = audio;
    let done = false;
    const tts = () => {
      if (done || sound.current.audio !== audio || !("speechSynthesis" in window)) return;
      done = true;
      const u = new SpeechSynthesisUtterance(STEPS[i].voice);
      u.lang = "fr-FR";
      const v = frenchVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
    };
    audio.onerror = tts;
    audio.play().catch(() => {
      if (!audio.error) tts();
    });
  }

  function seek(i: number) {
    const tl = tlRef.current;
    if (!tl) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      tl.seek(STARTS[i] + dur(STEPS[i]) - 1.2);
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
    } else seek(index);
  }

  function toggleSound() {
    const s = sound.current;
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
    seek(index);
  }

  const screen = "scr absolute inset-0 flex flex-col bg-cream-light px-[1.1em] pb-[1em] pt-[2.6em] text-bordeaux";

  return (
    <div className="mx-auto max-w-5xl">
      <div
        ref={root}
        className="stage relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-40px_rgba(78,13,21,0.6)] [container-type:size] sm:aspect-video"
        style={{ backgroundColor: BORDEAUX }}
      >
        {/* Text: one block per step, stacked */}
        <div
          className="copy absolute inset-x-[7%] top-[7%] text-center sm:inset-x-auto sm:left-[7%] sm:top-1/2 sm:w-[44%] sm:-translate-y-1/2 sm:text-left"
          style={{ color: CREAM }}
        >
          {STEPS.map((s, i) => (
            <div key={s.key} className={`copy-${i} ${i === 0 ? "relative" : "absolute inset-0"}`}>
              <p className="text-[0.62rem] uppercase tracking-[0.3em] opacity-70 sm:text-xs">
                <Words cls="w" text={`Étape ${i + 1} / ${STEPS.length}`} />
              </p>
              <h3 className="mt-[0.6em] text-[clamp(1.3rem,5.4cqw,2.6rem)] font-normal leading-[1.1]">
                <Words cls="w" text={s.title} />
              </h3>
              <p className="mt-[0.8em] text-[clamp(0.8rem,2.1cqw,1.05rem)] leading-relaxed opacity-80">
                <Words cls="w" text={s.line} />
              </p>
            </div>
          ))}
        </div>

        {/* 3D phone */}
        <div className="absolute bottom-[5%] left-1/2 h-[55%] -translate-x-1/2 [perspective:1100px] sm:bottom-auto sm:left-[72%] sm:top-1/2 sm:h-[84%] sm:-translate-y-1/2">
          <div className="phone relative aspect-[9/19] h-full rounded-[2.4em] bg-[#1b0a0d] p-[0.45em] text-[2.15cqh] shadow-[0_40px_60px_-25px_rgba(0,0,0,0.55)] [transform-style:preserve-3d]">
            <div className="relative h-full overflow-hidden rounded-[2em]">
              <span className="absolute left-1/2 top-[0.6em] z-40 h-[1.1em] w-[4.4em] -translate-x-1/2 rounded-full bg-[#1b0a0d]" />

              {/* Screen 1 — prestations */}
              <div className={`${screen} scr-1`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo-tight.png" alt="" className="h-[1.9em] w-auto self-start" />
                <p className="mt-[1em] text-[1.15em]">Nos prestations</p>
                <div className="mt-[0.8em] flex flex-col gap-[0.6em]">
                  {(
                    [
                      ["Photobooth", "Dès 350 €", Icon.booth],
                      ["Photobooth 360°", "Dès 150 €", Icon.turn],
                      ["Livre d'or audio", "50 €", Icon.phone],
                    ] as const
                  ).map(([name, price, icon], k) => (
                    <div key={k} className={`s1-row s1-row-${k} flex items-center gap-[0.7em] rounded-[0.9em] border border-bordeaux/10 p-[0.6em]`}>
                      <span className="grid h-[2.4em] w-[2.4em] shrink-0 place-items-center rounded-full bg-bordeaux text-cream [&>svg]:h-[1.3em] [&>svg]:w-[1.3em]">
                        {icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.82em]">{name}</span>
                        <span className="block text-[0.68em] opacity-60">{price}</span>
                      </span>
                      <span className="text-[0.8em] opacity-40">›</span>
                    </div>
                  ))}
                </div>
                <Tap id="t1" x="50%" y="40%" />
              </div>

              {/* Screen 2 — date */}
              <div className={`${screen} scr-2`}>
                <p className="text-[0.7em] opacity-60">‹ Photobooth</p>
                <p className="mt-[0.6em] text-[1.1em]">Votre date</p>
                <div className="mt-[0.8em] grid grid-cols-7 gap-[0.3em] text-center text-[0.62em]">
                  {["L", "M", "M", "J", "V", "S", "D"].map((d, k) => (
                    <span key={k} className="opacity-40">
                      {d}
                    </span>
                  ))}
                  {Array.from({ length: 28 }, (_, k) => (
                    <span key={k} className="s2-cell relative grid aspect-square place-items-center rounded-full">
                      {k === 19 && <span className="s2-pick absolute inset-0 rounded-full bg-bordeaux" />}
                      <span className={`relative ${k === 19 ? "text-cream" : ""}`}>{k + 1}</span>
                    </span>
                  ))}
                </div>
                <p className="s2-ok mt-[1em] inline-flex items-center gap-[0.4em] self-center rounded-full bg-bordeaux px-[0.9em] py-[0.45em] text-[0.72em] text-cream [&>svg]:h-[1em] [&>svg]:w-[1em]">
                  {Icon.check} Disponible
                </p>
                <Tap id="t2" x="72%" y="47%" />
              </div>

              {/* Screen 3 — booking */}
              <div className={`${screen} scr-3`}>
                <p className="text-[1.1em]">Réservation</p>
                <p className="mt-[0.2em] text-[0.68em] opacity-60">Photobooth · le 20</p>
                <div className="mt-[1em] flex flex-col gap-[0.6em]">
                  <div className="s3-opt s3-opt-0 rounded-[0.9em] border border-bordeaux/15 p-[0.7em]">
                    <p className="text-[0.7em] opacity-60">Acompte {DEPOSIT} %</p>
                    <p className="s3-amount text-[1.15em]">0,00 €</p>
                  </div>
                  <div className="s3-opt rounded-[0.9em] border border-bordeaux/15 p-[0.7em]">
                    <p className="text-[0.7em] opacity-60">Totalité</p>
                    <p className="text-[1.15em]">350,00 €</p>
                  </div>
                </div>
                <div className="mt-auto flex justify-center pb-[0.4em]">
                  <div className="s3-btn relative grid h-[2.8em] w-full place-items-center overflow-hidden rounded-full bg-bordeaux text-cream">
                    <span className="s3-btn-label text-[0.68em] uppercase tracking-[0.18em]">Réserver</span>
                    <span className="s3-btn-check absolute inset-0 grid place-items-center opacity-0 [&>svg]:h-[1.5em] [&>svg]:w-[1.5em]">{Icon.check}</span>
                  </div>
                </div>
                <Tap id="t3a" x="50%" y="32%" />
                <Tap id="t3b" x="50%" y="91%" />
              </div>

              {/* Screen 4 — confirmation & balance */}
              <div className={`${screen} scr-4 !bg-[#efe3d1]`}>
                <p className="text-center text-[2.6em] font-light opacity-80">20:30</p>
                <div className="s4-list mt-[0.8em] flex flex-col gap-[0.6em]">
                  <div className="s4-n1 rounded-[1em] bg-cream-light p-[0.7em] shadow-sm">
                    <p className="text-[0.62em] opacity-60">YALM Events · maintenant</p>
                    <p className="text-[0.8em]">Réservation confirmée ✓</p>
                    <p className="text-[0.66em] opacity-70">Photobooth · le 20 · acompte reçu</p>
                  </div>
                  <div className="s4-n2 rounded-[1em] bg-cream-light p-[0.7em] shadow-sm">
                    <p className="text-[0.62em] opacity-60">YALM Events · le solde</p>
                    <p className="text-[0.8em]">Réglez votre solde en ligne</p>
                    <p className="mt-[0.4em] inline-block rounded-full bg-bordeaux px-[0.8em] py-[0.3em] text-[0.6em] uppercase tracking-[0.15em] text-cream">
                      Payer
                    </p>
                  </div>
                </div>
                <div className="s4-paid absolute inset-0 grid place-items-center opacity-0">
                  <div className="text-center">
                    <span className="mx-auto grid h-[3.6em] w-[3.6em] place-items-center rounded-full bg-bordeaux text-cream [&>svg]:h-[1.8em] [&>svg]:w-[1.8em]">
                      {Icon.check}
                    </span>
                    <p className="mt-[0.7em] text-[0.95em]">Tout est réglé</p>
                  </div>
                </div>
                <Tap id="t4" x="22%" y="60%" />
              </div>

              {/* Screen 5 — coffret */}
              <div className={`${screen} scr-5`}>
                <p className="text-[1.1em]">Votre coffret</p>
                <div className="s5-login mt-[1.4em] text-center">
                  <p className="text-[0.7em] opacity-60">Votre code</p>
                  <div className="mt-[0.6em] flex justify-center gap-[0.6em]">
                    {Array.from({ length: 4 }, (_, k) => (
                      <span key={k} className="s5-dot h-[0.8em] w-[0.8em] rounded-full bg-bordeaux/15" />
                    ))}
                  </div>
                </div>
                <div className="absolute inset-x-[1.1em] top-[4.6em] grid grid-cols-3 gap-[0.35em]">
                  {Array.from({ length: 9 }, (_, k) => (
                    <span
                      key={k}
                      className="s5-tile aspect-square rounded-[0.5em]"
                      style={{ background: `linear-gradient(${40 + k * 30}deg, rgba(78,13,21,${0.85 - (k % 3) * 0.2}), rgba(150,90,80,${0.35 + (k % 2) * 0.2}))` }}
                    />
                  ))}
                </div>
                <div className="s5-audio absolute inset-x-[1.1em] bottom-[1.2em] flex items-center gap-[0.5em] rounded-full bg-bordeaux px-[0.8em] py-[0.55em] text-cream">
                  <span className="text-[0.7em]">▶</span>
                  <span className="flex h-[1.2em] flex-1 items-center gap-[0.15em]">
                    {Array.from({ length: 18 }, (_, k) => (
                      <span key={k} className="s5-wave block h-full flex-1 origin-center rounded-full bg-cream/80" style={{ transform: `scaleY(${0.3 + ((k * 37) % 10) / 14})` }} />
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <button
          type="button"
          id="explainer-sound"
          onClick={toggleSound}
          aria-pressed={soundOn}
          className="absolute bottom-3 left-3 z-20 flex items-center gap-2 rounded-full bg-black/25 px-3.5 py-2 text-[0.6rem] uppercase tracking-[0.16em] text-white backdrop-blur transition-colors hover:bg-black/35"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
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
          className="absolute bottom-3 right-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-black/25 text-white backdrop-blur transition-colors hover:bg-black/35"
        >
          {playing ? "❚❚" : "▶"}
        </button>
      </div>

      {/* Chapters */}
      <div className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }}>
        {STEPS.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => seek(i)}
            className="group text-left"
            aria-label={`Étape ${s.label}`}
            aria-current={i === index ? "step" : undefined}
          >
            <span className="block h-1 overflow-hidden rounded-full bg-bordeaux/15">
              <span
                ref={(n) => {
                  if (n) bars.current[i] = n;
                }}
                className="block h-full w-0 bg-bordeaux"
              />
            </span>
            <span
              className={`mt-1.5 hidden text-[0.6rem] uppercase tracking-[0.12em] sm:block ${
                i === index ? "text-bordeaux" : "text-bordeaux/45 group-hover:text-bordeaux/75"
              }`}
            >
              {s.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
