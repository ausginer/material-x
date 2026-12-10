import type { JSX } from 'react';
import { InlineMarkdown } from './InlineMarkdown.tsx';

export function SummaryOrWarning({
  summary,
  tag,
}: Readonly<{
  summary: string | undefined;
  tag: string;
}>): JSX.Element {
  if (summary) {
    return (
      <p>
        <InlineMarkdown text={summary} />
      </p>
    );
  }

  return (
    <blockquote>
      Could not find summary for <code>{tag}</code> in{' '}
      <code>custom-elements.json</code>. Run <code>aube run build:cem</code> and
      rebuild docs.
    </blockquote>
  );
}
