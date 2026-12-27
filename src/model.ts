export type Status = "Pending" | "Approved" | "Needs revision";
export type Document = {
  id: string;
  title: string;
  supplier: string;
  kind: string;
  date: string;
  pages: number;
  score: number;
  status: Status;
  summary: string;
  history: { action: string; note: string; time: string }[];
};
export const initial: Document[] = [
  {
    id: "D-1084",
    title: "Supplier declaration",
    supplier: "Northline Textiles",
    kind: "Declaration",
    date: "2026-12-19",
    pages: 3,
    score: 94,
    status: "Pending",
    summary:
      "Material provenance declaration. Check the supplier name and reporting period before approval.",
    history: [],
  },
  {
    id: "D-1083",
    title: "Packaging specification",
    supplier: "Atlas Packaging",
    kind: "Specification",
    date: "2026-12-18",
    pages: 6,
    score: 72,
    status: "Pending",
    summary:
      "Packaging composition and weights. Verify the unit of measurement in section two.",
    history: [],
  },
  {
    id: "D-1082",
    title: "Quality audit certificate",
    supplier: "Cedar Works",
    kind: "Certificate",
    date: "2026-12-17",
    pages: 2,
    score: 98,
    status: "Approved",
    summary:
      "Annual quality audit certificate. Validity dates and signatory are included.",
    history: [],
  },
  {
    id: "D-1081",
    title: "Materials register",
    supplier: "Juniper Supply",
    kind: "Register",
    date: "2026-12-16",
    pages: 12,
    score: 58,
    status: "Needs revision",
    summary:
      "The register does not contain a complete material classification. Request corrected evidence.",
    history: [],
  },
  {
    id: "D-1080",
    title: "Recycled content statement",
    supplier: "Atlas Packaging",
    kind: "Declaration",
    date: "2026-12-15",
    pages: 4,
    score: 83,
    status: "Pending",
    summary:
      "Supplier states a recycled content percentage. Confirm the basis and evidence date.",
    history: [],
  },
  {
    id: "D-1079",
    title: "Supplier onboarding form",
    supplier: "Cedar Works",
    kind: "Registration",
    date: "2026-12-13",
    pages: 2,
    score: 91,
    status: "Approved",
    summary:
      "Supplier identity and contact fields. No external records are used in this demo.",
    history: [],
  },
];
export type Filter = "All" | Status;
export type Sort = "Newest" | "Lowest confidence" | "Title";
export function visible(
  docs: Document[],
  query: string,
  filter: Filter,
  sort: Sort,
) {
  const q = query.trim().toLowerCase();
  return docs
    .filter(
      (d) =>
        (filter === "All" || d.status === filter) &&
        [d.id, d.title, d.supplier, d.kind].some((x) =>
          x.toLowerCase().includes(q),
        ),
    )
    .sort((a, b) =>
      sort === "Newest"
        ? b.date.localeCompare(a.date)
        : sort === "Lowest confidence"
          ? a.score - b.score
          : a.title.localeCompare(b.title),
    );
}
export function review(
  docs: Document[],
  id: string,
  status: Status,
  note: string,
  time = new Date().toISOString(),
) {
  if (!docs.some((d) => d.id === id)) throw new Error("Document not found");
  const clean = note.trim();
  if (status === "Needs revision" && !clean)
    throw new Error("Add a revision reason.");
  return docs.map((d) =>
    d.id !== id
      ? d
      : {
          ...d,
          status,
          history: [{ action: status, note: clean, time }, ...d.history],
        },
  );
}
export function load(raw: string | null): Document[] {
  try {
    const data = raw && JSON.parse(raw);
    if (
      Array.isArray(data) &&
      data.length === initial.length &&
      data.every(
        (x) =>
          initial.some((d) => d.id === x.id) &&
          ["Pending", "Approved", "Needs revision"].includes(x.status) &&
          Array.isArray(x.history) &&
          x.history.every(
            (h: Document["history"][number]) =>
              typeof h.action === "string" &&
              typeof h.note === "string" &&
              typeof h.time === "string",
          ),
      ) &&
      new Set(data.map((x) => x.id)).size === initial.length
    )
      return initial.map((d) => {
        const x = data.find((y) => y.id === d.id);
        return { ...d, status: x.status, history: x.history };
      });
  } catch {}
  return initial;
}
