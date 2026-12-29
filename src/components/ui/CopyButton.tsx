import { useState } from 'react';

interface Props {
  text: string;
  label?: string;
  className?: string;
}

export function CopyButton({ text, label = 'Copy', className }: Props) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className={className ?? 'btn btn-sm'}
      aria-live="polite"
    >
      {copied ? 'Copied' : label}
    </button>
  );
}
