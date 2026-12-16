"use client";

import { useState } from "react";

type Report = {
  totalFiles: number;
  totalBytes: number;
  unusedFiles: number;
  unusedBytes: number;
  deleted: boolean;
  sample: { name: string; size: number }[];
};

const mo = (b: number) => `${(b / 1048576).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} Mo`;

// Admin block "Stockage": finds files no longer used anywhere on the site and deletes
// them after a confirmation.
export function StorageCleanupAdmin() {
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(confirm: boolean) {
    setBusy(true);
    setError("");
    const res = await fetch("/api/admin/storage-cleanup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(data.error ?? "Erreur");
      return;
    }
    setReport(data);
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-anthracite">Stockage des fichiers</h2>
      <p className="mt-1 text-sm text-anthracite/70">
        Recherche les fichiers qui ne servent plus nulle part (ni coffret, ni prestation, ni formule, ni vidéo de
        l&apos;accueil) pour libérer de la place. Les fichiers envoyés il y a moins de 24 h ne sont jamais supprimés.
      </p>

      <button
        type="button"
        onClick={() => run(false)}
        disabled={busy}
        className="mt-4 rounded-lg bg-anthracite px-4 py-2.5 text-sm text-white disabled:opacity-50"
      >
        {busy ? "Analyse…" : "Analyser le stockage"}
      </button>

      {report && (
        <div className="mt-4 rounded-xl border border-anthracite/15 bg-white p-4 text-sm text-anthracite">
          <p>
            {report.deleted ? "Supprimé : " : "Inutiles : "}
            <strong>
              {report.unusedFiles} fichier{report.unusedFiles > 1 ? "s" : ""} · {mo(report.unusedBytes)}
            </strong>{" "}
            sur {report.totalFiles} fichiers ({mo(report.totalBytes)} au total, limite 1 024 Mo).
          </p>
          {!report.deleted && report.sample.length > 0 && (
            <ul className="mt-2 list-disc pl-5 text-anthracite/70">
              {report.sample.map((f) => (
                <li key={f.name}>
                  {f.name} — {mo(f.size)}
                </li>
              ))}
            </ul>
          )}
          {!report.deleted && report.unusedFiles > 0 && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`Supprimer définitivement ${report.unusedFiles} fichier(s) inutile(s) ?`)) run(true);
              }}
              className="mt-3 rounded-lg border border-red-300 px-4 py-2 text-red-700 disabled:opacity-50"
            >
              Supprimer les fichiers inutiles
            </button>
          )}
          {report.unusedFiles === 0 && !report.deleted && <p className="mt-2">Rien à supprimer : tout est utilisé.</p>}
        </div>
      )}
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
