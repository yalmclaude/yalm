"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/* "Comment ça marche" motion video, built from HTML/CSS animations (no video file, so
   it weighs nothing and never uses the Blob store). Each scene replays its animations
   when it becomes active; scenes advance on a timer, with play/pause and clickable
   chapters. With reduced motion, nothing plays on its own and chapters are clicked. */

const DEPOSIT = 40;
const BALANCE_DAYS = 7;

type Scene = { key: string; chapter: string; ms: number; voice: string; render: () => React.ReactNode };

const d = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

function Browser({ url, children }: { url: string; children: React.ReactNode }) {
  return (
    <div className="v-in w-full overflow-hidden rounded-2xl bg-cream text-bordeaux shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]" style={d(0.1)}>
      <div className="flex items-center gap-1.5 border-b border-bordeaux/10 bg-cream-light px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-bordeaux/25" />
        <span className="h-2 w-2 rounded-full bg-bordeaux/25" />
        <span className="h-2 w-2 rounded-full bg-bordeaux/25" />
        <span className="ml-3 truncate rounded-full bg-cream px-3 py-0.5 text-[0.6rem] text-bordeaux/60">{url}</span>
      </div>
      <div className="relative p-4 sm:p-5">{children}</div>
    </div>
  );
}

function Cursor({ x, y, delay }: { x: string; y: string; delay: number }) {
  return (
    <span aria-hidden className="v-cursor pointer-events-none absolute z-10" style={{ left: x, top: y, ...d(delay) }}>
      <svg width="18" height="18" viewBox="0 0 24 24" className="drop-shadow">
        <path d="M4 2l16 9-7 2-3 7z" fill="#4e0d15" stroke="#fcf5ea" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function Caption({ n, title, text }: { n: number; title: string; text: string }) {
  return (
    <div className="max-w-sm">
      <p className="v-in label-caps text-cream/60" style={d(0)}>
        Étape {n}
      </p>
      <h3 className="v-in mt-3 font-serif text-[clamp(1.3rem,2.6vw,2rem)] leading-tight" style={d(0.15)}>
        {title}
      </h3>
      <p className="v-in mt-3 text-sm leading-relaxed text-cream/80 sm:text-[0.95rem]" style={d(0.35)}>
        {text}
      </p>
    </div>
  );
}

function Split({ caption, visual }: { caption: React.ReactNode; visual: React.ReactNode }) {
  return (
    <div className="grid h-full items-center gap-6 sm:grid-cols-[1fr_1.15fr] sm:gap-10">
      <div>{caption}</div>
      <div className="relative">{visual}</div>
    </div>
  );
}

const SCENES: Scene[] = [
  {
    key: "intro",
    chapter: "Intro",
    ms: 7000,
    voice: `Votre événement mérite d'être inoubliable. Chez YALM Events, on s'occupe de tout pour que vous n'ayez qu'une chose à faire : profiter ! Découvrez comment ça marche, en quelques clics.`,
    render: () => (
      <div className="flex h-full flex-col items-center justify-center text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-cream.png" alt="YALM Events" className="v-pop h-auto w-32 sm:w-44" style={d(0.1)} />
        <p className="v-in mt-6 font-serif text-[clamp(1.3rem,3vw,2.2rem)] uppercase tracking-[0.06em]" style={d(0.6)}>
          Comment fonctionne le site
        </p>
        <p className="v-in mt-3 text-sm text-cream/75" style={d(1)}>
          De votre choix jusqu&apos;à vos souvenirs, en quelques minutes.
        </p>
      </div>
    ),
  },
  {
    key: "choose",
    chapter: "Choisir",
    ms: 11000,
    voice: `Tout commence par vos envies ! Photobooth, photobooth 360, livre d'or audio, décoration sur mesure… Piochez ce qui vous fait rêver, choisissez une formule déjà prête, ou composez la vôtre !`,
    render: () => (
      <Split
        caption={
          <Caption
            n={1}
            title="Choisissez vos prestations"
            text="Parcourez le catalogue : photobooth, 360°, livre d'or audio, décoration… ou une formule qui en réunit plusieurs. Vous pouvez aussi composer votre formule personnalisée."
          />
        }
        visual={
          <Browser url="yalm-events.com/prestations">
            <div className="flex gap-3 text-[0.55rem] uppercase tracking-[0.15em] text-bordeaux/60">
              <span className="text-bordeaux">Prestations</span>
              <span>Formules</span>
              <span>Contact</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {["Photobooth", "360°", "Livre d'or"].map((t, i) => (
                <div key={t} className={`v-pop rounded-xl p-1.5 ${i === 0 ? "v-pick" : ""}`} style={d(0.5 + i * 0.25)}>
                  <div className="aspect-square rounded-lg bg-gradient-to-br from-bordeaux/70 to-bordeaux/30" />
                  <p className="mt-1.5 text-[0.6rem]">{t}</p>
                </div>
              ))}
            </div>
            <Cursor x="18%" y="62%" delay={1.6} />
          </Browser>
        }
      />
    ),
  },
  {
    key: "date",
    chapter: "Date",
    ms: 9500,
    voice: `Une date en tête ? Indiquez-la, et le site vous dit instantanément si c'est disponible. Simple, rapide, sans attendre !`,
    render: () => (
      <Split
        caption={
          <Caption
            n={2}
            title="Indiquez la date de votre événement"
            text="Le site vérifie tout de suite si la prestation est disponible ce jour-là. Chaque prestation a son propre calendrier."
          />
        }
        visual={
          <Browser url="yalm-events.com/produits/photobooth">
            <p className="text-[0.65rem] text-bordeaux/60">Date de l&apos;événement</p>
            <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[0.55rem]">
              {Array.from({ length: 28 }, (_, i) => (
                <span
                  key={i}
                  className={`v-in rounded-md py-1 ${i === 19 ? "v-day bg-bordeaux/10" : "bg-bordeaux/5"}`}
                  style={d(0.3 + i * 0.02)}
                >
                  {i + 1}
                </span>
              ))}
            </div>
            <p className="v-pop mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-700/10 px-3 py-1 text-[0.65rem] text-emerald-800" style={d(2.4)}>
              ✓ Disponible le 20
            </p>
            <Cursor x="80%" y="62%" delay={1.3} />
          </Browser>
        }
      />
    ),
  },
  {
    key: "pay",
    chapter: "Réserver",
    ms: 11000,
    voice: `Coup de cœur ? Réservez tout de suite ! Un acompte de ${DEPOSIT} %, ou la totalité si vous préférez, et votre date est à vous. Le paiement est rapide et entièrement sécurisé.`,
    render: () => (
      <Split
        caption={
          <Caption
            n={3}
            title="Réservez et bloquez la date"
            text={`Renseignez vos coordonnées puis réglez un acompte de ${DEPOSIT} % (ou la totalité). Le paiement par carte est sécurisé : vos données bancaires ne passent jamais par le site.`}
          />
        }
        visual={
          <Browser url="paiement sécurisé">
            <div className="grid grid-cols-2 gap-2">
              <div className="v-in v-pick rounded-xl border border-bordeaux/20 p-2.5" style={d(0.4)}>
                <p className="text-[0.65rem]">Acompte {DEPOSIT} %</p>
                <p className="mt-1 font-serif text-base">140,00 €</p>
              </div>
              <div className="v-in rounded-xl border border-bordeaux/10 p-2.5 opacity-60" style={d(0.55)}>
                <p className="text-[0.65rem]">Totalité</p>
                <p className="mt-1 font-serif text-base">350,00 €</p>
              </div>
            </div>
            <div className="v-in mt-3 rounded-xl bg-bordeaux/5 p-2.5 text-[0.6rem] text-bordeaux/70" style={d(0.8)}>
              <span className="tracking-[0.2em]">•••• •••• •••• 4242</span>
            </div>
            <div className="v-in v-press mt-3 rounded-full bg-bordeaux py-2 text-center text-[0.6rem] uppercase tracking-[0.18em] text-cream" style={d(1)}>
              Réserver et payer
            </div>
            <p className="v-in mt-2 text-center text-[0.55rem] text-bordeaux/50" style={d(1.2)}>
              🔒 Paiement sécurisé
            </p>
            <Cursor x="50%" y="78%" delay={2} />
          </Browser>
        }
      />
    ),
  },
  {
    key: "email",
    chapter: "Confirmation",
    ms: 10000,
    voice: `Et voilà, c'est réservé ! Vous recevez aussitôt votre confirmation par email, et notre équipe vous contacte pour préparer chaque détail avec vous.`,
    render: () => (
      <Split
        caption={
          <Caption
            n={4}
            title="Votre date est bloquée"
            text="Vous recevez aussitôt un email de confirmation avec le récapitulatif de votre réservation. Nous vous recontactons pour préparer votre événement."
          />
        }
        visual={
          <div className="v-pop mx-auto max-w-sm rounded-2xl bg-cream p-4 text-bordeaux shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]" style={d(0.3)}>
            <div className="flex items-center gap-3 border-b border-bordeaux/10 pb-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-bordeaux text-xs text-cream">Y</span>
              <div className="min-w-0">
                <p className="text-[0.7rem] font-medium">YALM Events</p>
                <p className="truncate text-[0.6rem] text-bordeaux/60">Réservation confirmée ✓</p>
              </div>
            </div>
            {["Prestation : Photobooth", "Date : samedi 20", "Acompte réglé : 140,00 €", "Reste à régler : 210,00 €"].map((l, i) => (
              <p key={l} className="v-in mt-2 text-[0.65rem]" style={d(0.9 + i * 0.25)}>
                {l}
              </p>
            ))}
          </div>
        }
      />
    ),
  },
  {
    key: "balance",
    chapter: "Solde",
    ms: 11000,
    voice: `Pour le solde, rien de plus simple : un lien vous arrive par email, à régler en ligne jusqu'à ${BALANCE_DAYS} jours avant le grand jour. Même principe pour nos prestations sur devis.`,
    render: () => (
      <Split
        caption={
          <Caption
            n={5}
            title="Le solde, en un clic"
            text={`Avant l'événement, vous recevez par email un lien pour régler le solde en ligne, au plus tard ${BALANCE_DAYS} jours avant la date. Pour une prestation sur devis, le devis arrive de la même façon et se règle en ligne.`}
          />
        }
        visual={
          <div className="relative mx-auto max-w-sm">
            <div className="v-in rounded-2xl bg-cream p-4 text-bordeaux shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]" style={d(0.3)}>
              <p className="text-[0.7rem] font-medium">Le solde de votre réservation</p>
              <p className="mt-1 text-[0.6rem] text-bordeaux/60">À régler au plus tard {BALANCE_DAYS} jours avant</p>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-[0.65rem]">Solde</span>
                <span className="font-serif text-lg">210,00 €</span>
              </div>
              <div className="v-press mt-3 rounded-full bg-bordeaux py-2 text-center text-[0.6rem] uppercase tracking-[0.18em] text-cream">
                Payer le solde
              </div>
              <Cursor x="55%" y="78%" delay={1.4} />
            </div>
            <p className="v-pop mt-4 text-center text-sm text-cream" style={d(2.6)}>
              ✓ Tout est réglé
            </p>
          </div>
        }
      />
    ),
  },
  {
    key: "dday",
    chapter: "Jour J",
    ms: 9000,
    voice: `Le grand jour est arrivé ! On installe tout sur place, et la magie opère : vos invités prennent la pose, rient, dansent… et vous laissent des messages pleins d'émotion.`,
    render: () => (
      <Split
        caption={
          <Caption
            n={6}
            title="Le jour J, profitez"
            text="Nous installons vos prestations sur le lieu de votre événement. Vos invités prennent la pose, s'amusent et laissent leurs messages."
          />
        }
        visual={
          <div className="relative mx-auto flex aspect-[4/3] max-w-sm items-end justify-center gap-3">
            {[60, 85, 70].map((h, i) => (
              <div
                key={i}
                className="v-pop w-1/4 rounded-t-full bg-gradient-to-t from-cream/10 to-cream/40"
                style={{ height: `${h}%`, ...d(0.3 + i * 0.25) }}
              />
            ))}
            {["✦", "✧", "✦", "✧", "✦"].map((s, i) => (
              <span
                key={i}
                className="v-spark absolute text-amber-200"
                style={{ left: `${12 + i * 18}%`, top: `${10 + (i % 2) * 18}%`, ...d(1 + i * 0.2) }}
              >
                {s}
              </span>
            ))}
          </div>
        }
      />
    ),
  },
  {
    key: "coffret",
    chapter: "Coffret",
    ms: 11500,
    voice: `Et la fête continue ! Retrouvez toutes vos photos, vos vidéos et les messages de vos invités dans votre coffret souvenir en ligne, rien que pour vous, à revivre encore et encore.`,
    render: () => (
      <Split
        caption={
          <Caption
            n={7}
            title="Vos souvenirs dans un coffret en ligne"
            text="Après la fête, retrouvez vos photos, vos vidéos et les messages audio de vos invités dans votre coffret privé, accessible avec votre identifiant et votre code."
          />
        }
        visual={
          <Browser url="yalm-events.com/coffret">
            <div className="v-in flex gap-2" style={d(0.3)}>
              <span className="flex-1 rounded-lg bg-bordeaux/5 px-2 py-1.5 text-[0.6rem] text-bordeaux/60">Identifiant</span>
              <span className="flex-1 rounded-lg bg-bordeaux/5 px-2 py-1.5 text-[0.6rem] tracking-[0.3em] text-bordeaux/60">••••</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {Array.from({ length: 8 }, (_, i) => (
                <div
                  key={i}
                  className="v-pop aspect-square rounded-md bg-gradient-to-br from-bordeaux/60 to-bordeaux/20"
                  style={d(1 + i * 0.12)}
                />
              ))}
            </div>
            <div className="v-in mt-3 flex items-center gap-2 rounded-full bg-bordeaux/5 px-3 py-1.5 text-[0.6rem]" style={d(2.2)}>
              <span>▶</span>
              <span className="h-1 flex-1 overflow-hidden rounded-full bg-bordeaux/15">
                <span className="v-bar block h-full bg-bordeaux" style={d(2.4)} />
              </span>
              <span>Message de Sarah</span>
            </div>
          </Browser>
        }
      />
    ),
  },
  {
    key: "end",
    chapter: "À vous",
    ms: 8000,
    voice: `Alors, prêts à créer des souvenirs inoubliables ? Découvrez nos prestations, ou parlons ensemble de votre événement. On a hâte de vous rencontrer !`,
    render: () => (
      <div className="flex h-full flex-col items-center justify-center text-center">
        <p className="v-in font-serif text-[clamp(1.4rem,3.2vw,2.4rem)] uppercase tracking-[0.06em]" style={d(0.1)}>
          À vous de jouer
        </p>
        <p className="v-in mt-3 text-sm text-cream/75" style={d(0.4)}>
          Choisissez vos prestations ou parlons de votre événement.
        </p>
        <div className="v-in mt-7 flex flex-wrap justify-center gap-3" style={d(0.7)}>
          <a href="/prestations" className="btn btn-cream">
            Voir les prestations
          </a>
          <a href="/contact" className="btn border border-cream/60 text-cream hover:bg-cream hover:text-bordeaux">
            Nous contacter
          </a>
        </div>
      </div>
    ),
  },
];

// Best French voice the browser offers (natural / online voices first).
function frenchVoice() {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("fr"));
  const rank = (v: SpeechSynthesisVoice) =>
    (/natural|online|neural|google/i.test(v.name) ? 0 : 2) + (v.lang.toLowerCase() === "fr-fr" ? 0 : 1);
  return voices.sort((x, y) => rank(x) - rank(y))[0] ?? null;
}

// Recorded narration for scene i, served from public/voix/.
const voiceFile = (i: number) => `/voix/${String(i + 1).padStart(2, "0")}-${SCENES[i].key}.mp3`;

// How long a scene lasts: its own duration, or longer when its narration needs it.
const sceneMs = (s: Scene) => Math.max(s.ms, s.voice.length * 62 + 1500);

export function SiteExplainer() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const [run, setRun] = useState(0); // bump to replay the current scene from its start
  const started = useRef(0);
  const remaining = useRef(sceneMs(SCENES[0]));

  const go = useCallback((i: number) => {
    const next = (i + SCENES.length) % SCENES.length;
    remaining.current = sceneMs(SCENES[next]);
    setIndex(next);
    setRun((r) => r + 1);
  }, []);

  // Without the voice: scenes advance on a timer (paused and resumed where they were).
  useEffect(() => {
    // With reduced motion, scenes only change when a chapter is clicked.
    if (voiceOn || !playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    started.current = performance.now();
    const t = window.setTimeout(() => go(index + 1), remaining.current);
    return () => {
      window.clearTimeout(t);
      remaining.current = Math.max(0, remaining.current - (performance.now() - started.current));
    };
  }, [index, playing, voiceOn, go]);

  // With the voice: each scene is narrated, and the next one starts once it is said.
  // A recorded file /voix/<n>-<key>.mp3 is used when present (e.g. ElevenLabs voice);
  // otherwise the browser's own French voice reads the text.
  useEffect(() => {
    if (!voiceOn || !playing) return;
    let next = 0;
    let cancelled = false;
    const done = () => {
      if (!cancelled) next = window.setTimeout(() => go(index + 1), 1200);
    };
    const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
    let u: SpeechSynthesisUtterance | null = null;
    const speak = () => {
      if (u) return; // only once, whichever of error/rejection comes first
      if (cancelled || !synth) return done();
      u = new SpeechSynthesisUtterance(SCENES[index].voice);
      u.lang = "fr-FR";
      u.rate = 0.95;
      const v = frenchVoice();
      if (v) u.voice = v;
      u.onend = done;
      synth.cancel();
      synth.speak(u);
    };
    const audio = new Audio(voiceFile(index));
    audio.onended = done;
    audio.onerror = speak;
    audio.play().catch(() => {
      if (!audio.error) speak();
    });
    // Safety net if the end is never reported.
    const fallback = window.setTimeout(() => go(index + 1), sceneMs(SCENES[index]) + 20000);
    return () => {
      cancelled = true;
      window.clearTimeout(next);
      window.clearTimeout(fallback);
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      if (u) u.onend = null;
      synth?.cancel();
    };
  }, [index, run, playing, voiceOn, go]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function toggleVoice() {
    if (!("speechSynthesis" in window)) {
      setVoiceError("La voix n'est pas disponible sur ce navigateur.");
      return;
    }
    setVoiceError("");
    if (voiceOn) {
      window.speechSynthesis.cancel();
      setVoiceOn(false);
      remaining.current = sceneMs(SCENES[index]);
      setRun((r) => r + 1);
      return;
    }
    setVoiceOn(true);
    setPlaying(true);
    setRun((r) => r + 1); // replay this scene with its narration
  }

  function togglePlay() {
    if (!playing && voiceOn) setRun((r) => r + 1); // the narration restarts with the scene
    setPlaying((p) => !p);
  }

  const scene = SCENES[index];

  return (
    <div className="mx-auto max-w-5xl">
      <div
        className={`relative overflow-hidden rounded-[2rem] bg-bordeaux-rich text-cream shadow-[0_40px_80px_-40px_rgba(78,13,21,0.7)] ${
          playing ? "" : "v-paused"
        }`}
      >
        <div className="aspect-[4/5] p-6 sm:aspect-video sm:p-12">
          <div key={`${scene.key}-${run}`} className="h-full">
            {scene.render()}
          </div>
        </div>

        <button
          type="button"
          id="explainer-play"
          onClick={togglePlay}
          aria-label={playing ? "Mettre en pause" : "Lire"}
          className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-cream/15 text-cream backdrop-blur transition-colors hover:bg-cream/25"
        >
          {playing ? "❚❚" : "▶"}
        </button>

        <button
          type="button"
          id="explainer-voice"
          onClick={toggleVoice}
          aria-pressed={voiceOn}
          className={`absolute bottom-4 left-4 flex items-center gap-2 rounded-full px-4 py-2.5 text-[0.65rem] uppercase tracking-[0.16em] backdrop-blur transition-colors ${
            voiceOn ? "bg-cream/15 text-cream hover:bg-cream/25" : "bg-cream text-bordeaux hover:bg-cream-light"
          }`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <path d="M11 5 6 9H3v6h3l5 4z" />
            {voiceOn ? <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" /> : <path d="m16 9 6 6M22 9l-6 6" />}
          </svg>
          {voiceOn ? "Voix activée" : "Activer la voix"}
        </button>
      </div>
      {voiceError && <p className="mt-2 text-center text-sm text-bordeaux/70">{voiceError}</p>}

      {/* Chapters: one bar per scene, the current one fills over its duration */}
      <div className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${SCENES.length}, minmax(0, 1fr))` }}>
        {SCENES.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => go(i)}
            className="group text-left"
            aria-label={`Chapitre ${s.chapter}`}
            aria-current={i === index ? "step" : undefined}
          >
            <span className="block h-1 overflow-hidden rounded-full bg-bordeaux/15">
              <span
                key={i === index ? `${s.key}-on-${run}` : s.key}
                className={`block h-full bg-bordeaux ${i < index ? "w-full" : i === index ? (playing ? "v-progress" : "w-1/2") : "w-0"} ${
                  playing ? "" : "v-paused"
                }`}
                style={i === index ? ({ "--dur": `${sceneMs(s)}ms` } as React.CSSProperties) : undefined}
              />
            </span>
            <span
              className={`mt-1.5 hidden text-[0.6rem] uppercase tracking-[0.12em] sm:block ${
                i === index ? "text-bordeaux" : "text-bordeaux/45 group-hover:text-bordeaux/75"
              }`}
            >
              {s.chapter}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
