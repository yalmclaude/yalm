"use client";

import { useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";

type HomeVideo = { url: string; title: string };
const MAX = 6;

// Admin block "Vidéos de l'accueil": upload videos (stored on Vercel Blob, like the
// coffrets' videos), name them, reorder or remove them. Saved on every change.
export function HomeVideosAdmin() {
  const [videos, setVideos] = useState<HomeVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/home-videos")
      .then((r) => r.json())
      .then((d) => setVideos(d.videos ?? []))
      .finally(() => setLoading(false));
  }, []);

  async function save(next: HomeVideo[]) {
    setVideos(next);
    const res = await fetch("/api/admin/home-videos", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videos: next }),
    });
    const data = await res.json().catch(() => ({}));
    setMessage(
      !res.ok
        ? "Erreur : la modification n'a pas été enregistrée"
        : data.deleted
          ? `Enregistré · ${data.deleted} fichier${data.deleted > 1 ? "s" : ""} supprimé${data.deleted > 1 ? "s" : ""} du stockage`
          : "Enregistré",
    );
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setMessage("Ce fichier n'est pas une vidéo (MP4 conseillé).");
      return;
    }
    setMessage("");
    setProgress(0);
    try {
      const blob = await upload(`accueil/${file.name}`, file, {
        access: "public",
        handleUploadUrl: "/api/admin/coffret-upload",
        multipart: file.size > 8 * 1024 * 1024,
        onUploadProgress: (e) => setProgress(Math.round(e.percentage)),
      });
      await save([...videos, { url: blob.url, title: "" }]);
    } catch (e) {
      setMessage(`Échec de l'envoi : ${(e as Error).message}`);
    } finally {
      setProgress(null);
    }
  }

  function move(i: number, d: -1 | 1) {
    const next = [...videos];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    save(next);
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-anthracite">Vidéos de l&apos;accueil</h2>
      <p className="mt-1 text-sm text-anthracite/70">
        Elles s&apos;affichent sur la page d&apos;accueil en plein écran, les unes sous les autres, en boucle et sans son. MP4 conseillé, moins d&apos;une minute.
        {` ${MAX} vidéos maximum.`}
      </p>

      {loading ? (
        <p className="mt-4 text-sm text-anthracite/60">Chargement…</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v, i) => (
            <div key={v.url} className="rounded-xl border border-anthracite/15 bg-white p-3">
              <video src={v.url} muted loop playsInline autoPlay className="aspect-[4/5] w-full rounded-lg bg-black object-cover" />
              <input
                id={`home-video-title-${i}`}
                value={v.title}
                onChange={(e) => setVideos(videos.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)))}
                onBlur={() => save(videos)}
                placeholder="Titre (facultatif)"
                className="mt-3 w-full rounded-lg border border-anthracite/20 px-3 py-2 text-sm"
              />
              <div className="mt-2 flex gap-2 text-sm">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg border px-3 py-1.5 disabled:opacity-30">
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => move(i, 1)}
                  disabled={i === videos.length - 1}
                  className="rounded-lg border px-3 py-1.5 disabled:opacity-30"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Retirer cette vidéo ? Le fichier sera supprimé définitivement.")) save(videos.filter((_, k) => k !== i));
                  }}
                  className="ml-auto rounded-lg border border-red-300 px-3 py-1.5 text-red-700"
                >
                  Retirer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {videos.length < MAX && (
        <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-anthracite px-4 py-2.5 text-sm text-white">
          {progress === null ? "+ Ajouter une vidéo" : `Envoi… ${progress} %`}
          <input
            id="home-video-file"
            type="file"
            accept="video/*"
            className="hidden"
            disabled={progress !== null}
            onChange={(e) => {
              onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      )}
      {message && <p className="mt-2 text-sm text-anthracite/70">{message}</p>}
    </div>
  );
}
