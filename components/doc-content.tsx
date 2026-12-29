import type { Doc } from "@/content/docs";

/** Renders text in `backticks` as code. */
function Inline({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    index % 2 ? (
      <code key={index} className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.875em]">
        {part}
      </code>
    ) : (
      part
    ),
  );
}

export function DocContent({ blocks }: { blocks: Doc["blocks"] }) {
  return blocks.map((block, index) => {
    switch (block.type) {
      case "heading":
        return (
          <h2 key={index} className="mt-10 text-[25px]">
            {block.text}
          </h2>
        );
      case "text":
        return (
          <p key={index} className="mt-4 max-w-[70ch]">
            <Inline text={block.text} />
          </p>
        );
      case "code":
        return (
          <pre key={index} tabIndex={0} className="card mt-4 overflow-x-auto p-4 text-sm">
            <code className="font-mono">{block.code}</code>
          </pre>
        );
      case "table":
        return (
          <div key={index} className="mt-4 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-sm text-muted">
                  {block.head.map((cell) => (
                    <th key={cell} className="py-2 pr-6 font-medium">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row[0]} className="border-b border-border align-top">
                    {row.map((cell) => (
                      <td key={cell} className="py-3 pr-6">
                        <Inline text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
    }
  });
}
