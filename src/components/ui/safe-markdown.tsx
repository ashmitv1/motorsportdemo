import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * Renders Markdown safely without raw HTML injection (XSS-safe).
 * External links receive rel="noopener noreferrer" and target="_blank".
 */
export function SafeMarkdown({ content }: { content: string }) {
  return (
    <div className="prose-motorsport space-y-5 text-base leading-relaxed text-[#D4D4D8]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: ({ children }) => (
            <h2 className="mt-8 font-display text-4xl font-extrabold uppercase tracking-tight text-[#F5F5F5]">
              {children}
            </h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-8 border-l-2 border-[#E10600] pl-4 font-display text-3xl font-extrabold uppercase tracking-tight text-[#F5F5F5]">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 font-display text-2xl font-bold uppercase tracking-wide text-[#F5F5F5]">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="leading-relaxed text-[#D4D4D8]">{children}</p>,
          ul: ({ children }) => (
            <ul className="list-disc space-y-2 pl-6 text-[#D4D4D8] marker:text-[#E10600]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal space-y-2 pl-6 text-[#D4D4D8] marker:font-bold marker:text-[#E10600]">
              {children}
            </ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-6 border-l-2 border-[#E10600] bg-[#121212] px-6 py-4 italic text-[#F5F5F5]">
              {children}
            </blockquote>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-[#F5F5F5]">{children}</strong>
          ),
          a: ({ href, children }) => {
            const safeHref =
              href && (href.startsWith("/") || href.startsWith("https://") || href.startsWith("http://"))
                ? href
                : "#";
            const isExternal = safeHref.startsWith("http");
            return (
              <a
                href={safeHref}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="font-medium text-[#E10600] underline underline-offset-4 hover:text-[#FF4742]"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
