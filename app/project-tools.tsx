"use client";

import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { validateAsset } from "../lib/asset";
import {
  DRAFTS_KEY,
  MAX_DRAFTS,
  readDrafts,
  writeDrafts,
  type SavedDraft,
} from "../lib/drafts";
import { createReport, serializeDescriptor } from "../lib/exports";
import {
  MAX_PROJECT_BYTES,
  parseProject,
  serializeProject,
  type StudioProject,
} from "../lib/project";
import styles from "./project-tools.module.scss";

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ProjectTools({
  project,
  onLoad,
  onReset,
}: {
  project: StudioProject;
  onLoad: (project: StudioProject) => void;
  onReset: () => void;
}) {
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState("");
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  const [message, setMessage] = useState("");
  const validDescriptor = useMemo(() => {
    const result = validateAsset(project.asset);
    return !!result.atomic && result.issues.length === 0;
  }, [project.asset]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        setDrafts(readDrafts(window.localStorage));
        setReady(true);
      } catch {
        setStorageError(
          "Saved drafts could not be read. Browser storage may be unavailable or contain invalid data.",
        );
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const save = () => {
    const clean = name.trim();
    if (!clean || clean.length > 80) {
      setMessage("Enter a draft name of 1–80 characters.");
      return;
    }
    const index = drafts.findIndex((draft) => draft.name === clean);
    if (index < 0 && drafts.length >= MAX_DRAFTS) {
      setMessage(
        "The limit is 30 saved drafts. Delete one before saving another.",
      );
      return;
    }
    const next =
      index < 0
        ? [...drafts, { name: clean, project }]
        : drafts.map((draft, i) =>
            i === index ? { name: clean, project } : draft,
          );
    try {
      writeDrafts(window.localStorage, next);
      setDrafts(next);
      setSelected(clean);
      setMessage(`Saved “${clean}” in this browser.`);
    } catch {
      setMessage(
        "Could not save this draft. Browser storage may be full or unavailable.",
      );
    }
  };
  const remove = () => {
    if (!selected || !window.confirm(`Delete the saved draft “${selected}”?`))
      return;
    const next = drafts.filter((draft) => draft.name !== selected);
    try {
      writeDrafts(window.localStorage, next);
      setDrafts(next);
      setSelected("");
      setMessage("Saved draft deleted.");
    } catch {
      setMessage(
        "Could not delete the saved draft. Browser storage may be unavailable.",
      );
    }
  };
  const clearStorage = () => {
    if (!window.confirm("Delete all saved Studio drafts from this browser?"))
      return;
    try {
      window.localStorage.removeItem(DRAFTS_KEY);
      setDrafts([]);
      setSelected("");
      setStorageError("");
      setReady(true);
      setMessage("All saved drafts deleted.");
    } catch {
      setMessage(
        "Could not clear saved drafts. Browser storage may be unavailable.",
      );
    }
  };
  const importFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_PROJECT_BYTES) {
      setMessage("Project file is too large (maximum 1 MB).");
      return;
    }
    try {
      const imported = parseProject(await file.text());
      onLoad(imported);
      setMessage(
        "Project imported into the current draft. Save it to keep it in this browser.",
      );
    } catch {
      setMessage(
        "Could not import this file. It must be a valid version 1 Studio project.",
      );
    }
  };
  const exportFile = (type: "project" | "descriptor" | "report") => {
    try {
      if (type === "project")
        download(
          "zano-studio-project.json",
          serializeProject(project),
          "application/json;charset=utf-8",
        );
      if (type === "descriptor")
        download(
          "zano-asset-descriptor.json",
          serializeDescriptor(project),
          "application/json;charset=utf-8",
        );
      if (type === "report")
        download(
          "zano-asset-design.md",
          createReport(project),
          "text/markdown;charset=utf-8",
        );
      setMessage("Download prepared on this device.");
    } catch {
      setMessage(
        "Could not prepare this file. Check the draft values and try again.",
      );
    }
  };

  return (
    <section
      id="export"
      className={styles.section}
      aria-labelledby="export-title"
    >
      <div className={styles.heading}>
        <div>
          <div className={styles.kicker}>05 / DRAFTS & EXPORT</div>
          <h2 id="export-title">
            Keep the work <span>you&apos;ve done.</span>
          </h2>
          <p>Save drafts locally or take a copy with you.</p>
        </div>
        <span className={styles.tag}>ON THIS DEVICE</span>
      </div>
      <div className={styles.grid}>
        <div className={styles.card}>
          <h3>Saved drafts</h3>
          <p>
            Drafts stay in this browser. Saving with an existing name updates
            that saved draft.
          </p>
          <label className={styles.label} htmlFor="draft-name">
            Draft name
          </label>
          <div className={styles.inline}>
            <input
              id="draft-name"
              value={name}
              maxLength={80}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Community token"
            />
            <button className={styles.primary} onClick={save} disabled={!ready}>
              Save / update
            </button>
          </div>
          <label className={styles.label} htmlFor="saved-drafts">
            Saved on this browser
          </label>
          <select
            id="saved-drafts"
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
          >
            <option value="">Select a saved draft</option>
            {drafts.map((draft) => (
              <option key={draft.name} value={draft.name}>
                {draft.name}
              </option>
            ))}
          </select>
          <div className={styles.actions}>
            <button
              disabled={!selected}
              onClick={() => {
                const draft = drafts.find((item) => item.name === selected);
                if (
                  draft &&
                  window.confirm(
                    "Replace the current draft with the selected saved draft?",
                  )
                ) {
                  onLoad(draft.project);
                  setName(draft.name);
                  setMessage(`Loaded “${draft.name}”.`);
                }
              }}
            >
              Load draft
            </button>
            <button disabled={!selected} onClick={remove}>
              Delete saved draft
            </button>
            <button
              onClick={() => {
                if (
                  window.confirm(
                    "Reset the current draft? Unsaved changes will be lost.",
                  )
                ) {
                  onReset();
                  setName("");
                  setMessage("Current draft reset.");
                }
              }}
            >
              Reset current draft
            </button>
          </div>
          {storageError && (
            <p className={styles.error} role="alert">
              {storageError}
            </p>
          )}
          {storageError && (
            <button className={styles.clear} onClick={clearStorage}>
              Clear saved drafts
            </button>
          )}
        </div>
        <div className={styles.card}>
          <h3>Import & export</h3>
          <p>Take your project with you or create a human-readable report.</p>
          <div className={styles.exportList}>
            <button onClick={() => exportFile("project")}>
              <span>
                <b>Studio project</b>
                <small>JSON · editable draft, allocations and events</small>
              </span>
              <strong>↓</strong>
            </button>
            <button
              onClick={() => exportFile("descriptor")}
              disabled={!validDescriptor}
            >
              <span>
                <b>Asset descriptor</b>
                <small>JSON · documented wallet configuration fields</small>
              </span>
              <strong>↓</strong>
            </button>
            <button onClick={() => exportFile("report")}>
              <span>
                <b>Design report</b>
                <small>Markdown · asset, allocations and simulation</small>
              </span>
              <strong>↓</strong>
            </button>
          </div>
          {!validDescriptor && (
            <p className={styles.error}>
              Complete the Designer validation before exporting the descriptor.
            </p>
          )}
          <label className={styles.importLabel}>
            Import Studio project
            <input
              type="file"
              accept=".json,application/json"
              onChange={importFile}
            />
          </label>
          <p className={styles.note}>
            Descriptor checks are local only; it is not network-verified or
            deployment-tested. Import replaces the current draft.
          </p>
        </div>
      </div>
      <p className={styles.message} role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
