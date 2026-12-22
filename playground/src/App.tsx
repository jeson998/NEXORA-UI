import { useEffect, useState } from 'react';
import {
  ActionRail,
  AppShell,
  Badge,
  Button,
  CommandIcon,
  CommandPalette,
  CreditCardIcon,
  FileTextIcon,
  GlobeIcon,
  MoonIcon,
  PackageIcon,
  PriorityTaskCard,
  ShieldIcon,
  SidebarNav,
  SparklesIcon,
  StoreSwitcher,
  SubscriptionBanner,
  SunIcon,
  Topbar,
  type NexoraSkin,
  type NexoraTheme,
  useToast,
} from '../../src';
import {
  DataAndOverlaysSection,
  FormsAndNavigationSection,
  PopupsAndButtonsSection,
} from './sections/WebCoreShowcase';
import { AuthAndDomainSection, RbacMatrixSection } from './sections/WebDomainShowcase';
import { MobileShowcase } from './sections/MobileShowcase';

const SKINS: Array<{ id: NexoraSkin; label: string; dot: string }> = [
  { id: 'plum', label: 'Royal Plum', dot: '#4b2483' },
  { id: 'cobalt', label: 'Cobalt', dot: '#1d4ed8' },
  { id: 'emerald', label: 'Emerald', dot: '#116b51' },
  { id: 'amber', label: 'Amber', dot: '#a15207' },
  { id: 'slate', label: 'Slate', dot: '#273043' },
];

const STORES = [
  { id: 'aurora', name: 'AURORA 官网旗舰店', domain: 'aurora.example.com', plan: 'Pro' },
  { id: 'form01', name: 'FORM/01 独立站', domain: 'form01.example.com', plan: '多语种' },
  { id: 'concept', name: 'NEXORA 概念快闪店', domain: 'concept.example.com', plan: 'Growth', activeStatus: 'draft' as const },
];

export function App() {
  const { push } = useToast();
  const [theme, setTheme] = useState<NexoraTheme>('light');
  const [skin, setSkin] = useState<NexoraSkin>('plum');
  const [activeNav, setActiveNav] = useState('popups');
  const [collapsed, setCollapsed] = useState(false);
  const [storeId, setStoreId] = useState('aurora');
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <AppShell
      theme={theme}
      skin={skin}
      topbar={
        <Topbar
          brand={
            <>
              <span>NEXORA-UI</span>
              <Badge tone="accent" pill style={{ fontSize: 11 }}>v1.0.0</Badge>
            </>
          }
          left={
            <StoreSwitcher
              stores={STORES}
              activeStoreId={storeId}
              onSelect={(st) => {
                setStoreId(st.id);
                push(`已切换至：${st.name}`);
              }}
              onCreateStore={() => setActiveNav('mobile')}
            />
          }
          right={
            <>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--nx-chrome-surface)', padding: 4, borderRadius: 10, border: '1px solid var(--nx-chrome-border)' }}>
                {SKINS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSkin(s.id)}
                    title={`Skin: ${s.label}`}
                    style={{
                      appearance: 'none',
                      border: skin === s.id ? '1px solid #ffffff' : '1px solid transparent',
                      background: skin === s.id ? 'rgba(255,255,255,0.12)' : 'transparent',
                      color: '#f6f4f9',
                      borderRadius: 7,
                      padding: '4px 9px',
                      fontSize: 12,
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ width: 9, height: 9, borderRadius: '50%', background: s.dot }} />
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="nx-top-btn" onClick={() => setCmdOpen(true)}>
                <CommandIcon size={14} />
                <span>⌘K</span>
              </button>
              <button
                type="button"
                className="nx-top-btn"
                onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              >
                {theme === 'light' ? <MoonIcon size={14} /> : <SunIcon size={14} />}
                <span>{theme === 'light' ? 'Dark Studio' : 'Light Porcelain'}</span>
              </button>
            </>
          }
        />
      }
      banner={
        <SubscriptionBanner
          dismissible
          message={
            <>
              <strong>NEXORA-UI v1.0.0 Open Source</strong> · 同格局 × 一品一格：实时切换顶部 5 套品牌皮肤与明暗主题，零原生 &lt;select&gt;。
            </>
          }
        />
      }
      sidebar={
        <SidebarNav
          collapsible
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((v) => !v)}
          activeId={activeNav}
          onSelect={setActiveNav}
          sections={[
            {
              title: 'Web Admin (Spacious)',
              items: [
                { id: 'popups', label: '按钮与精雕弹出控件', icon: <SparklesIcon size={16} />, badge: 7 },
                { id: 'forms', label: '表单控件与导航', icon: <FileTextIcon size={16} />, badge: 15 },
                { id: 'data', label: '数据表、抽屉与状态', icon: <PackageIcon size={16} />, badge: 18 },
                { id: 'rbac', label: 'RBAC 权限矩阵 (1:1)', icon: <ShieldIcon size={16} />, badge: 'v4' },
                { id: 'domain', label: '鉴权、支付与业务套件', icon: <CreditCardIcon size={16} />, badge: 15 },
              ],
            },
            {
              title: 'Editorial Mobile',
              items: [
                { id: 'mobile', label: '移动端真机组件库', icon: <GlobeIcon size={16} />, badge: 25 },
              ],
            },
          ]}
        />
      }
      actionRail={
        activeNav !== 'mobile' ? (
          <ActionRail
            floating
            title="L2 悬浮行动栏"
            subtitle="Soft Royal Wash · 360px Copilot Rail"
          >
            <PriorityTaskCard
              title="当前皮肤令牌"
              description={`Theme: ${theme} · Skin: ${skin}`}
            />
            <div className="nx-card" style={{ padding: 16, fontSize: 13 }}>
              <strong style={{ display: 'block', marginBottom: 6 }}>双形态消费方式</strong>
              <p style={{ margin: '0 0 10px', color: 'var(--nx-muted)' }}>
                既可直接引入 React + TS 组件，也可仅引入 <code>tokens.css</code> + <code>styles.css</code> 在 Vue / HTML 中使用。
              </p>
              <Button size="sm" variant="primary" style={{ width: '100%' }} onClick={() => setActiveNav('mobile')}>
                查看移动端真机规范
              </Button>
            </div>
          </ActionRail>
        ) : undefined
      }
    >
      {activeNav === 'popups' ? <PopupsAndButtonsSection /> : null}
      {activeNav === 'forms' ? <FormsAndNavigationSection /> : null}
      {activeNav === 'data' ? <DataAndOverlaysSection /> : null}
      {activeNav === 'rbac' ? <RbacMatrixSection /> : null}
      {activeNav === 'domain' ? <AuthAndDomainSection /> : null}
      {activeNav === 'mobile' ? <MobileShowcase skin={skin} /> : null}

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        items={[
          { id: 'c1', label: '前往：按钮与精雕弹出控件（Select / DateRange）', group: 'Web', onSelect: () => setActiveNav('popups') },
          { id: 'c2', label: '前往：表单控件与导航', group: 'Web', onSelect: () => setActiveNav('forms') },
          { id: 'c3', label: '前往：数据表格与 720px 右侧详情抽屉', group: 'Web', onSelect: () => setActiveNav('data') },
          { id: 'c4', label: '前往：1:1 RBAC 权限矩阵（级联移除确认）', group: 'RBAC', onSelect: () => setActiveNav('rbac') },
          { id: 'c5', label: '前往：鉴权、支付二维码与安全扫描套件', group: 'Domain', onSelect: () => setActiveNav('domain') },
          { id: 'c6', label: '前往：Editorial Mobile 原生移动端组件库', group: 'Mobile', onSelect: () => setActiveNav('mobile') },
        ]}
      />
    </AppShell>
  );
}
