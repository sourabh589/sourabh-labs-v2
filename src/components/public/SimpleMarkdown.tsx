import React from "react";

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-graphite">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export function SimpleMarkdown({ content }: { content: string }) {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="space-y-4">
      {blocks.map((block, idx) => {
        const lines = block.split("\n").map((l) => l.trimEnd());
        if (lines.length === 1 && lines[0].startsWith("## ")) {
          return (
            <h2
              key={idx}
              className="pt-2 font-display text-xl font-bold tracking-[-0.02em] text-graphite"
            >
              {lines[0].slice(3).trim()}
            </h2>
          );
        }
        if (lines[0].startsWith("## ")) {
          const heading = lines[0].slice(3).trim();
          const rest = lines.slice(1).join("\n").trim();
          return (
            <section key={idx} className="space-y-2 pt-2">
              <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-graphite sm:text-xl">
                {heading}
              </h2>
              {rest && <SimpleMarkdown content={rest} />}
            </section>
          );
        }
        if (lines.every((l) => l.trim().startsWith("- "))) {
          return (
            <ul
              key={idx}
              className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-graphite-600"
            >
              {lines.map((line, li) => (
                <li key={li}>{renderInlineBold(line.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p
            key={idx}
            className="text-sm leading-relaxed text-graphite-600 sm:text-base"
          >
            {lines.map((line, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {renderInlineBold(line)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
