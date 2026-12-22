import { useState } from 'react';
import { Button, CheckIcon, CopyIcon } from '../../../src';

export function CodeBlock({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      style={{
        borderRadius: 14,
        overflow: 'hidden',
        border: '1px solid var(--nx-chrome-border)',
        background: 'var(--nx-chrome-bg)',
        color: '#ebe6f5',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 14px',
          borderBottom: '1px solid var(--nx-chrome-border)',
          fontSize: 12,
          color: 'var(--nx-chrome-muted)',
        }}
      >
        <span className="nx-mono">{title}</span>
        <Button
          size="sm"
          variant="ghost"
          style={{ color: '#ebe6f5', height: 28 }}
          leftIcon={copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          onClick={handleCopy}
        >
          {copied ? '已复制' : '复制代码'}
        </Button>
      </div>
      <pre
        className="nx-mono"
        style={{
          margin: 0,
          padding: '14px 16px',
          fontSize: 12.5,
          lineHeight: 1.6,
          overflowX: 'auto',
          color: '#e5dff5',
        }}
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
