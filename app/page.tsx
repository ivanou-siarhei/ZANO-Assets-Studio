"use client";

import { useMemo, useState } from "react";
import { formatAmount, MAX_ATOMIC_AMOUNT } from "../lib/amount";
import { type AssetDraft, validateAsset } from "../lib/asset";
import {
  percentage,
  simulateSupply,
  type SupplyEvent,
} from "../lib/simulation";
import styles from "./page.module.scss";
import Planning from "./planning";
import ProjectTools from "./project-tools";
import type { Allocation } from "../lib/allocation";
import type { StudioProject } from "../lib/project";

const initialDraft: AssetDraft = {
  ticker: "DEMO",
  fullName: "Example Asset",
  precision: "2",
  maxSupply: "1000000",
  initialSupply: "250000",
  metadata: "",
};
const defaultAllocations = (): Allocation[] =>
  ["Community", "Treasury", "Team", "Liquidity", "Reserve"].map(
    (name, index) => ({ id: String(index), name, percentage: "0" }),
  );
const errors: Record<string, string> = {
  "wallet-ticker": "Use 1–14 ASCII letters or numbers.",
  "wallet-name":
    "Use up to 400 permitted ASCII letters, numbers, spaces or punctuation.",
  "wallet-metadata-bytes": "Metadata must be no more than 4,000 UTF-8 bytes.",
  "wallet-precision": "Enter a whole number from 0 to 18.",
  format: "Enter a non-negative decimal number without spaces or an exponent.",
  fraction: "The amount has more decimal places than the selected precision.",
  overflow: "This amount exceeds the uint64 atomic-unit limit.",
  precision: "Choose a valid precision.",
  "above-maximum": "Initial supply cannot exceed maximum supply.",
};
const eventErrors: Record<string, string> = {
  date: "Enter a valid date.",
  amount: "Enter a valid amount within the precision and uint64 limit.",
  "exceeds-maximum": "This mint exceeds the maximum supply.",
  "exceeds-supply": "This burn exceeds the outstanding supply.",
};
const fields: { key: keyof AssetDraft; label: string; hint: string }[] = [
  {
    key: "ticker",
    label: "Ticker",
    hint: "A short identifier shown alongside your asset.",
  },
  {
    key: "fullName",
    label: "Full name",
    hint: "A readable name for your asset.",
  },
  {
    key: "precision",
    label: "Decimal precision",
    hint: "How many decimal places one unit can be divided into.",
  },
  {
    key: "maxSupply",
    label: "Maximum supply",
    hint: "The maximum number of units that can exist.",
  },
  {
    key: "initialSupply",
    label: "Initial supply",
    hint: "Units you plan to create at the start.",
  },
];

export default function Home() {
  const [draft, setDraft] = useState(initialDraft);
  const [events, setEvents] = useState<SupplyEvent[]>([]);
  const [allocations, setAllocations] =
    useState<Allocation[]>(defaultAllocations);
  const [theme, setTheme] = useState("system");
  const validation = useMemo(() => validateAsset(draft), [draft]);
  const atomic = validation.atomic;
  const canSimulate =
    !!atomic &&
    !validation.issues.some((issue) =>
      ["precision", "maxSupply", "initialSupply"].includes(issue.field),
    );
  const simulation = useMemo(
    () =>
      canSimulate && atomic
        ? simulateSupply(
            atomic.initialSupply,
            atomic.maxSupply,
            atomic.precision,
            events,
          )
        : null,
    [atomic, canSimulate, events],
  );
  const finalSupply = simulation?.rows.at(-1)?.after ?? atomic?.initialSupply;
  const update = (field: keyof AssetDraft, value: string) =>
    setDraft((current) => ({ ...current, [field]: value }));
  const updateEvent = (id: string, change: Partial<SupplyEvent>) =>
    setEvents((current) =>
      current.map((event) =>
        event.id === id ? { ...event, ...change } : event,
      ),
    );
  const addEvent = () => {
    setEvents((current) => {
      const ids = new Set(current.map((event) => event.id));
      let id = 0;
      while (ids.has(String(id))) id++;
      return [
        ...current,
        { id: String(id), date: "", kind: "mint", amount: "" },
      ];
    });
  };
  const project: StudioProject = {
    schemaVersion: 1,
    asset: draft,
    allocations,
    events,
  };
  const loadProject = (value: StudioProject) => {
    setDraft(value.asset);
    setEvents(value.events);
    setAllocations(value.allocations);
  };
  return (
    <div className={styles.app} data-theme={theme}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a href="#top" className={styles.brand}>
            <span className={styles.brandIcon}>✳</span>
            <span>
              ZANO <b>ASSET STUDIO</b>
            </span>
          </a>
          <nav aria-label="Main navigation" className={styles.nav}>
            <a href="#designer">Designer</a>
            <a href="#simulator">Supply Simulator</a>
            <a href="#allocation">Allocation</a>
            <a href="#identity">Identity Check</a>
            <a href="#export">Export</a>
            <a href="#about">About</a>
          </nav>
          <label className={styles.theme}>
            Theme{" "}
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </div>
      </header>
      <main id="top" className={styles.main}>
        <div className={styles.hero}>
          <div>
            <div className={styles.eyebrow}>
              <span /> YOUR ASSET WORKSPACE{" "}
              <span className={styles.preview}>EARLY PREVIEW</span>
            </div>
            <h1>
              Bring your asset <em>into focus.</em>
            </h1>
            <p>
              Design the details, explore what could happen, and make informed
              decisions before you deploy.
            </p>
            <div className={styles.heroNote}>
              ✦ &nbsp; PRIVATE BY DESIGN <span>·</span> EVERYTHING STAYS IN YOUR
              BROWSER
            </div>
          </div>
          <div className={styles.heroArt} aria-hidden="true">
            <div className={styles.orbitOne} />
            <div className={styles.orbitTwo} />
            <div className={styles.artCore}>✳</div>
            <span className={styles.sparkOne}>✦</span>
            <span className={styles.sparkTwo}>✧</span>
          </div>
        </div>
        <div className={styles.sectionHeading} id="designer">
          <div>
            <div className={styles.kicker}>01 / DESIGNER</div>
            <h2>
              Start with the essentials<span>.</span>
            </h2>
            <p>
              Define your asset parameters and see the numbers come together.
            </p>
          </div>
          <span className={styles.tag}>LOCAL DRAFT</span>
        </div>
        <div className={styles.designGrid}>
          <section className={styles.card} aria-labelledby="details-title">
            <div className={styles.cardHeader}>
              <div>
                <h3 id="details-title">Asset details</h3>
                <p>Build the foundation of your asset.</p>
              </div>
              <span className={styles.cardIcon}>✎</span>
            </div>
            <div className={styles.fields}>
              {fields.map(({ key, label, hint }) => {
                const issue = validation.issues.find(
                  (item) => item.field === key,
                );
                return (
                  <div className={styles.field} key={key}>
                    <label htmlFor={key}>{label}</label>
                    <input
                      id={key}
                      value={draft[key]}
                      maxLength={
                        key === "precision"
                          ? 16
                          : key === "maxSupply" || key === "initialSupply"
                            ? 128
                            : 4096
                      }
                      inputMode={
                        key === "precision"
                          ? "numeric"
                          : key === "maxSupply" || key === "initialSupply"
                            ? "decimal"
                            : undefined
                      }
                      onChange={(e) => update(key, e.target.value)}
                      aria-invalid={!!issue}
                      aria-describedby={`${key}-hint${issue ? ` ${key}-error` : ""}`}
                    />
                    <small id={`${key}-hint`}>{hint}</small>
                    {issue && (
                      <small id={`${key}-error`} className={styles.error}>
                        {errors[issue.code]}
                      </small>
                    )}
                  </div>
                );
              })}
              <div className={`${styles.field} ${styles.full}`}>
                <label htmlFor="metadata">
                  Metadata <span>OPTIONAL</span>
                </label>
                <textarea
                  id="metadata"
                  value={draft.metadata}
                  maxLength={16000}
                  onChange={(e) => update("metadata", e.target.value)}
                  aria-invalid={validation.issues.some(
                    (issue) => issue.field === "metadata",
                  )}
                  aria-describedby={
                    validation.issues.some(
                      (issue) => issue.field === "metadata",
                    )
                      ? "metadata-hint metadata-error"
                      : "metadata-hint"
                  }
                />
                <small id="metadata-hint">
                  Additional information, stored as plain text. Maximum 4,000
                  UTF-8 bytes.
                </small>
                {validation.issues
                  .filter((issue) => issue.field === "metadata")
                  .map((issue) => (
                    <small
                      id="metadata-error"
                      className={styles.error}
                      key={issue.code}
                    >
                      {errors[issue.code]}
                    </small>
                  ))}
              </div>
            </div>
            <div className={styles.cardFoot}>
              ⓘ &nbsp; These checks reflect the researched wallet rules. They
              are not network verification. Save your draft below to keep it
              after refresh.
            </div>
          </section>
          <aside className={styles.summary} aria-labelledby="overview-title">
            <div className={styles.summaryHead}>
              <div>
                <span>YOUR ASSET AT A GLANCE</span>
                <h3 id="overview-title">Supply overview</h3>
              </div>
              <span className={styles.summaryMark}>✳</span>
            </div>
            <div className={styles.supplyMain}>
              <span>INITIAL SUPPLY</span>
              <strong>
                {canSimulate && atomic
                  ? formatAmount(atomic.initialSupply, atomic.precision)
                  : "—"}
              </strong>
              <small>
                {draft.ticker || "UNITS"} <i> / </i>{" "}
                {canSimulate && atomic
                  ? formatAmount(atomic.maxSupply, atomic.precision)
                  : "—"}{" "}
                max
              </small>
            </div>
            <div className={styles.track}>
              <div
                style={{
                  width:
                    canSimulate && atomic && atomic.maxSupply > 0n
                      ? `${Number((atomic.initialSupply * 10000n) / atomic.maxSupply) / 100}%`
                      : "0%",
                }}
              />
            </div>
            <div className={styles.trackLabels}>
              <span>Initial allocation</span>
              <b>
                {canSimulate && atomic
                  ? (percentage(atomic.initialSupply, atomic.maxSupply) ??
                    "N/A")
                  : "—"}
              </b>
            </div>
            <div className={styles.summaryRows}>
              <div>
                <span>Remaining unissued</span>
                <b>
                  {canSimulate && atomic
                    ? formatAmount(
                        atomic.maxSupply - atomic.initialSupply,
                        atomic.precision,
                      )
                    : "—"}
                </b>
              </div>
              <div>
                <span>Minimum unit</span>
                <b>{atomic ? formatAmount(1n, atomic.precision) : "—"}</b>
              </div>
              <div>
                <span>Maximum representable</span>
                <b>
                  {atomic
                    ? formatAmount(MAX_ATOMIC_AMOUNT, atomic.precision)
                    : "—"}
                </b>
              </div>
              <div>
                <span>Initial supply · atomic</span>
                <b>
                  {canSimulate && atomic
                    ? atomic.initialSupply.toString()
                    : "—"}
                </b>
              </div>
              <div>
                <span>Maximum supply · atomic</span>
                <b>
                  {canSimulate && atomic ? atomic.maxSupply.toString() : "—"}
                </b>
              </div>
            </div>
            <p className={styles.summaryNote}>
              ✧ &nbsp; Values are calculated exactly. Percentages are truncated
              to two decimal places.
            </p>
          </aside>
        </div>
        <div className={styles.sectionHeading} id="simulator">
          <div>
            <div className={styles.kicker}>02 / SUPPLY SIMULATOR</div>
            <h2>
              See the possibilities<span>.</span>
            </h2>
            <p>
              Model how hypothetical mint and burn events could change your
              supply.
            </p>
          </div>
          <span className={styles.tagPurple}>HYPOTHETICAL ONLY</span>
        </div>
        <div className={styles.simGrid}>
          <section className={styles.card} aria-labelledby="events-title">
            <div className={styles.cardHeader}>
              <div>
                <h3 id="events-title">Supply events</h3>
                <p>Events on the same date follow the order shown here.</p>
              </div>
              <button
                className={styles.addButton}
                onClick={addEvent}
                disabled={events.length >= 1000}
              >
                + Add event
              </button>
            </div>
            {events.length === 0 ? (
              <div className={styles.empty}>
                <div>↗</div>
                <strong>Start exploring your supply</strong>
                <p>
                  Add a hypothetical mint or burn event to see how it changes
                  over time.
                </p>
                <button onClick={addEvent}>+ Add your first event</button>
              </div>
            ) : (
              <div className={styles.eventList}>
                {events.map((event, index) => (
                  <fieldset className={styles.event} key={event.id}>
                    <legend>Event {index + 1}</legend>
                    <div className={styles.eventFields}>
                      <label>
                        Date
                        <input
                          type="date"
                          value={event.date}
                          onChange={(e) =>
                            updateEvent(event.id, { date: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Action
                        <select
                          value={event.kind}
                          onChange={(e) =>
                            updateEvent(event.id, {
                              kind: e.target.value as "mint" | "burn",
                            })
                          }
                        >
                          <option value="mint">Mint</option>
                          <option value="burn">Burn</option>
                        </select>
                      </label>
                      <label>
                        Amount
                        <input
                          inputMode="decimal"
                          maxLength={128}
                          value={event.amount}
                          onChange={(e) =>
                            updateEvent(event.id, { amount: e.target.value })
                          }
                        />
                      </label>
                      <button
                        aria-label={`Delete event ${index + 1}`}
                        onClick={() =>
                          setEvents((current) =>
                            current.filter((item) => item.id !== event.id),
                          )
                        }
                      >
                        ×
                      </button>
                    </div>
                    {simulation?.error?.id === event.id && (
                      <p role="alert" className={styles.error}>
                        {eventErrors[simulation.error.code]} Later events are
                        not calculated.
                      </p>
                    )}
                  </fieldset>
                ))}
              </div>
            )}
            {!canSimulate && (
              <p className={styles.warning}>
                Enter valid supply values and precision to run the simulation.
              </p>
            )}
            <div className={styles.cardFoot}>
              ⓘ &nbsp; Simulations are hypothetical. No transactions are created
              or scheduled.
            </div>
          </section>
          <aside className={styles.chartCard}>
            <div className={styles.cardHeader}>
              <div>
                <h3>Supply over time</h3>
                <p>Outstanding supply after each event</p>
              </div>
              <span className={styles.cardIcon}>↗</span>
            </div>
            <div className={styles.chart} aria-hidden="true">
              <div className={styles.chartGrid} />
              <div className={styles.chartBars}>
                {canSimulate &&
                  atomic &&
                  [
                    atomic.initialSupply,
                    ...(simulation?.rows.map((row) => row.after) ?? []),
                  ].map((value, index) => (
                    <div className={styles.barWrap} key={index}>
                      <div
                        className={styles.bar}
                        style={{
                          height:
                            atomic.maxSupply === 0n
                              ? "0%"
                              : `${Number((value * 10000n) / atomic.maxSupply) / 100}%`,
                        }}
                        title={`${index === 0 ? "Initial" : `Event ${index}`}: ${formatAmount(value, atomic.precision)}`}
                      />
                      <span>{index === 0 ? "Start" : index}</span>
                    </div>
                  ))}
              </div>
            </div>
            <div className={styles.chartBottom}>
              <div>
                <span>SIMULATED SUPPLY</span>
                <strong>
                  {canSimulate && atomic && finalSupply !== undefined
                    ? formatAmount(finalSupply, atomic.precision)
                    : "—"}
                </strong>
              </div>
              <div>
                <span>OF MAXIMUM</span>
                <strong>
                  {canSimulate && atomic && finalSupply !== undefined
                    ? (percentage(finalSupply, atomic.maxSupply) ?? "N/A")
                    : "—"}
                </strong>
              </div>
            </div>
            <p className={styles.chartHint}>
              Exact values are listed in the history below.
            </p>
          </aside>
        </div>
        <section
          className={`${styles.card} ${styles.history}`}
          aria-labelledby="history-title"
        >
          <div className={styles.cardHeader}>
            <div>
              <h3 id="history-title">Event history</h3>
              <p>Exact values in chronological order.</p>
            </div>
            <span className={styles.tag}>SIMULATION</span>
          </div>
          <div
            className={styles.tableWrap}
            role="region"
            aria-label="Event history table"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Action</th>
                  <th>Before</th>
                  <th>Amount</th>
                  <th>After</th>
                  <th>Of max</th>
                  <th>Remaining capacity</th>
                </tr>
              </thead>
              <tbody>
                {simulation?.rows.map((row) => (
                  <tr key={row.event.id}>
                    <td>{row.event.date}</td>
                    <td>{row.event.kind === "mint" ? "Mint" : "Burn"}</td>
                    <td>{formatAmount(row.before, atomic!.precision)}</td>
                    <td>{formatAmount(row.amount, atomic!.precision)}</td>
                    <td>{formatAmount(row.after, atomic!.precision)}</td>
                    <td>{percentage(row.after, atomic!.maxSupply) ?? "N/A"}</td>
                    <td>{formatAmount(row.remaining, atomic!.precision)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!simulation?.rows.length && (
              <p className={styles.tableEmpty}>
                Your calculated events will appear here.
              </p>
            )}
          </div>
        </section>
        <Planning
          initial={canSimulate && atomic ? atomic.initialSupply : null}
          precision={canSimulate && atomic ? atomic.precision : null}
          ticker={draft.ticker}
          fullName={draft.fullName}
          allocations={allocations}
          setAllocations={setAllocations}
        />
        <ProjectTools
          project={project}
          onLoad={loadProject}
          onReset={() =>
            loadProject({
              schemaVersion: 1,
              asset: { ...initialDraft },
              allocations: defaultAllocations(),
              events: [],
            })
          }
        />
        <footer id="about" className={styles.footer}>
          <div>
            <strong>✳ &nbsp; ZANO ASSET STUDIO</strong>
            <p>Design. Simulate. Validate. Before you deploy.</p>
          </div>
          <p>
            Independent planning tool · Not affiliated with or endorsed by Zano.
            <br />
            No wallet connection, signing or deployment.
          </p>
        </footer>
      </main>
    </div>
  );
}
