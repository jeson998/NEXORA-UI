import React, { useMemo, useRef, useState } from 'react';
import { cn } from '../utils/cn';
import {
  ChevronDownIcon,
  ChevronRightIcon,
  LockIcon,
  RefreshIcon,
  UploadIcon,
  XIcon,
} from '../icons/Icons';
import { Button } from './buttons';
import { Badge, Card, StatusDotBadge } from './data-display';
import { Modal } from './overlays';
import type { SemanticTone } from './types';

/* ==========================================================================
   1. KeyValueJsonEditor (Visual KV <-> Raw JSON)
   ========================================================================== */
export interface KeyValuePair {
  id: string;
  key: string;
  value: string;
}

export interface KeyValueJsonEditorProps {
  title?: string;
  value?: Record<string, string>;
  defaultValue?: Record<string, string>;
  onChange?: (record: Record<string, string>) => void;
  className?: string;
}

function recordToPairs(rec: Record<string, string>): KeyValuePair[] {
  return Object.entries(rec).map(([key, value], idx) => ({
    id: `kv-${idx}-${key}`,
    key,
    value,
  }));
}

function pairsToRecord(pairs: KeyValuePair[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of pairs) {
    if (p.key.trim()) out[p.key.trim()] = p.value;
  }
  return out;
}

export function KeyValueJsonEditor({
  title = 'KV / JSON 配置编辑器',
  value,
  defaultValue = { WEBHOOK_SECRET: 'whsec_demo_9281f', DEFAULT_CURRENCY: 'CNY' },
  onChange,
  className,
}: KeyValueJsonEditorProps) {
  const [pairs, setPairs] = useState<KeyValuePair[]>(() => recordToPairs(value ?? defaultValue));
  const [rawMode, setRawMode] = useState(false);
  const [rawText, setRawText] = useState(() => JSON.stringify(value ?? defaultValue, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  const syncPairs = (next: KeyValuePair[]) => {
    setPairs(next);
    const rec = pairsToRecord(next);
    setRawText(JSON.stringify(rec, null, 2));
    setJsonError(null);
    onChange?.(rec);
  };

  const toggleMode = () => {
    if (rawMode) {
      try {
        const parsed = JSON.parse(rawText) as Record<string, unknown>;
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          setJsonError('JSON 根节点必须是键值对对象');
          return;
        }
        const normalized: Record<string, string> = {};
        Object.entries(parsed).forEach(([k, v]) => {
          normalized[k] = String(v ?? '');
        });
        setPairs(recordToPairs(normalized));
        setJsonError(null);
        onChange?.(normalized);
        setRawMode(false);
      } catch {
        setJsonError('JSON 格式解析失败，请检查引号或逗号');
      }
    } else {
      setRawText(JSON.stringify(pairsToRecord(pairs), null, 2));
      setJsonError(null);
      setRawMode(true);
    }
  };

  return (
    <Card
      title={title}
      extra={
        <Button size="sm" variant="soft" onClick={toggleMode}>
          {rawMode ? '切可视表单' : '切 Raw JSON'}
        </Button>
      }
      className={className}
    >
      {rawMode ? (
        <div className="nx-field">
          <textarea
            className="nx-textarea nx-mono"
            rows={6}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              setJsonError(null);
            }}
            style={{ fontSize: 12.5 }}
          />
          {jsonError ? <span className="nx-error-text">{jsonError}</span> : null}
        </div>
      ) : (
        <div>
          {pairs.map((pair, idx) => (
            <div key={pair.id} className="nx-kv-row">
              <input
                className="nx-input"
                style={{ minHeight: 38 }}
                value={pair.key}
                placeholder="KEY"
                aria-label={`Key ${idx + 1}`}
                onChange={(e) => {
                  const next = pairs.map((p) => (p.id === pair.id ? { ...p, key: e.target.value } : p));
                  syncPairs(next);
                }}
              />
              <input
                className="nx-input"
                style={{ minHeight: 38 }}
                value={pair.value}
                placeholder="VALUE"
                aria-label={`Value ${idx + 1}`}
                onChange={(e) => {
                  const next = pairs.map((p) => (p.id === pair.id ? { ...p, value: e.target.value } : p));
                  syncPairs(next);
                }}
              />
              <Button
                size="sm"
                variant="danger"
                aria-label={`Remove ${pair.key || 'row'}`}
                onClick={() => syncPairs(pairs.filter((p) => p.id !== pair.id))}
              >
                <XIcon size={14} />
              </Button>
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            style={{ borderStyle: 'dashed', color: 'var(--nx-accent-500)' }}
            onClick={() => syncPairs([...pairs, { id: `kv-${Date.now()}`, key: '', value: '' }])}
          >
            + 新增配置项
          </Button>
        </div>
      )}
    </Card>
  );
}

/* ==========================================================================
   2. FileDropzone & GlobalUploadTray
   ========================================================================== */
export interface FileDropzoneProps {
  title?: string;
  hint?: string;
  accept?: string;
  multiple?: boolean;
  onFiles?: (files: File[]) => void;
  className?: string;
}

export function FileDropzone({
  title = '点击或拖拽上传商品高清图 / 视频素材',
  hint = '支持 PNG / WebP / MP4，自动触发色彩管理与 CDN 分发',
  accept,
  multiple = true,
  onFiles,
  className,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      className={cn('nx-dropzone', dragging && 'is-drag', className)}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length) onFiles?.(files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        style={{ display: 'none' }}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) onFiles?.(files);
          e.target.value = '';
        }}
      />
      <div style={{ display: 'inline-flex', color: 'var(--nx-accent-500)', marginBottom: 6 }}>
        <UploadIcon size={22} />
      </div>
      <div style={{ fontWeight: 700, color: 'var(--nx-accent-500)', marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: 'var(--nx-muted)' }}>{hint}</div>
    </div>
  );
}

export interface UploadTaskItem {
  id: string;
  filename: string;
  progress: number; // 0..100
  status?: 'uploading' | 'done' | 'error';
}

export interface GlobalUploadTrayProps {
  visible?: boolean;
  tasks: UploadTaskItem[];
  title?: string;
  defaultMinimized?: boolean;
  onClose?: () => void;
  className?: string;
}

export function GlobalUploadTray({
  visible = true,
  tasks,
  title,
  defaultMinimized = false,
  onClose,
  className,
}: GlobalUploadTrayProps) {
  const [minimized, setMinimized] = useState(defaultMinimized);
  if (!visible) return null;

  return (
    <div className={cn('nx-upload-tray', className)} role="region" aria-label="Global upload queue">
      <div className="nx-upload-tray-head" onClick={() => setMinimized((v) => !v)}>
        <span>{title ?? `全局上传托盘 · ${tasks.length} 个媒体任务`}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          {minimized ? <ChevronRightIcon size={15} /> : <ChevronDownIcon size={15} />}
          {onClose ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              aria-label="Close upload tray"
              style={{ border: 'none', background: 'none', color: '#fff', cursor: 'pointer', display: 'inline-flex', padding: 0 }}
            >
              <XIcon size={14} />
            </button>
          ) : null}
        </span>
      </div>
      {!minimized ? (
        <div className="nx-upload-tray-body">
          {tasks.map((task) => {
            const done = task.status === 'done' || task.progress >= 100;
            return (
              <div key={task.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {task.filename}
                  </span>
                  <strong
                    className="nx-tabular"
                    style={{
                      color:
                        task.status === 'error'
                          ? 'var(--nx-danger)'
                          : done
                          ? 'var(--nx-success)'
                          : 'var(--nx-accent-500)',
                    }}
                  >
                    {task.status === 'error' ? '失败' : done ? '已完成' : `${task.progress}%`}
                  </strong>
                </div>
                <div className="nx-prog-track" style={{ height: 6 }}>
                  <div className="nx-prog-fill" style={{ width: `${Math.min(100, Math.max(0, task.progress))}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/* ==========================================================================
   3. QrPayCard (Crisp SVG QR + Polling State)
   ========================================================================== */
export interface QrPayCardProps {
  title?: string;
  amount: string;
  description?: string;
  payUrl?: string;
  status?: 'polling' | 'paid' | 'expired';
  statusText?: string;
  onRefresh?: () => void;
  onCopyUrl?: (url: string) => void;
  className?: string;
}

export function QrPayCard({
  title = '请使用扫码完成套餐续费',
  amount,
  description = 'NEXORA Pro 年度续费',
  payUrl = 'https://pay.example.com/qr/demo-928401',
  status = 'polling',
  statusText,
  onRefresh,
  onCopyUrl,
  className,
}: QrPayCardProps) {
  const tone: SemanticTone = status === 'paid' ? 'success' : status === 'expired' ? 'danger' : 'success';
  const defaultStatusText =
    status === 'paid'
      ? '支付已确认到账'
      : status === 'expired'
      ? '二维码已过期，请刷新'
      : '每 4 秒自动轮询支付状态中...';

  return (
    <div className={cn('nx-qr-card', className)}>
      <strong style={{ fontSize: 15.5 }}>{title}</strong>
      <div style={{ fontSize: 12.5, color: 'var(--nx-muted)' }}>
        {description} · <strong className="nx-tabular" style={{ color: 'var(--nx-text)' }}>{amount}</strong>
      </div>
      <div className="nx-qr-frame">
        <svg width="144" height="144" viewBox="0 0 21 21" shapeRendering="crispEdges" role="img" aria-label="Payment QR Code">
          <rect width="21" height="21" fill="#ffffff" />
          <path
            d="M1 1h7v7H1zM2 2v5h5V2zM3 3h3v3H3zM13 1h7v7h-7zM14 2v5h5V2zM15 3h3v3h-3zM1 13h7v7H1zM2 14v5h5v-5zM3 15h3v3H3z"
            fill="#14101b"
          />
          <path
            d="M9 2h2v2H9zM9 6h1v3H9zM11 5h1v4h-1zM2 10h3v1H2zM7 10h4v2H7zM13 10h2v2h-2zM17 9h3v2h-3zM10 14h2v2h-2zM14 13h3v2h-3zM18 14h2v3h-2zM11 18h4v2h-4zM16 18h3v2h-3z"
            fill="var(--nx-accent-500, #4b2483)"
          />
        </svg>
      </div>
      <StatusDotBadge tone={tone}>{statusText ?? defaultStatusText}</StatusDotBadge>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Button
          size="sm"
          variant="soft"
          onClick={() => {
            if (typeof navigator !== 'undefined' && navigator.clipboard) {
              navigator.clipboard.writeText(payUrl).catch(() => {});
            }
            onCopyUrl?.(payUrl);
          }}
        >
          复制支付链接
        </Button>
        {onRefresh ? (
          <Button size="sm" variant="outline" leftIcon={<RefreshIcon size={13} />} onClick={onRefresh}>
            手动刷新
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/* ==========================================================================
   4. WriteOnlySecretField (Zero-Echo AES-256-GCM Pattern: 已配置 · vN)
   ========================================================================== */
export interface WriteOnlySecretFieldProps {
  label: string;
  configured?: boolean;
  version?: number;
  value?: string;
  onChange?: (next: string) => void;
  placeholder?: string;
  hint?: string;
  className?: string;
}

export function WriteOnlySecretField({
  label,
  configured = true,
  version = 3,
  value,
  onChange,
  placeholder,
  hint = '零明文回显策略：留空保存将保留服务端已密封凭据版本。',
  className,
}: WriteOnlySecretFieldProps) {
  const [internal, setInternal] = useState('');
  const val = value !== undefined ? value : internal;

  return (
    <div className={cn('nx-field', className)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <label className="nx-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <LockIcon size={13} />
          <span>{label}</span>
        </label>
        {configured ? (
          <Badge tone="success" pill>
            已配置 · v{version}
          </Badge>
        ) : (
          <Badge tone="neutral" pill>
            未配置
          </Badge>
        )}
      </div>
      <input
        type="password"
        autoComplete="new-password"
        className="nx-input"
        value={val}
        placeholder={
          placeholder ??
          (configured ? `留空保持已密封 v${version} 不变，输入新值将轮换至 v${version + 1}` : '输入加密凭据')
        }
        onChange={(e) => {
          if (value === undefined) setInternal(e.target.value);
          onChange?.(e.target.value);
        }}
      />
      {hint ? <span className="nx-hint">{hint}</span> : null}
    </div>
  );
}

/* ==========================================================================
   5. QuotaProgressBar & BillingPlanCard
   ========================================================================== */
export interface QuotaProgressBarProps {
  label: string;
  used: number;
  limit: number;
  unit?: string;
  className?: string;
}

export function QuotaProgressBar({ label, used, limit, unit = '次', className }: QuotaProgressBarProps) {
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div className={className}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
        <span>{label}</span>
        <strong className="nx-tabular">
          {used.toLocaleString()} / {limit.toLocaleString()} {unit}
        </strong>
      </div>
      <div className="nx-prog-track">
        <div className="nx-prog-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export interface BillingPlanCardProps {
  name: string;
  badge?: string;
  price: string;
  period?: string;
  description: string;
  featured?: boolean;
  quota?: { label: string; used: number; limit: number; unit?: string };
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function BillingPlanCard({
  name,
  badge,
  price,
  period = '/ 月',
  description,
  featured = false,
  quota,
  actionLabel = '选择方案',
  onAction,
  className,
}: BillingPlanCardProps) {
  return (
    <div className={cn('nx-plan', featured && 'is-featured', className)}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
        <strong style={{ fontSize: 16 }}>{name}</strong>
        {badge ? <Badge tone={featured ? 'accent' : 'neutral'}>{badge}</Badge> : null}
      </div>
      <div
        className="nx-tabular"
        style={{ fontSize: 30, fontWeight: 800, color: featured ? 'var(--nx-accent-500)' : 'var(--nx-text)' }}
      >
        {price}{' '}
        <small style={{ fontSize: 13, fontWeight: 500, color: 'var(--nx-muted)' }}>{period}</small>
      </div>
      <div style={{ fontSize: 13, color: 'var(--nx-text-2)' }}>{description}</div>
      {quota ? <QuotaProgressBar {...quota} /> : null}
      <Button variant={featured ? 'primary' : 'outline'} onClick={onAction}>
        {actionLabel}
      </Button>
    </div>
  );
}

/* ==========================================================================
   6. SecurityScanCard
   ========================================================================== */
export interface SecurityScanItem {
  id: string;
  label: string;
  result: string;
  status: 'pass' | 'warn' | 'fail';
}

export interface SecurityScanCardProps {
  title?: string;
  items: SecurityScanItem[];
  className?: string;
}

export function SecurityScanCard({
  title = '应用安全扫描报告',
  items,
  className,
}: SecurityScanCardProps) {
  const warnCount = useMemo(() => items.filter((i) => i.status !== 'pass').length, [items]);
  return (
    <Card
      title={title}
      extra={
        <StatusDotBadge tone={warnCount > 0 ? 'warning' : 'success'}>
          {warnCount > 0 ? `${warnCount} 项警告` : '全部通过'}
        </StatusDotBadge>
      }
      className={className}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '9px 12px',
              borderRadius: 9,
              background:
                item.status === 'fail'
                  ? 'var(--nx-danger-bg)'
                  : item.status === 'warn'
                  ? 'var(--nx-warning-bg)'
                  : 'var(--nx-surface-subtle)',
              color:
                item.status === 'fail'
                  ? 'var(--nx-danger)'
                  : item.status === 'warn'
                  ? 'var(--nx-warning)'
                  : 'var(--nx-text)',
            }}
          >
            <strong>{item.label}</strong>
            <Badge
              tone={item.status === 'pass' ? 'success' : item.status === 'warn' ? 'warning' : 'danger'}
            >
              {item.result}
            </Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ==========================================================================
   7. ReviewRoundCard
   ========================================================================== */
export interface ReviewRoundCardProps {
  round: number;
  statusLabel?: string;
  reason: React.ReactNode;
  placeholder?: string;
  submitLabel?: string;
  onSubmitResponse?: (response: string) => void;
  className?: string;
}

export function ReviewRoundCard({
  round,
  statusLabel = '待整改',
  reason,
  placeholder = '填写开发者整改回复说明...',
  submitLabel = '提交整改复审',
  onSubmitResponse,
  className,
}: ReviewRoundCardProps) {
  const [reply, setReply] = useState('');
  return (
    <Card
      title={`审核驳回与申诉轮次（Round #${round}）`}
      extra={<StatusDotBadge tone="danger">{statusLabel}</StatusDotBadge>}
      className={className}
    >
      <div
        style={{
          padding: '11px 13px',
          borderRadius: 10,
          border: '1px solid rgba(167,43,36,0.25)',
          background: 'var(--nx-danger-bg)',
          color: 'var(--nx-danger)',
          fontSize: 12.5,
          marginBottom: 12,
        }}
      >
        <strong>驳回理由：</strong>
        {reason}
      </div>
      <textarea
        className="nx-textarea"
        rows={2}
        value={reply}
        placeholder={placeholder}
        onChange={(e) => setReply(e.target.value)}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            onSubmitResponse?.(reply);
            setReply('');
          }}
        >
          {submitLabel}
        </Button>
      </div>
    </Card>
  );
}

/* ==========================================================================
   8. TranslationProgressMatrix
   ========================================================================== */
export interface TranslationLocaleProgress {
  locale: string;
  label: string;
  percent: number;
  note?: string;
}

export interface TranslationProgressMatrixProps {
  title?: string;
  locales: TranslationLocaleProgress[];
  className?: string;
}

export function TranslationProgressMatrix({
  title = '商品多语种翻译覆盖率',
  locales,
  className,
}: TranslationProgressMatrixProps) {
  return (
    <Card title={title} className={className}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 13 }}>
        {locales.map((loc) => (
          <div key={loc.locale}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <strong>{loc.label}</strong>
              <span className="nx-tabular" style={{ color: 'var(--nx-muted)' }}>
                {loc.percent}%{loc.note ? ` · ${loc.note}` : ''}
              </span>
            </div>
            <div className="nx-prog-track">
              <div className="nx-prog-fill" style={{ width: `${Math.min(100, Math.max(0, loc.percent))}%` }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ==========================================================================
   9. VersionHistoryList
   ========================================================================== */
export interface SiteVersionItem {
  version: string;
  summary: string;
  publishedAt: string;
  live?: boolean;
}

export interface VersionHistoryListProps {
  title?: string;
  versions: SiteVersionItem[];
  onVisit?: (item: SiteVersionItem) => void;
  onRollback?: (item: SiteVersionItem) => void;
  className?: string;
}

export function VersionHistoryList({
  title = '独立站发布版本与一键回滚',
  versions,
  onVisit,
  onRollback,
  className,
}: VersionHistoryListProps) {
  return (
    <Card title={title} className={className}>
      <div className="nx-table-wrap">
        <table className="nx-table">
          <thead>
            <tr>
              <th>版本号</th>
              <th>构建摘要</th>
              <th>发布时间</th>
              <th>状态</th>
              <th style={{ textAlign: 'right' }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {versions.map((v) => (
              <tr key={v.version}>
                <td>
                  <code>{v.version}</code>
                </td>
                <td>{v.summary}</td>
                <td className="nx-tabular">{v.publishedAt}</td>
                <td>
                  {v.live ? (
                    <StatusDotBadge tone="success">生产生效中</StatusDotBadge>
                  ) : (
                    <Badge tone="neutral">历史快照</Badge>
                  )}
                </td>
                <td style={{ textAlign: 'right' }}>
                  {v.live ? (
                    <Button size="sm" variant="outline" onClick={() => onVisit?.(v)}>
                      访问站点
                    </Button>
                  ) : (
                    <Button size="sm" variant="soft" onClick={() => onRollback?.(v)}>
                      一键回滚
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

/* ==========================================================================
   10. DangerZoneCard (Type-to-Unlock Confirmation)
   ========================================================================== */
export interface DangerZoneCardProps {
  title?: string;
  description: string;
  actionLabel: string;
  confirmKeyword: string;
  confirmTitle?: string;
  onConfirm: () => void;
  className?: string;
}

export function DangerZoneCard({
  title = '高危操作区（Danger Zone）',
  description,
  actionLabel,
  confirmKeyword,
  confirmTitle = '确认执行不可逆高危操作？',
  onConfirm,
  className,
}: DangerZoneCardProps) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const unlocked = typed.trim() === confirmKeyword;

  return (
    <>
      <div className={cn('nx-danger-zone', className)}>
        <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700, color: 'var(--nx-danger)' }}>
          {title}
        </h3>
        <p style={{ margin: '0 0 14px', fontSize: 13.5, color: 'var(--nx-text-2)' }}>{description}</p>
        <Button
          variant="danger"
          onClick={() => {
            setTyped('');
            setOpen(true);
          }}
        >
          {actionLabel}
        </Button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={<span style={{ color: 'var(--nx-danger)' }}>{confirmTitle}</span>}
        footer={
          <>
            <Button variant="outline" onClick={() => setOpen(false)}>
              取消
            </Button>
            <Button
              variant="danger"
              disabled={!unlocked}
              onClick={() => {
                setOpen(false);
                onConfirm();
              }}
            >
              确认执行
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--nx-muted)' }}>
          此操作不可撤销。请输入标识 <strong style={{ color: 'var(--nx-text)' }}>{confirmKeyword}</strong>{' '}
          以解锁确认按钮。
        </p>
        <input
          className="nx-input"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder={`输入 ${confirmKeyword} 确认`}
        />
      </Modal>
    </>
  );
}
