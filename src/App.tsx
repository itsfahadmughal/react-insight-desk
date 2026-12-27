import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  initial,
  load,
  review,
  visible,
  type Filter,
  type Status,
  type Sort,
} from "./model.ts";
const key = "insight-desk:v1";
export function App() {
  const [docs, setDocs] = useState(() => {
    try {
      return load(localStorage.getItem(key));
    } catch {
      return initial;
    }
  });
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState<Filter>("All"),
    [sort, setSort] = useState<Sort>("Newest");
  const [selection, setSelection] = useState(initial[0].id),
    [note, setNote] = useState(""),
    [message, setMessage] = useState("");
  const [storageError, setStorageError] = useState(false),
    [error, setError] = useState("");
  const reviewTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(docs));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [docs]);
  const list = useMemo(
    () => visible(docs, query, filter, sort),
    [docs, query, filter, sort],
  );
  const selected = docs.find((d) => d.id === selection);
  function choose(id: string) {
    setSelection(id);
    setNote("");
    setError("");
    setMessage("");
    if (matchMedia("(max-width: 760px)").matches)
      requestAnimationFrame(() => reviewTitle.current?.focus());
  }
  function act(status: Status) {
    try {
      setDocs(review(docs, selection, status, note));
      setMessage("Review saved. " + status + ".");
      setNote("");
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const filters: Filter[] = ["All", "Pending", "Approved", "Needs revision"];
  return (
    <>
      <header className="top">
        <div className="identity">
          <span className="logo" aria-hidden="true">
            I
          </span>
          <div>
            <strong>Insight Desk</strong>
            <small>QUALITY OPERATIONS</small>
          </div>
        </div>
        <div className="top-right">
          <span className="dot" /> <span>Demo workspace</span>
          <span className="avatar" aria-label="Demo reviewer">
            DR
          </span>
        </div>
      </header>
      <main>
        <section className="hero">
          <div>
            <p className="eyebrow">WORKSPACE / REVIEW INBOX</p>
            <h1>Review documents</h1>
            <p>
              Resolve evidence issues before they enter the approved library.
            </p>
          </div>
          <span className="today">Synthetic data · Local only</span>
        </section>
        <div className="metrics" aria-label="Document totals">
          {["All", "Pending", "Approved", "Needs revision"].map((s, i) => (
            <button
              key={s}
              onClick={() => setFilter(s as Filter)}
              aria-pressed={filter === s}
              className={"metric m" + i}
            >
              <span>{s === "All" ? "Total documents" : s}</span>
              <b>
                {s === "All"
                  ? docs.length
                  : docs.filter((d) => d.status === s).length}
              </b>
              <small>
                {
                  [
                    "All incoming evidence",
                    "Waiting for review",
                    "Ready for next step",
                    "Requires follow-up",
                  ][i]
                }
              </small>
            </button>
          ))}
        </div>
        <div className="workarea">
          <section className="inbox" aria-label="Review inbox">
            <div className="section-title">
              <h2>
                Inbox <span className="count">{list.length}</span>
              </h2>
              <label className="sr-only" htmlFor="sort">
                Sort documents
              </label>
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
              >
                {["Newest", "Lowest confidence", "Title"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
            <label className="search">
              <span aria-hidden="true">⌕</span>
              <span className="sr-only">Search documents</span>
              <input
                placeholder="Search title, supplier, ID…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {query && (
                <button aria-label="Clear search" onClick={() => setQuery("")}>
                  ×
                </button>
              )}
            </label>
            <div className="filters" aria-label="Filter by status">
              {filters.map((s) => (
                <button
                  key={s}
                  className={filter === s ? "active" : ""}
                  aria-pressed={filter === s}
                  onClick={() => setFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="list-heading">
              DOCUMENT <span>CONFIDENCE</span>
            </div>
            {list.length === 0 ? (
              <div className="empty">
                <b>No matching documents</b>
                <p>Try a different search or reset your filters.</p>
                <button
                  className="secondary"
                  onClick={() => {
                    setFilter("All");
                    setQuery("");
                  }}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <ul className="document-list">
                {list.map((d) => (
                  <li key={d.id}>
                    <button
                      className={
                        "doc " + (selection === d.id ? "selected" : "")
                      }
                      aria-pressed={selection === d.id}
                      aria-label={"Review " + d.title}
                      onClick={() => choose(d.id)}
                    >
                      <span className="file-icon" aria-hidden="true">
                        ▤
                      </span>
                      <span className="doc-info">
                        <strong>{d.title}</strong>
                        <small>
                          {d.supplier} · {d.id}
                        </small>
                        <span
                          className={
                            "badge " + d.status.toLowerCase().replace(" ", "-")
                          }
                        >
                          {d.status}
                        </span>
                      </span>
                      <span className="score">
                        <b>{d.score}%</b>
                        <span>
                          <i style={{ width: d.score + "%" }} />
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="detail" aria-label="Document review">
            {selected && (
              <>
                <div className="detail-top">
                  <div>
                    <p className="eyebrow">EVIDENCE DETAILS</p>
                    <h2 ref={reviewTitle} tabIndex={-1}>
                      {selected.title}
                    </h2>
                    <p>
                      {selected.id} · {selected.supplier}
                    </p>
                  </div>
                  <span
                    className={
                      "badge " + selected.status.toLowerCase().replace(" ", "-")
                    }
                  >
                    {selected.status}
                  </span>
                </div>
                {!list.some((d) => d.id === selection) && (
                  <div className="notice">
                    This document is outside the current filter. Your review
                    stays open.
                  </div>
                )}
                <div className="preview">
                  <div className="paper">
                    <div className="paper-top">
                      DOCUMENT PREVIEW <span>DEMO</span>
                    </div>
                    <div className="paper-line wide" />
                    <div className="paper-line" />
                    <div className="paper-line short" />
                    <div className="paper-summary">
                      <b>{selected.kind}</b>
                      <p>{selected.summary}</p>
                    </div>
                    <div className="paper-line wide" />
                    <div className="paper-line" />
                  </div>
                  <span className="preview-note">
                    Illustrative preview · {selected.pages} pages · No file
                    uploaded
                  </span>
                </div>
                <div className="metadata">
                  <div>
                    <small>Received</small>
                    <b>{selected.date}</b>
                  </div>
                  <div>
                    <small>Document type</small>
                    <b>{selected.kind}</b>
                  </div>
                  <div>
                    <small>Confidence (demo)</small>
                    <b>{selected.score}%</b>
                  </div>
                </div>
                <div className="decision">
                  <h3>Review decision</h3>
                  <p>
                    Confidence is illustrative; the reviewer makes the final
                    decision.
                  </p>
                  <label htmlFor="note">
                    Review note <small>(required for revision)</small>
                  </label>
                  <textarea
                    id="note"
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value);
                      setError("");
                    }}
                    rows={3}
                    placeholder="Summarize your evidence check…"
                  />
                  {error && (
                    <p role="alert" className="error">
                      {error}
                    </p>
                  )}
                  {message && (
                    <p role="status" className="saved">
                      {message}
                    </p>
                  )}
                  <div className="actions">
                    <button className="primary" onClick={() => act("Approved")}>
                      ✓ Approve
                    </button>
                    <button
                      className="secondary"
                      onClick={() => act("Needs revision")}
                    >
                      Request revision
                    </button>
                    <button className="link" onClick={() => act("Pending")}>
                      Mark pending
                    </button>
                  </div>
                </div>
                <div className="history">
                  <h3>Review history</h3>
                  {selected.history.length === 0 ? (
                    <p>No review actions in this demo session.</p>
                  ) : (
                    <ul>
                      {selected.history.map((h, i) => (
                        <li key={h.time + i}>
                          <span className="timeline-dot" />
                          <div>
                            <b>{h.action}</b>
                            <time dateTime={h.time}>
                              {new Date(h.time).toLocaleString()}
                            </time>
                            <p>{h.note || "No note added."}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
        {storageError && (
          <p role="status">
            Browser storage unavailable. Changes will be lost after reload.
          </p>
        )}
        <footer>
          Insight Desk · AI-assisted portfolio demo · No confidential data{" "}
          <button
            className="link"
            onClick={() => {
              if (confirm("Reset all review decisions and local history?")) {
                setDocs(initial);
                setMessage("Demo reset.");
                setNote("");
                setError("");
                setSelection(initial[0].id);
                setFilter("All");
                setQuery("");
              }
            }}
          >
            Reset demo
          </button>
        </footer>
      </main>
    </>
  );
}
