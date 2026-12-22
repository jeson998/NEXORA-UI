import React, { useState } from 'react';
import {
  BellIcon,
  ChevronLeftIcon,
  ChevronsUpDownIcon,
  CreditCardIcon,
  FileTextIcon,
  GridIcon,
  ImageIcon,
  LogOutIcon,
  MenuIcon,
  PlusIcon,
  ShieldIcon,
  SparklesIcon,
  StoreIcon,
  UserIcon,
} from '../icons/Icons';
import {
  MobileActionSheet,
  MobileBottomSheet,
  MobileFloatingDock,
  MobileHairlineList,
  MobileHairlineRow,
  MobileShell,
  MobileSwitch,
} from './primitives';
import { MobileStoreSwitcher, type MobileStoreItem } from './auth-store';

/* 1. MobileProfileHub (62px Monogram + Single L2 Lavender Focus Card + 60px Open-Hairline Rows) */
export interface MobileProfileHubProps {
  monogram?: string;
  name?: string;
  subtitle?: string;
  stores?: MobileStoreItem[];
  onNavigateSecurity?: () => void;
  onLogout?: () => void;
}

const DEFAULT_MOBILE_STORES: MobileStoreItem[] = [
  { id: 'aurora', name: 'AURORA 旗舰店', meta: 'Pro 旗舰版 · 今日成交 ¥ 48,260' },
  { id: 'form01', name: 'FORM/01 独立站', meta: '跨境多语种 · 今日成交 $ 6,840', tag: '切换' },
  { id: 'concept', name: 'NEXORA 概念快闪店', meta: '草稿待发布 · Growth 版', tag: '草稿' },
];

export function MobileProfileHub({
  monogram = '陈',
  name = '陈主理人',
  subtitle = 'Owner · founder@example.com',
  stores = DEFAULT_MOBILE_STORES,
  onNavigateSecurity,
  onLogout,
}: MobileProfileHubProps) {
  const [activeStoreId, setActiveStoreId] = useState(stores[0]?.id ?? 'aurora');
  const [dockTab, setDockTab] = useState('profile');
  const [storeOpen, setStoreOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const activeStore = stores.find((s) => s.id === activeStoreId) ?? stores[0];
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1900);
  };

  return (
    <MobileShell
      toast={toast}
      dock={
        <MobileFloatingDock
          activeId={dockTab}
          onSelect={(id) => {
            setDockTab(id);
            if (id !== 'profile') flash(`已切换至：${id}`);
          }}
          items={[
            { id: 'store', label: '店铺', icon: <StoreIcon size={18} /> },
            { id: 'orders', label: '订单', icon: <FileTextIcon size={18} /> },
            { id: 'studio', label: 'Studio', icon: <SparklesIcon size={18} /> },
            { id: 'profile', label: '我的', icon: <UserIcon size={18} /> },
          ]}
        />
      }
      overlays={
        <>
          <MobileStoreSwitcher
            open={storeOpen}
            onClose={() => setStoreOpen(false)}
            stores={stores}
            activeStoreId={activeStoreId}
            onSelect={(st) => {
              setActiveStoreId(st.id);
              flash(`已切换至：${st.name}`);
            }}
            onCreateStore={() => flash('进入极简开店向导')}
          />

          <MobileBottomSheet
            open={privacyOpen}
            onClose={() => setPrivacyOpen(false)}
            title="隐私、协议与本地存储"
          >
            <MobileHairlineList>
              <MobileHairlineRow
                label="服务协议与合规声明"
                value="v2026.12"
                chevron
                onClick={() => {
                  setPrivacyOpen(false);
                  flash('已打开服务协议');
                }}
              />
              <MobileHairlineRow
                label="隐私与数据保护政策"
                value="查看"
                chevron
                onClick={() => {
                  setPrivacyOpen(false);
                  flash('已打开隐私政策');
                }}
              />
              <MobileHairlineRow
                label="导出我的全部经营数据"
                value="JSON"
                chevron
                onClick={() => {
                  setPrivacyOpen(false);
                  flash('正在打包导出数据副本');
                }}
              />
              <MobileHairlineRow
                label="清除本地缓存"
                value="18.4 MB"
                chevron
                onClick={() => {
                  setPrivacyOpen(false);
                  flash('已清理 18.4 MB 缓存');
                }}
              />
            </MobileHairlineList>
          </MobileBottomSheet>

          <MobileActionSheet
            open={logoutOpen}
            onClose={() => setLogoutOpen(false)}
            actions={[
              {
                id: 'switch',
                label: '切换其他店主账号',
                onSelect: () => flash('打开店主多账号切换列表'),
              },
              {
                id: 'logout',
                label: '退出当前登录',
                danger: true,
                onSelect: () => {
                  onLogout?.();
                  flash('已安全退出登录');
                },
              },
            ]}
          />
        </>
      }
    >
      {/* Generous Editorial Identity Header (62px monogram) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 15, marginBottom: 24, paddingTop: 6 }}>
        <div
          style={{
            width: 62,
            height: 62,
            borderRadius: '50%',
            background: '#14101b',
            color: '#ffffff',
            fontSize: 22,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {monogram}
        </div>
        <div>
          <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.025em' }}>
            {name}
          </h1>
          <div style={{ fontSize: 13, color: 'var(--nxm-muted)' }}>{subtitle}</div>
        </div>
      </div>

      {/* MAX ONE L2 Lavender Focus Card (Multi-Store Hub) */}
      <button
        type="button"
        className="nxm-focus-card"
        style={{ marginBottom: 20 }}
        onClick={() => setStoreOpen(true)}
      >
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '0.08em', color: 'var(--nx-accent-500)', marginBottom: 5 }}>
            当前经营店铺 · 共 {stores.length} 间
          </div>
          <div style={{ fontSize: 19, fontWeight: 800, marginBottom: 3 }}>{activeStore?.name}</div>
          <div style={{ fontSize: 12.5, color: 'var(--nxm-muted)' }}>{activeStore?.meta}</div>
        </div>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: '#ffffff',
            color: 'var(--nx-accent-500)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(75,36,131,0.1)',
          }}
        >
          <ChevronsUpDownIcon size={17} />
        </div>
      </button>

      {/* Open-Hairline 60px Architectural Menu */}
      <MobileHairlineList>
        <MobileHairlineRow
          icon={<UserIcon size={20} />}
          label="账号信息与安全"
          value="MFA 已开"
          chevron
          onClick={() => {
            onNavigateSecurity?.();
            flash('进入账号与安全');
          }}
        />
        <MobileHairlineRow
          icon={<CreditCardIcon size={20} />}
          label="套餐订阅与收款"
          value={<strong style={{ color: 'var(--nx-accent-500)' }}>Pro</strong>}
          chevron
          onClick={() => flash('查看套餐订阅与账单')}
        />
        <MobileHairlineRow
          icon={<BellIcon size={20} />}
          label="消息与通知偏好"
          chevron
          onClick={() => flash('已打开实时订单推送偏好')}
        />
        <MobileHairlineRow
          icon={<ShieldIcon size={20} />}
          label="隐私、协议与缓存"
          value="v1.0.0"
          chevron
          onClick={() => setPrivacyOpen(true)}
        />
        <MobileHairlineRow
          icon={<LogOutIcon size={20} />}
          label="切换账号或退出"
          danger
          onClick={() => setLogoutOpen(true)}
        />
      </MobileHairlineList>
    </MobileShell>
  );
}

/* 2. MobileAccountSecurity (Clean Avatar Row + 60px Inline Rows + Face ID/MFA + Active Devices Sheet) */
export interface MobileDeviceSession {
  id: string;
  name: string;
  detail: string;
  current?: boolean;
}

export interface MobileAccountSecurityProps {
  monogram?: string;
  displayName?: string;
  maskedPhone?: string;
  devices?: MobileDeviceSession[];
  onBack?: () => void;
  onSave?: (payload: { displayName: string; faceId: boolean; mfa: boolean }) => void;
}

const DEFAULT_DEVICES: MobileDeviceSession[] = [
  { id: 'd1', name: 'iPhone 16 Pro', detail: '当前设备 · 上海', current: true },
  { id: 'd2', name: 'Desktop · Chrome', detail: 'Web 控制台 · 5 分钟前活跃', current: false },
];

export function MobileAccountSecurity({
  monogram = '陈',
  displayName: initialName = '陈主理人',
  maskedPhone = '138****6688',
  devices: initialDevices = DEFAULT_DEVICES,
  onBack,
  onSave,
}: MobileAccountSecurityProps) {
  const [name, setName] = useState(initialName);
  const [faceId, setFaceId] = useState(true);
  const [mfa, setMfa] = useState(true);
  const [devices, setDevices] = useState<MobileDeviceSession[]>(initialDevices);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [devicesOpen, setDevicesOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1900);
  };

  return (
    <MobileShell
      toast={toast}
      overlays={
        <>
          <MobileActionSheet
            open={avatarOpen}
            onClose={() => setAvatarOpen(false)}
            actions={[
              { id: 'camera', label: '拍照', onSelect: () => flash('已打开相机') },
              { id: 'album', label: '从相册选择', onSelect: () => flash('已打开相册') },
            ]}
          />

          <MobileBottomSheet
            open={devicesOpen}
            onClose={() => setDevicesOpen(false)}
            title="在线设备与会话管理"
          >
            <MobileHairlineList>
              {devices.map((dev) => (
                <MobileHairlineRow
                  key={dev.id}
                  label={<strong>{dev.name}</strong>}
                  description={dev.detail}
                  trailing={
                    dev.current ? (
                      <span style={{ fontSize: 12, color: 'var(--nxm-muted)' }}>本机</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setDevices((prev) => prev.filter((d) => d.id !== dev.id));
                          setDevicesOpen(false);
                          flash(`已强制下线 ${dev.name}`);
                        }}
                        style={{
                          appearance: 'none',
                          border: 'none',
                          background: 'var(--nx-danger-bg)',
                          color: 'var(--nx-danger)',
                          padding: '6px 12px',
                          borderRadius: 999,
                          font: 'inherit',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        下线
                      </button>
                    )
                  }
                />
              ))}
            </MobileHairlineList>
          </MobileBottomSheet>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <button
            type="button"
            onClick={onBack}
            style={{
              appearance: 'none',
              border: 'none',
              background: 'none',
              padding: 0,
              color: 'var(--nxm-ink)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              font: 'inherit',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ChevronLeftIcon size={18} />
            <span>我的</span>
          </button>
          <button
            type="button"
            className="nxm-text-btn"
            onClick={() => {
              onSave?.({ displayName: name, faceId, mfa });
              flash('账号资料变更已保存');
            }}
          >
            保存
          </button>
        </div>

        <h1 className="nxm-h1" style={{ fontSize: 28, marginBottom: 22 }}>
          账号与安全
        </h1>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 20,
            borderBottom: '1px solid var(--nxm-hair)',
            marginBottom: 4,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: '50%',
                background: 'var(--nx-accent-grad)',
                color: '#fff',
                fontSize: 20,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {monogram}
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{name}</div>
              <div style={{ fontSize: 12.5, color: 'var(--nxm-muted)' }}>支持 JPG / PNG 高清头像</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAvatarOpen(true)}
            style={{
              appearance: 'none',
              border: '1px solid var(--nxm-border)',
              background: '#fff',
              color: 'var(--nxm-ink)',
              font: 'inherit',
              fontSize: 13,
              fontWeight: 600,
              height: 36,
              padding: '0 14px',
              borderRadius: 999,
              cursor: 'pointer',
            }}
          >
            更换
          </button>
        </div>

        <MobileHairlineList>
          <div className="nxm-row" style={{ cursor: 'default' }}>
            <span style={{ fontSize: 15, color: 'var(--nxm-muted)' }}>显示名称</span>
            <input
              type="text"
              aria-label="显示名称"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                font: 'inherit',
                fontSize: 15.5,
                fontWeight: 600,
                textAlign: 'right',
                color: 'var(--nxm-ink)',
                width: 170,
              }}
            />
          </div>
          <MobileHairlineRow
            label={<span style={{ color: 'var(--nxm-muted)' }}>绑定手机</span>}
            value={<strong style={{ color: 'var(--nxm-ink)' }}>{maskedPhone}</strong>}
            chevron
            onClick={() => flash('触发绑定手机号短信换绑')}
          />
          <MobileHairlineRow
            label={<span style={{ color: 'var(--nxm-muted)' }}>工作邮箱</span>}
            value={<strong style={{ color: 'var(--nx-success)' }}>已验证</strong>}
            chevron
            onClick={() => flash('工作邮箱已验证')}
          />
          <MobileHairlineRow
            label="面容 ID 快速登录"
            trailing={<MobileSwitch checked={faceId} onChange={setFaceId} ariaLabel="Face ID 快速登录" />}
          />
          <MobileHairlineRow
            label="两步验证（MFA）"
            trailing={<MobileSwitch checked={mfa} onChange={setMfa} ariaLabel="两步验证 MFA" />}
          />
          <MobileHairlineRow
            label="登录设备与会话"
            value={`${devices.length} 台在线`}
            chevron
            onClick={() => setDevicesOpen(true)}
          />
        </MobileHairlineList>

        <div style={{ marginTop: 'auto', paddingTop: 18, textAlign: 'center' }}>
          <button
            type="button"
            onClick={() => flash('进入账号注销 15 天冷静期确认')}
            style={{
              appearance: 'none',
              border: 'none',
              background: 'none',
              color: 'var(--nxm-muted)',
              font: 'inherit',
              fontSize: 12.5,
              cursor: 'pointer',
            }}
          >
            申请注销账号与删除个人数据
          </button>
        </div>
      </div>
    </MobileShell>
  );
}

/* 3. MobileDarkStudio (Image-2 #09080E OLED Dark AI Studio + 4 Frosted Glass Tool Tiles + AI Prompt Sheet) */
type StudioFx = 'generate' | 'background' | 'enhance' | 'variations';

const STUDIO_TOOLS: Array<{ id: StudioFx; label: string; tag: string; icon: React.ReactNode }> = [
  { id: 'generate', label: 'Generate', tag: 'AI 商业棚拍 · 皇家紫轮廓光', icon: <PlusIcon size={19} /> },
  { id: 'background', label: 'Background', tag: '赛博玄武岩场景置换', icon: <ImageIcon size={19} /> },
  { id: 'enhance', label: 'Enhance', tag: '4K 织物与金属细节超分', icon: <SparklesIcon size={19} /> },
  { id: 'variations', label: 'Variations', tag: '批量生成 4 组社媒变体', icon: <GridIcon size={19} /> },
];

export interface MobileDarkStudioProps {
  brand?: string;
  defaultPrompt?: string;
  onGenerate?: (payload: { fx: StudioFx; prompt: string }) => void;
}

export function MobileDarkStudio({
  brand = 'NEXORA',
  defaultPrompt = '暗调极简火山岩底座，柔和皇家紫边缘轮廓光，85mm 商业静物微距镜头。',
  onGenerate,
}: MobileDarkStudioProps) {
  const [fx, setFx] = useState<StudioFx>('generate');
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const activeTool = STUDIO_TOOLS.find((t) => t.id === fx) ?? STUDIO_TOOLS[0];
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1900);
  };

  return (
    <MobileShell
      variant="oled"
      toast={toast}
      overlays={
        <MobileBottomSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          title="NEXORA AI Studio 提示词"
          dark
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.14)',
              color: '#f6f4fa',
              font: 'inherit',
              fontSize: 13.5,
              outline: 'none',
            }}
          />
          <button
            type="button"
            className="nxm-cta"
            style={{ height: 48 }}
            onClick={() => {
              setSheetOpen(false);
              onGenerate?.({ fx, prompt });
              flash(`AI 正在渲染：${activeTool.label}`);
            }}
          >
            立即生成 4 张精修图
          </button>
        </MobileBottomSheet>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 14.5, fontWeight: 800, letterSpacing: '0.14em', color: '#ffffff' }}>
            {brand}
          </span>
          <MenuIcon size={20} color="#ffffff" />
        </div>

        <h1 style={{ margin: '4px 0 14px', fontSize: 21, fontWeight: 600, letterSpacing: '0.1em', color: '#f6f4fa' }}>
          STUDIO
        </h1>

        <div className="nxm-studio-canvas" data-fx={fx}>
          <span
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              fontSize: 11,
              fontWeight: 600,
              padding: '4px 10px',
              borderRadius: 999,
              background: 'rgba(15, 12, 22, 0.7)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.14)',
              color: '#e2d5f7',
            }}
          >
            {activeTool.tag}
          </span>
          <svg width="232" height="140" viewBox="0 0 220 120" fill="none" aria-label="Studio object preview">
            <ellipse cx="110" cy="102" rx="84" ry="8" fill="rgba(111,61,194,0.34)" />
            <path d="M22 80C28 65 44 57 62 50C80 43 96 29 114 19C119 16 125 18 128 24C133 34 146 39 162 35C172 32 178 25 184 27C190 29 194 42 195 57C196 67 199 74 201 82C194 94 172 97 148 97H42C24 97 16 90 22 80Z" fill="#1a1724" stroke="#7d59c9" strokeWidth="1.2" />
            <path d="M32 78C45 64 68 56 91 49C105 45 117 34 126 24C131 37 146 44 166 40C175 38 181 33 185 38C188 45 189 60 189 72C168 78 134 80 96 79C68 78 46 80 32 78Z" fill="#322d40" />
            <path d="M68 65C82 56 101 53 118 55" stroke="#bfa4f5" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M19 84C35 80 65 82 95 83C126 84 168 77 199 78C204 82 203 91 193 95C176 100 144 98 118 95C96 93 74 99 44 98C26 97 16 92 19 84Z" fill="#231f2e" stroke="#7c56bd" strokeWidth="1.2" />
          </svg>
        </div>

        {/* 4 Frosted Glass Tool Tiles */}
        <div className="nxm-studio-tools">
          {STUDIO_TOOLS.map((tool) => (
            <button
              key={tool.id}
              type="button"
              className={`nxm-studio-tile ${fx === tool.id ? 'is-on' : ''}`}
              onClick={() => setFx(tool.id)}
            >
              {tool.icon}
              <span>{tool.label}</span>
            </button>
          ))}
        </div>

        <button type="button" className="nxm-cta" onClick={() => setSheetOpen(true)}>
          <span>Create with AI</span>
        </button>
      </div>
    </MobileShell>
  );
}
