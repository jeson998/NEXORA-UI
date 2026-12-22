import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cn } from '../utils/cn';
import { useDialogModal } from '../utils/useDialogModal';
import { AlertTriangleIcon, ChevronDownIcon, ChevronRightIcon, SearchIcon, XIcon } from '../icons/Icons';

export interface PermissionOperation {
  key: string;
  label: string;
  requires?: string;
  risk?: 'sensitive' | 'critical';
  riskLabel?: string;
}

export interface PermissionResource {
  id: string;
  name: string;
  ops: PermissionOperation[];
}

export interface PermissionModule {
  id: string;
  name: string;
  resources: PermissionResource[];
}

export interface PermissionMatrixProps {
  catalog: PermissionModule[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (keys: string[]) => void;
  title?: string;
  description?: string;
  readOnly?: boolean;
  className?: string;
}

function TriStateCheckbox({
  checked,
  indeterminate,
  disabled,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  indeterminate: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      disabled={disabled}
      aria-label={ariaLabel}
      onChange={(e) => onChange(e.target.checked)}
    />
  );
}

/**
 * 1:1 Faithful React + TypeScript implementation of NEXORA ManagementPermissionMatrix:
 * - 3-column table: Module (rowSpan + collapse + tri-state) | Resource (tri-state) | Operations (flex-wrap + risk badges)
 * - Live search filter + Expand/Collapse all + Match summary Select-All bar
 * - Auto-dependency prerequisite grant with `.mpm-note` notification
 * - Cascade removal confirmation `<dialog className="mpm-dialog" closedby="any">`
 * - Risk warning `.mpm-risk-note` & collapsible `<details>` technical key `<dl>`
 */
export function PermissionMatrix({
  catalog,
  value,
  defaultValue = [],
  onChange,
  title = '权限配置',
  description = '按「模块 → 资源 → 具体操作」勾选授予该角色的细粒度权限；取消基础查看权限时将自动检测并确认级联移除的依赖操作。',
  readOnly = false,
  className,
}: PermissionMatrixProps) {
  const [internalGrants, setInternalGrants] = useState<string[]>(defaultValue);
  const currentKeys = value !== undefined ? value : internalGrants;
  const grantSet = useMemo(() => new Set(currentKeys), [currentKeys]);

  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const [note, setNote] = useState<string | null>(null);
  const [pendingRemoval, setPendingRemoval] = useState<{
    allKeys: string[];
    directKeys: Set<string>;
    cascadeKeys: Set<string>;
  } | null>(null);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const dialogTitleId = useId();

  useDialogModal(dialogRef, Boolean(pendingRemoval), () => setPendingRemoval(null), true);

  const allOps = useMemo(
    () =>
      catalog.flatMap((m) =>
        m.resources.flatMap((r) => r.ops.map((o) => ({ ...o, moduleName: m.name, resourceName: r.name }))),
      ),
    [catalog],
  );

  const opByKey = useMemo(() => new Map(allOps.map((o) => [o.key, o])), [allOps]);

  const commitGrants = (nextSet: Set<string>) => {
    const arr = Array.from(nextSet);
    if (value === undefined) setInternalGrants(arr);
    onChange?.(arr);
  };

  const filteredCatalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return catalog;
    return catalog
      .map((m) => {
        const modHit = m.name.toLowerCase().includes(q);
        const resources = m.resources
          .map((r) => {
            const resHit = modHit || r.name.toLowerCase().includes(q);
            const ops = resHit
              ? r.ops
              : r.ops.filter(
                  (o) => o.label.toLowerCase().includes(q) || o.key.toLowerCase().includes(q),
                );
            return ops.length ? { ...r, ops } : null;
          })
          .filter((r): r is PermissionResource => r !== null);
        return resources.length ? { ...m, resources } : null;
      })
      .filter((m): m is PermissionModule => m !== null);
  }, [catalog, query]);

  const visibleOps = useMemo(
    () => filteredCatalog.flatMap((m) => m.resources.flatMap((r) => r.ops)),
    [filteredCatalog],
  );
  const visibleSelectedCount = visibleOps.filter((o) => grantSet.has(o.key)).length;

  const riskCount = useMemo(
    () => currentKeys.filter((k) => Boolean(opByKey.get(k)?.risk)).length,
    [currentKeys, opByKey],
  );

  const toggleKeys = (keys: string[], checked: boolean) => {
    if (readOnly) return;

    if (checked) {
      const next = new Set(grantSet);
      const autoAdded: string[] = [];

      const addWithPrereqs = (k: string) => {
        if (!next.has(k)) next.add(k);
        const req = opByKey.get(k)?.requires;
        if (req && !next.has(req)) {
          next.add(req);
          const reqLabel = opByKey.get(req)?.label ?? req;
          if (!autoAdded.includes(reqLabel)) autoAdded.push(reqLabel);
          addWithPrereqs(req);
        }
      };

      keys.forEach(addWithPrereqs);
      if (autoAdded.length > 0) {
        setNote(`已自动补齐 ${autoAdded.length} 项前置依赖权限：${autoAdded.join('、')}`);
      }
      commitGrants(next);
      return;
    }

    // Unchecking: detect transitive dependent operations that are currently granted
    const directSet = new Set(keys);
    const toRemove = new Set(keys);
    const cascadeSet = new Set<string>();

    let changed = true;
    while (changed) {
      changed = false;
      for (const op of allOps) {
        if (op.requires && toRemove.has(op.requires) && grantSet.has(op.key) && !toRemove.has(op.key)) {
          toRemove.add(op.key);
          cascadeSet.add(op.key);
          changed = true;
        }
      }
    }

    if (cascadeSet.size > 0) {
      setPendingRemoval({
        allKeys: Array.from(toRemove),
        directKeys: directSet,
        cascadeKeys: cascadeSet,
      });
      return;
    }

    const next = new Set(grantSet);
    keys.forEach((k) => next.delete(k));
    commitGrants(next);
  };

  const confirmCascadeRemoval = () => {
    if (!pendingRemoval) return;
    const next = new Set(grantSet);
    pendingRemoval.allKeys.forEach((k) => next.delete(k));
    setNote(`已级联移除 ${pendingRemoval.allKeys.length} 项权限（含依赖操作）`);
    setPendingRemoval(null);
    commitGrants(next);
  };

  const toggleCollapseModule = (modId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(modId)) next.delete(modId);
      else next.add(modId);
      return next;
    });
  };

  return (
    <section className={cn('management-permission-matrix', className)} aria-labelledby={titleId}>
      <header className="mpm-heading">
        <div>
          <h3 id={titleId}>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="mpm-total-pill">已选 {grantSet.size} 项权限</span>
      </header>

      <div className="mpm-toolbar">
        <label className="mpm-search">
          <SearchIcon size={17} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索模块、资源或具体操作（如：退款、发货、密钥）..."
          />
        </label>
        <button type="button" className="mpm-btn" onClick={() => setCollapsed(new Set())}>
          展开全部
        </button>
        <button
          type="button"
          className="mpm-btn"
          onClick={() => setCollapsed(new Set(catalog.map((m) => m.id)))}
        >
          收起全部
        </button>
      </div>

      {note ? (
        <div className="mpm-note" role="status">
          <span>{note}</span>
          <button
            type="button"
            className="mpm-btn"
            style={{ minHeight: 32, padding: '0 10px', fontSize: 12.5 }}
            onClick={() => setNote(null)}
          >
            知道了
          </button>
        </div>
      ) : null}

      <div className="mpm-selection-summary">
        <label className="mpm-choice">
          <TriStateCheckbox
            checked={visibleOps.length > 0 && visibleSelectedCount === visibleOps.length}
            indeterminate={visibleSelectedCount > 0 && visibleSelectedCount < visibleOps.length}
            disabled={readOnly || visibleOps.length === 0}
            ariaLabel="全选当前匹配项"
            onChange={(checked) => toggleKeys(visibleOps.map((o) => o.key), checked)}
          />
          <span>
            <strong>全选当前匹配项</strong>
            <small>可一键全选或清空所有可见权限</small>
          </span>
        </label>
        <p>共匹配 {visibleOps.length} 项权限</p>
      </div>

      <div className="mpm-table-wrap" tabIndex={0} role="region" aria-label="权限配置矩阵">
        <table className="mpm-table">
          <colgroup>
            <col className="mpm-module-col" />
            <col className="mpm-resource-col" />
            <col />
          </colgroup>
          <thead>
            <tr>
              <th>模块</th>
              <th>资源</th>
              <th>操作权限</th>
            </tr>
          </thead>
          <tbody>
            {filteredCatalog.length === 0 ? (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', color: 'var(--nx-muted)', padding: 28 }}>
                  无匹配的权限项
                </td>
              </tr>
            ) : (
              filteredCatalog.map((mod) => {
                const modOps = mod.resources.flatMap((r) => r.ops);
                const modSel = modOps.filter((o) => grantSet.has(o.key)).length;
                const isCollapsed = !query.trim() && collapsed.has(mod.id);

                if (isCollapsed) {
                  return (
                    <tr key={mod.id}>
                      <td className="mpm-module-cell">
                        <div className="mpm-module-content">
                          <button
                            type="button"
                            className="mpm-disclosure"
                            aria-label={`展开 ${mod.name}`}
                            aria-expanded={false}
                            onClick={() => toggleCollapseModule(mod.id)}
                          >
                            <ChevronRightIcon size={15} />
                          </button>
                          <label className="mpm-choice">
                            <TriStateCheckbox
                              checked={modOps.length > 0 && modSel === modOps.length}
                              indeterminate={modSel > 0 && modSel < modOps.length}
                              disabled={readOnly}
                              onChange={(checked) => toggleKeys(modOps.map((o) => o.key), checked)}
                            />
                            <span>
                              <strong>{mod.name}</strong>
                              <small>
                                已选 {modSel} / {modOps.length}
                              </small>
                            </span>
                          </label>
                        </div>
                      </td>
                      <td colSpan={2} className="mpm-collapsed">
                        已收起 {mod.resources.length} 个资源分组，共 {modOps.length} 项操作权限
                      </td>
                    </tr>
                  );
                }

                return mod.resources.map((res, rIdx) => {
                  const resSel = res.ops.filter((o) => grantSet.has(o.key)).length;
                  return (
                    <tr key={`${mod.id}-${res.id}`}>
                      {rIdx === 0 ? (
                        <td className="mpm-module-cell" rowSpan={mod.resources.length}>
                          <div className="mpm-module-content">
                            <button
                              type="button"
                              className="mpm-disclosure"
                              aria-label={`收起 ${mod.name}`}
                              aria-expanded={true}
                              onClick={() => toggleCollapseModule(mod.id)}
                            >
                              <ChevronDownIcon size={15} />
                            </button>
                            <label className="mpm-choice">
                              <TriStateCheckbox
                                checked={modOps.length > 0 && modSel === modOps.length}
                                indeterminate={modSel > 0 && modSel < modOps.length}
                                disabled={readOnly}
                                onChange={(checked) => toggleKeys(modOps.map((o) => o.key), checked)}
                              />
                              <span>
                                <strong>{mod.name}</strong>
                                <small>
                                  已选 {modSel} / {modOps.length}
                                </small>
                              </span>
                            </label>
                          </div>
                        </td>
                      ) : null}

                      <td className="mpm-resource-cell">
                        <label className="mpm-choice">
                          <TriStateCheckbox
                            checked={res.ops.length > 0 && resSel === res.ops.length}
                            indeterminate={resSel > 0 && resSel < res.ops.length}
                            disabled={readOnly}
                            onChange={(checked) => toggleKeys(res.ops.map((o) => o.key), checked)}
                          />
                          <span>
                            <strong>{res.name}</strong>
                            <small>
                              已选 {resSel} / {res.ops.length}
                            </small>
                          </span>
                        </label>
                      </td>

                      <td>
                        <div className="mpm-operations">
                          {res.ops.map((op) => (
                            <label key={op.key} className="mpm-choice mpm-operation">
                              <input
                                type="checkbox"
                                checked={grantSet.has(op.key)}
                                disabled={readOnly}
                                onChange={(e) => toggleKeys([op.key], e.target.checked)}
                              />
                              <span className="mpm-op-name">
                                <span>{op.label}</span>
                                {op.risk ? (
                                  <span className="mpm-risk" data-risk={op.risk}>
                                    {op.riskLabel ?? (op.risk === 'critical' ? '高危' : '敏感')}
                                  </span>
                                ) : null}
                              </span>
                            </label>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                });
              })
            )}
          </tbody>
        </table>
      </div>

      {riskCount > 0 ? (
        <div className="mpm-risk-note" role="alert">
          <AlertTriangleIcon size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            当前已勾选 {riskCount} 项敏感/高危权限，保存后该角色执行相关操作将自动触发审计日志与 MFA 复核。
          </span>
        </div>
      ) : null}

      <details className="mpm-tech-summary">
        <summary>查看已选权限的技术键对照（共 {grantSet.size} 项）</summary>
        <dl>
          {grantSet.size === 0 ? (
            <div>
              <dt>空</dt>
              <dd>尚未勾选任何权限</dd>
            </div>
          ) : (
            catalog.map((mod) => {
              const keys = mod.resources
                .flatMap((r) => r.ops)
                .filter((o) => grantSet.has(o.key))
                .map((o) => o.key);
              if (!keys.length) return null;
              return (
                <div key={mod.id}>
                  <dt>{mod.name}</dt>
                  <dd>
                    {keys.map((k) => (
                      <code key={k}>{k}</code>
                    ))}
                  </dd>
                </div>
              );
            })
          )}
        </dl>
      </details>

      {/* Cascade Removal Confirmation Dialog */}
      <dialog
        ref={dialogRef}
        className="mpm-dialog"
        aria-labelledby={dialogTitleId}
        {...({ closedby: 'any' } as Record<string, string>)}
      >
        <header>
          <div>
            <p>权限依赖校验 · 级联移除确认</p>
            <h2 id={dialogTitleId}>取消此基础权限将连带移除以下依赖操作</h2>
          </div>
          <button
            type="button"
            className="mpm-btn"
            style={{ minHeight: 36, padding: '0 10px', borderColor: 'transparent' }}
            onClick={() => setPendingRemoval(null)}
            aria-label="Close confirmation dialog"
          >
            <XIcon size={16} />
          </button>
        </header>
        <div className="mpm-dialog-body">
          <p style={{ margin: '0 0 8px', color: 'var(--nx-text-2)' }}>
            以下操作依赖你正在取消的前置权限，确认后将一并从当前草稿中取消勾选：
          </p>
          <ul>
            {pendingRemoval?.allKeys.map((k) => {
              const op = opByKey.get(k);
              const isDep = pendingRemoval.cascadeKeys.has(k);
              return (
                <li key={k}>
                  <div>
                    <strong>{op?.label ?? k}</strong>
                    <div className="nx-mono" style={{ fontSize: 12, color: 'var(--nx-muted)' }}>
                      {k}
                    </div>
                  </div>
                  {isDep ? (
                    <span className="mpm-risk">连带移除</span>
                  ) : (
                    <span style={{ fontSize: 12, color: 'var(--nx-muted)' }}>当前取消</span>
                  )}
                </li>
              );
            })}
          </ul>
          <p style={{ margin: '12px 0 0', fontSize: 12.5, color: 'var(--nx-muted)' }}>
            仅修改本地草稿，点击保存角色权限后才会正式生效。
          </p>
        </div>
        <footer>
          <button type="button" className="mpm-btn" onClick={() => setPendingRemoval(null)}>
            保留权限
          </button>
          <button type="button" className="mpm-btn mpm-btn-primary" onClick={confirmCascadeRemoval}>
            确认级联移除
          </button>
        </footer>
      </dialog>
    </section>
  );
}
