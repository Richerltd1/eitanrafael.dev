/** A number inside prose, set in mono: data reads as data. */
export function Fig({ children }: { children: React.ReactNode }) {
  return <span className="font-geist-mono text-[0.92em]">{children}</span>;
}

/** Renders each of `figures` inside `text` in mono. */
export function WithFigures({
  text,
  figures,
}: {
  text: string;
  figures: string[];
}) {
  if (figures.length === 0) return <>{text}</>;
  const escaped = figures.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const parts = text.split(new RegExp(`(${escaped.join("|")})`));
  return (
    <>
      {parts.map((part, i) =>
        figures.includes(part) ? <Fig key={i}>{part}</Fig> : part,
      )}
    </>
  );
}
