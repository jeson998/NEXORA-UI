import React, { useState } from 'react';
import {
  ChevronDownIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  ShoppingBagIcon,
} from '../icons/Icons';
import { Badge } from '../web/data-display';
import type { SemanticTone } from '../web/types';
import {
  MobileBottomSheet,
  MobileHairlineList,
  MobileHairlineRow,
  MobileShell,
  MobileSwitch,
} from './primitives';

/* 1. MobileRevenueHeroCard (Single Obsidian-Plum Hero Card per screen) */
export interface MobileRevenueMetric {
  label: string;
  value: string | number;
}

export interface MobileRevenueHeroCardProps {
  title?: string;
  amount: string;
  trend?: string;
  metrics: MobileRevenueMetric[];
  className?: string;
}

export function MobileRevenueHeroCard({
  title = '今日成交额 (CNY)',
  amount,
  trend = '+18.4%',
  metrics,
  className,
}: MobileRevenueHeroCardProps) {
  return (
    <div className={`nxm-hero-card ${className ?? ''}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)' }}>{title}</span>
        {trend ? <span style={{ fontSize: 11.5, color: '#5bf0ba', fontWeight: 600 }}>{trend}</span> : null}
      </div>
      <div className="nx-tabular" style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 16 }}>
        {amount}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${metrics.length}, 1fr)`,
          borderTop: '1px solid rgba(255,255,255,0.14)',
          paddingTop: 12,
          fontSize: 12,
        }}
      >
        {metrics.map((m) => (
          <div key={m.label}>
            <span style={{ color: 'rgba(255,255,255,0.68)', display: 'block' }}>{m.label}</span>
            <strong className="nx-tabular" style={{ fontSize: 16 }}>
              {m.value}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 2. MobileQuickIconStrip (Borderless 4-icon strip) */
export interface MobileQuickIconItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
}

export function MobileQuickIconStrip({ items }: { items: MobileQuickIconItem[] }) {
  return (
    <div className="nxm-qstrip">
      {items.map((item) => (
        <button key={item.id} type="button" className="nxm-qbtn" onClick={item.onClick}>
          <span className="nxm-qbtn-ico">{item.icon}</span>
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );
}

/* 3. MobileOrderRow & MobileOrderDetailSheet */
export interface MobileOrderItem {
  id: string;
  sku: string;
  buyer: string;
  phone?: string;
  address?: string;
  amount: string;
  statusLabel: string;
  statusTone?: SemanticTone;
}

export function MobileOrderRow({
  order,
  onSelect,
}: {
  order: MobileOrderItem;
  onSelect?: (order: MobileOrderItem) => void;
}) {
  return (
    <button type="button" className="nxm-row" onClick={() => onSelect?.(order)}>
      <div>
        <strong className="nx-tabular" style={{ display: 'block', fontSize: 15.5 }}>
          {order.id}
        </strong>
        <span style={{ fontSize: 13, color: 'var(--nxm-muted)' }}>
          {order.sku} · {order.buyer}
        </span>
      </div>
      <div style={{ textAlign: 'right' }}>
        <strong className="nx-tabular" style={{ display: 'block', fontSize: 16, marginBottom: 4 }}>
          {order.amount}
        </strong>
        <Badge tone={order.statusTone ?? 'accent'} pill>
          {order.statusLabel}
        </Badge>
      </div>
    </button>
  );
}

export interface MobileOrderDetailSheetProps {
  order: MobileOrderItem | null;
  onClose: () => void;
  onConfirmShip?: (order: MobileOrderItem) => void;
}

export function MobileOrderDetailSheet({
  order,
  onClose,
  onConfirmShip,
}: MobileOrderDetailSheetProps) {
  return (
    <MobileBottomSheet
      open={Boolean(order)}
      onClose={onClose}
      title={order ? <span className="nx-tabular" style={{ fontSize: 21 }}>{order.id}</span> : undefined}
      headerExtra={
        order ? (
          <Badge tone={order.statusTone ?? 'accent'} pill>
            {order.statusLabel}
          </Badge>
        ) : null
      }
    >
      {order ? (
        <>
          <div style={{ fontSize: 13.5, color: 'var(--nxm-muted)', lineHeight: 1.65 }}>
            {order.buyer}
            {order.phone ? ` · ${order.phone}` : ''}
            {order.address ? (
              <>
                <br />
                {order.address}
              </>
            ) : null}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '14px 0',
              borderTop: '1px solid var(--nxm-hair)',
              borderBottom: '1px solid var(--nxm-hair)',
            }}
          >
            <span>{order.sku}</span>
            <strong className="nx-tabular">{order.amount}</strong>
          </div>
          <button
            type="button"
            className="nxm-cta"
            onClick={() => {
              onConfirmShip?.(order);
              onClose();
            }}
          >
            确认发货并生成运单
          </button>
        </>
      ) : null}
    </MobileBottomSheet>
  );
}

/* 4. MobileProductStage (Image-5 Multi-Locale Editorial PDP + #111113 Size Chips + 54px CTA) */
export interface ProductLocaleConfig {
  code: string;
  label: string;
  tagline: string;
  sizeTitle: string;
  ctaLabel: string;
  price: string;
}

const DEFAULT_LOCALES: ProductLocaleConfig[] = [
  { code: 'US / EN', label: 'US / EN · English', tagline: 'Engineered for what moves you.', sizeTitle: 'Size', ctaLabel: 'Add to bag', price: '$ 149' },
  { code: 'FR / FR', label: 'FR / FR · Français', tagline: 'Conçu pour ce qui vous fait avancer.', sizeTitle: 'Taille', ctaLabel: 'Ajouter au panier', price: '€ 139' },
  { code: 'JP / JA', label: 'JP / JA · 日本語', tagline: '動き続ける、すべての人へ。', sizeTitle: 'サイズ', ctaLabel: 'カートに追加', price: '¥ 21,800' },
  { code: 'CN / ZH', label: 'CN / ZH · 简体中文', tagline: '每一步，都指向更远的自己。', sizeTitle: '尺码', ctaLabel: '加入购物袋', price: '¥ 699' },
];

export interface MobileProductStageProps {
  title?: string;
  sizes?: string[];
  locales?: ProductLocaleConfig[];
  onAddToBag?: (payload: { size: string; locale: string }) => void;
}

export function MobileProductStage({
  title = 'TECH RUNNER',
  sizes = ['40', '41', '42', '43', '44', '45'],
  locales = DEFAULT_LOCALES,
  onAddToBag,
}: MobileProductStageProps) {
  const [localeIdx, setLocaleIdx] = useState(0);
  const [angle, setAngle] = useState(0);
  const [selectedSize, setSelectedSize] = useState(sizes[3] ?? sizes[0]);
  const [liked, setLiked] = useState(false);
  const [bagCount, setBagCount] = useState(1);
  const [localeSheetOpen, setLocaleSheetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const loc = locales[localeIdx] ?? locales[0];
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  };

  return (
    <MobileShell
      toast={toast}
      overlays={
        <MobileBottomSheet
          open={localeSheetOpen}
          onClose={() => setLocaleSheetOpen(false)}
          title="选择国家与站点语言"
        >
          <MobileHairlineList>
            {locales.map((item, idx) => (
              <MobileHairlineRow
                key={item.code}
                label={item.label}
                value={idx === localeIdx ? <strong style={{ color: 'var(--nx-accent-500)' }}>当前</strong> : undefined}
                onClick={() => {
                  setLocaleIdx(idx);
                  setLocaleSheetOpen(false);
                  flash(`已切换站点：${item.code}`);
                }}
              />
            ))}
          </MobileHairlineList>
        </MobileBottomSheet>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Minimal PDP Top Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <button type="button" aria-label="Menu" style={{ border: 'none', background: 'none', padding: 4, cursor: 'pointer', color: 'var(--nxm-ink)' }}>
            <MenuIcon size={20} />
          </button>
          <button
            type="button"
            onClick={() => setLocaleSheetOpen(true)}
            style={{
              border: 'none',
              background: 'transparent',
              font: 'inherit',
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '0.04em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              cursor: 'pointer',
              color: 'var(--nxm-ink)',
            }}
          >
            <span>{loc.code}</span>
            <ChevronDownIcon size={13} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <SearchIcon size={19} />
            <span style={{ position: 'relative', display: 'inline-flex' }}>
              <ShoppingBagIcon size={19} />
              <span
                style={{
                  position: 'absolute',
                  top: -5,
                  right: -7,
                  minWidth: 16,
                  height: 16,
                  borderRadius: 999,
                  background: 'var(--nx-accent-500)',
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 4px',
                }}
              >
                {bagCount}
              </span>
            </span>
          </div>
        </div>

        {/* Title & Heart */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: 25, fontWeight: 800, letterSpacing: '-0.025em' }}>{title}</h1>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--nxm-muted)' }}>{loc.tagline}</p>
          </div>
          <button
            type="button"
            aria-label="Toggle favorite"
            onClick={() => setLiked((v) => !v)}
            style={{ border: 'none', background: 'none', padding: 4, cursor: 'pointer', color: liked ? 'var(--nx-accent-500)' : 'var(--nxm-ink)' }}
          >
            <HeartIcon size={20} fill={liked ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Studio Product Hero Stage */}
        <div style={{ height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg
            width="256"
            height="136"
            viewBox="0 0 220 120"
            fill="none"
            style={{
              transform: `scale(${angle === 2 ? 1.06 : 1}) rotate(${angle === 1 ? -6 : angle === 3 ? 6 : 0}deg)`,
              transition: 'transform 220ms ease',
            }}
            aria-label="Product illustration"
          >
            <ellipse cx="110" cy="104" rx="86" ry="6" fill="rgba(17,17,19,0.1)" />
            <path d="M22 80C28 65 44 57 62 50C80 43 96 29 114 19C119 16 125 18 128 24C133 34 146 39 162 35C172 32 178 25 184 27C190 29 194 42 195 57C196 67 199 74 201 82C194 94 172 97 148 97H42C24 97 16 90 22 80Z" fill="#17161d" />
            <path d="M32 78C45 64 68 56 91 49C105 45 117 34 126 24C131 37 146 44 166 40C175 38 181 33 185 38C188 45 189 60 189 72C168 78 134 80 96 79C68 78 46 80 32 78Z" fill="#cfd3e0" />
            <path d="M19 84C35 80 65 82 95 83C126 84 168 77 199 78C204 82 203 91 193 95C176 100 144 98 118 95C96 93 74 99 44 98C26 97 16 92 19 84Z" fill="#f2f3f7" stroke="#9296a8" strokeWidth="1.1" />
            <path d="M36 93c14 2 28 1 42-2M148 93c15 1 28 0 40-3" stroke="var(--nx-accent-500, #4b2483)" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>

        {/* Angle Thumbs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 18 }}>
          {[0, 1, 2, 3].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setAngle(idx)}
              style={{
                height: 54,
                borderRadius: 12,
                background: idx === angle ? 'var(--nx-accent-50)' : 'var(--nxm-studio)',
                border: `1.5px solid ${idx === angle ? 'var(--nx-accent-500)' : 'transparent'}`,
                font: 'inherit',
                fontSize: 11.5,
                fontWeight: 600,
                color: 'var(--nxm-ink-2)',
                cursor: 'pointer',
              }}
            >
              0{idx + 1}
            </button>
          ))}
        </div>

        {/* Size Chips (#111113 high-contrast black selection) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
          <span>{loc.sizeTitle}</span>
          <span className="nx-tabular" style={{ color: 'var(--nxm-muted)' }}>{loc.price}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${sizes.length}, 1fr)`, gap: 6, marginBottom: 'auto' }}>
          {sizes.map((sz) => (
            <button
              key={sz}
              type="button"
              className={`nxm-black-chip ${selectedSize === sz ? 'is-on' : ''}`}
              style={{ height: 40 }}
              onClick={() => setSelectedSize(sz)}
            >
              {sz}
            </button>
          ))}
        </div>

        {/* 54px Signature Royal Plum CTA */}
        <button
          type="button"
          className="nxm-cta"
          style={{ marginTop: 14 }}
          onClick={() => {
            setBagCount((c) => c + 1);
            onAddToBag?.({ size: selectedSize, locale: loc.code });
            flash(`已加入购物袋 · 尺码 ${selectedSize}`);
          }}
        >
          <ShoppingBagIcon size={17} />
          <span>{loc.ctaLabel}</span>
        </button>
      </div>
    </MobileShell>
  );
}

/* 5. MobileProductQuickEditSheet */
export interface MobileProductQuickEditSheetProps {
  open: boolean;
  onClose: () => void;
  productName: string;
  defaultPrice?: string;
  defaultStock?: string;
  defaultPublished?: boolean;
  onSave?: (payload: { price: string; stock: string; published: boolean }) => void;
}

export function MobileProductQuickEditSheet({
  open,
  onClose,
  productName,
  defaultPrice = '699',
  defaultStock = '54',
  defaultPublished = true,
  onSave,
}: MobileProductQuickEditSheetProps) {
  const [price, setPrice] = useState(defaultPrice);
  const [stock, setStock] = useState(defaultStock);
  const [published, setPublished] = useState(defaultPublished);

  return (
    <MobileBottomSheet open={open} onClose={onClose} title={`快捷调价与补库存 · ${productName}`}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div>
          <span style={{ fontSize: 12, color: 'var(--nxm-muted)', display: 'block', marginBottom: 6 }}>售价 (CNY)</span>
          <input className="nxm-input" style={{ height: 48 }} value={price} onChange={(e) => setPrice(e.target.value)} />
        </div>
        <div>
          <span style={{ fontSize: 12, color: 'var(--nxm-muted)', display: 'block', marginBottom: 6 }}>库存数量</span>
          <input className="nxm-input" style={{ height: 48 }} value={stock} onChange={(e) => setStock(e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 0' }}>
        <span style={{ fontSize: 14.5, fontWeight: 500 }}>官网商城上架状态</span>
        <MobileSwitch checked={published} onChange={setPublished} ariaLabel="Storefront visibility" />
      </div>
      <button
        type="button"
        className="nxm-cta"
        onClick={() => {
          onSave?.({ price, stock, published });
          onClose();
        }}
      >
        保存并同步
      </button>
    </MobileBottomSheet>
  );
}
