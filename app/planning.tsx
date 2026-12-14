"use client";

import {
  useMemo,
  useSyncExternalStore,
  type Dispatch,
  type SetStateAction,
} from "react";
import reference from "../data/radar-reference.json";
import {
  type Allocation,
  calculateAllocation,
  PERCENT_SCALE,
} from "../lib/allocation";
import { formatAmount } from "../lib/amount";
import { findMatches, identityWarnings, readReference } from "../lib/identity";
import styles from "./planning.module.scss";

const colors = ["#274cff", "#16b6bf", "#8c62ee", "#f1a654", "#6982b6"];
const subscribeClock = (callback: () => void) => {
  const timer = setInterval(callback, 60_000);
  return () => clearInterval(timer);
};
const clockSnapshot = () => Math.floor(Date.now() / 60_000);
const serverClockSnapshot = () => null;

export default function Planning({
  initial,
  precision,
  ticker,
  fullName,
  allocations,
  setAllocations,
}: {
  initial: bigint | null;
  precision: number | null;
  ticker: string;
  fullName: string;
  allocations: Allocation[];
  setAllocations: Dispatch<SetStateAction<Allocation[]>>;
}) {
  const minute = useSyncExternalStore(
    subscribeClock,
    clockSnapshot,
    serverClockSnapshot,
  );
  const allocation = useMemo(
    () => (initial === null ? null : calculateAllocation(initial, allocations)),
    [initial, allocations],
  );
  const referenceState = useMemo(
    () =>
      minute === null
        ? { status: "loading" as const }
        : readReference(reference, minute * 60_000),
    [minute],
  );
  const matches = useMemo(
    () =>
      referenceState.status === "available" || referenceState.status === "stale"
        ? findMatches(referenceState.data, ticker, fullName)
        : [],
    [referenceState, ticker, fullName],
  );
  const warnings = [
    ...new Set([...identityWarnings(ticker), ...identityWarnings(fullName)]),
  ];
  const canDisplay =
    allocation && allocation.errors.length === 0 && precision !== null;
  const update = (id: string, value: Partial<Allocation>) =>
    setAllocations((current) =>
      current.map((item) => (item.id === id ? { ...item, ...value } : item)),
    );
  return (
    <>
      <div className={styles.sectionHeading} id="allocation">
        <div>
          <div className={styles.kicker}>03 / ALLOCATION PLANNER</div>
          <h2>
            Make room for <span>your vision.</span>
          </h2>
          <p>Sketch out where your initial supply could go.</p>
        </div>
        <span className={styles.tag}>PLANNING ONLY</span>
      </div>
      <div className={styles.grid}>
        <section className={styles.card} aria-labelledby="allocation-title">
          <div className={styles.cardHead}>
            <div>
              <h3 id="allocation-title">Allocation categories</h3>
              <p>
                Enter up to four decimal places. Partial allocations are
                welcome.
              </p>
            </div>
            <button
              className={styles.add}
              disabled={allocations.length >= 1000}
              onClick={() => {
                setAllocations((current) => {
                  const ids = new Set(current.map((item) => item.id));
                  let id = 0;
                  while (ids.has(String(id))) id++;
                  return [
                    ...current,
                    { id: String(id), name: "", percentage: "0" },
                  ];
                });
              }}
            >
              + Add category
            </button>
          </div>
          <div className={styles.allocationList}>
            {allocations.map((item, index) => (
              <div className={styles.allocationRow} key={item.id}>
                <span
                  className={styles.dot}
                  style={{ background: colors[index % colors.length] }}
                  aria-hidden="true"
                />
                <label>
                  Category {index + 1}
                  <input
                    value={item.name}
                    maxLength={256}
                    onChange={(e) => update(item.id, { name: e.target.value })}
                  />
                </label>
                <label>
                  Percentage
                  <input
                    inputMode="decimal"
                    value={item.percentage}
                    maxLength={16}
                    aria-invalid={allocation?.errors.some(
                      (error) => error.id === item.id,
                    )}
                    aria-describedby={
                      allocation?.errors.some((error) => error.id === item.id)
                        ? `allocation-error-${item.id}`
                        : undefined
                    }
                    onChange={(e) =>
                      update(item.id, { percentage: e.target.value })
                    }
                  />
                </label>
                <button
                  className={styles.remove}
                  aria-label={`Delete category ${index + 1}`}
                  onClick={() =>
                    setAllocations((current) =>
                      current.filter((entry) => entry.id !== item.id),
                    )
                  }
                >
                  ×
                </button>
                {allocation?.errors.some((error) => error.id === item.id) && (
                  <p
                    className={styles.error}
                    id={`allocation-error-${item.id}`}
                  >
                    Enter a percentage from 0 to 100 with at most four decimal
                    places.
                  </p>
                )}
              </div>
            ))}
          </div>
          {allocation?.errors.some((error) => error.code === "total") && (
            <p className={styles.error} role="alert">
              Total allocation exceeds 100%. Reduce the percentages to continue.
            </p>
          )}
          {initial === null && (
            <p className={styles.error}>
              Enter a valid initial and maximum supply in the Designer to
              calculate allocations.
            </p>
          )}
          <p className={styles.note}>
            Planning information only. Allocations do not enforce vesting,
            locking or distribution.
          </p>
        </section>
        <aside className={styles.distribution}>
          <div className={styles.cardHead}>
            <div>
              <span className={styles.overline}>INITIAL SUPPLY</span>
              <h3>Distribution</h3>
              <p>Each category is rounded down to whole atomic units.</p>
            </div>
            <span className={styles.icon}>◉</span>
          </div>
          <div className={styles.stack} aria-hidden="true">
            {canDisplay &&
              allocation.rows.map((row, index) => (
                <div
                  key={row.id}
                  style={{
                    width: `${Number((row.units * 10000n) / PERCENT_SCALE) / 100}%`,
                    background: colors[index % colors.length],
                  }}
                />
              ))}
          </div>
          <div className={styles.legend}>
            {canDisplay &&
              allocation.rows.map((row, index) => (
                <div key={row.id}>
                  <span>
                    <i style={{ background: colors[index % colors.length] }} />
                    {row.name || `Category ${index + 1}`}
                  </span>
                  <b>
                    {formatAmount(row.amount, precision)}{" "}
                    <small>({row.percentage}%)</small>
                  </b>
                </div>
              ))}
          </div>
          <div className={styles.remainder}>
            <span>
              Unallocated remainder
              <br />
              <small>Includes fractional atomic-unit rounding</small>
            </span>
            <strong>
              {canDisplay ? formatAmount(allocation.remainder, precision) : "—"}
            </strong>
          </div>
        </aside>
      </div>
      <div className={styles.sectionHeading} id="identity">
        <div>
          <div className={styles.kicker}>04 / IDENTITY CHECK</div>
          <h2>
            Know what&apos;s <span>already out there.</span>
          </h2>
          <p>
            Compare your asset name and ticker with a public reference snapshot.
          </p>
        </div>
        <span className={styles.tag}>REFERENCE SNAPSHOT</span>
      </div>
      <section className={styles.card} aria-labelledby="identity-title">
        <div className={styles.cardHead}>
          <div>
            <h3 id="identity-title">Identity check</h3>
            <p>
              Checking <strong>{ticker || "—"}</strong> and{" "}
              <strong>{fullName || "—"}</strong> from the Designer.
            </p>
          </div>
          <span className={styles.icon}>⌕</span>
        </div>
        {warnings.length > 0 && (
          <div className={styles.warnings}>
            {warnings.map((warning) => (
              <p key={warning}>⚠ {warning}</p>
            ))}
          </div>
        )}
        {referenceState.status === "loading" ? (
          <p className={styles.empty}>Checking reference freshness…</p>
        ) : !("data" in referenceState) ? (
          <p className={styles.error}>
            Reference dataset {referenceState.status}. Identity checks are
            unavailable.
          </p>
        ) : (
          <>
            <div className={styles.provenance}>
              <span className={styles.status}>
                {referenceState.status === "stale"
                  ? "STALE SNAPSHOT"
                  : "SNAPSHOT AVAILABLE"}
              </span>
              <p>
                Observed {referenceState.data.observedAt} ·{" "}
                {referenceState.data.assets.length.toLocaleString("en-US")}{" "}
                assets ·{" "}
                <a
                  href={referenceState.data.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Source snapshot ↗
                </a>
              </p>
              <p>
                Single-source preview; not independently verified.{" "}
                {referenceState.status === "stale" &&
                  "This snapshot is over 30 days old and may be incomplete."}
              </p>
            </div>
            <p className={styles.matchCount}>
              {matches.length}{" "}
              {matches.length === 1 ? "matching asset" : "matching assets"}
            </p>
            {!ticker && !fullName ? (
              <p className={styles.empty}>
                Enter a ticker or name in the Designer to search.
              </p>
            ) : matches.length === 0 ? (
              <p className={styles.empty}>No matches found in this snapshot.</p>
            ) : (
              <div className={styles.matches}>
                {matches.map((match) => (
                  <article key={match.assetId}>
                    <div>
                      <strong>
                        <bdi>{match.ticker || "(no ticker)"}</bdi>
                      </strong>
                      <span>
                        <bdi>{match.fullName || "(no name)"}</bdi>
                      </span>
                      <div className={styles.reasons}>
                        {match.reasons.join(" · ")}
                      </div>
                    </div>
                    <div>
                      <code>{match.assetId}</code>
                      <a
                        href={`https://zano-assets-radar.vercel.app/asset/${match.assetId}/`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View in Radar ↗
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
        <p className={styles.note}>
          A match does not imply fraud. No match does not guarantee uniqueness.
          Name normalization uses Unicode NFKC, lowercase and whitespace
          folding; warnings cover only basic mixed scripts and invisible
          characters, not all confusables.
        </p>
      </section>
    </>
  );
}
