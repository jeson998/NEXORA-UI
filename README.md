# NEXORA-UI

**Spacious Royal-Plum Design System & Cross-Platform UI Component Library (Web Admin + Native-Grade Editorial Mobile)**  
**跨平台企业级设计系统与组件库（Web 舒展大留白控制台 × 画报级原生移动端）**

[![License: MIT](https://img.shields.io/badge/License-MIT-4B2483.svg)](./LICENSE)
[![Version](https://img.shields.io/badge/version-1.0.0-4B2483.svg)](./CHANGELOG.md)
[![React](https://img.shields.io/badge/React-18%20%7C%2019-14101B.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-14101B.svg)](https://www.typescriptlang.org)

- **Repository**: https://github.com/jeson998/NEXORA-UI
- **Interactive Playground**: https://jeson998.github.io/NEXORA-UI/

---

## 1. Design Philosophy / 设计哲学

### 3-Layer Spatial Hierarchy (Web Admin — Spacious Scale)
NEXORA-UI rejects flat, cramped dashboard templates in favor of an architectural 3-layer spatial system:

| Layer | Surface | Role |
| :--- | :--- | :--- |
| **L0 Obsidian Chrome** | `#14101B` (`64px` topbar) | Brand anchor, tenant store switcher, global `⌘K` command bar, theme/skin switcher. |
| **L1 Porcelain Workspace** | `#F7F6F9` canvas + `#FFFFFF` surface + `#E5E3E8` hairline | High-clarity forms, tables, and RBAC permission matrices with near-zero heavy shadows. |
| **L2 Soft Royal Wash Rail** | `linear-gradient(180deg, #F3EDF9, #F9F6FC)` (`22px` radius) | Floating right action & AI Copilot rail (`348–378px`) for priority recommendations. |

### Native-Grade Editorial Mobile (纯白画报级移动端铁律)
- **Seamless Pure `#FFFFFF` Canvas**: Zero grey boxed strips and zero nested cards-in-cards.
- **Open-Hairline 60px Rows**: Generous `60–64px` touch rows separated by ultra-fine `#F0EDF5` hairlines.
- **Single Focus Rule**: At most ONE signature focus card per screen (L2 Lavender store switcher or Obsidian-Plum revenue hero).
- **OLED Dark Studio (`#09080E`)**: Dedicated dark-mode AI visual studio with frosted glass tool tiles (`blur(12px)`) and `#111113` high-contrast black selector chips.
- **Zero Bare `<select>` & Zero Emojis**: Every selector is a custom keyboard-accessible popover; all icons are crisp `1.65–1.8px` geometric SVG strokes.

---

## 2. Installation / 安装

```bash
npm install nexora-ui
# or
pnpm add nexora-ui
```

---

## 3. Quick Start / 快速上手

### React Web Admin

```tsx
import {
  AppShell,
  Topbar,
  Select,
  PermissionMatrix,
  SlideOverDrawer,
  ToastProvider,
} from 'nexora-ui/web';
import 'nexora-ui/tokens.css';
import 'nexora-ui/styles.css';

export function AdminApp() {
  return (
    <ToastProvider>
      <AppShell
        theme="light"
        skin="plum"
        topbar={<Topbar brand="AURORA" />}
      >
        <Select
          label="发货承运商"
          defaultValue="sf"
          options={[
            { value: 'sf', label: '顺丰速运 · 标快', subtitle: '次日达', group: '国内直发' },
            { value: 'dhl', label: 'DHL Express', subtitle: '3-5 工作日', group: '跨境专线' },
          ]}
        />
      </AppShell>
    </ToastProvider>
  );
}
```

### React Editorial Mobile

```tsx
import {
  MobileFrame,
  MobileProgressiveAuth,
  MobileProfileHub,
  MobileProductStage,
  MobileDarkStudio,
} from 'nexora-ui/mobile';
import 'nexora-ui/tokens.css';
import 'nexora-ui/styles.css';

export function MobilePreview() {
  return (
    <MobileFrame skin="plum">
      <MobileProfileHub
        monogram="陈"
        name="陈主理人"
        subtitle="Owner · founder@example.com"
      />
    </MobileFrame>
  );
}
```

### Pure CSS / Vue / Tauri / Plain HTML (Framework-Agnostic)

Import only the published CSS bundles and use the semantic `.nx-*`, `.mpm-*`, and `.nxm-*` classes directly:

```html
<link rel="stylesheet" href="node_modules/nexora-ui/dist/tokens.css" />
<link rel="stylesheet" href="node_modules/nexora-ui/dist/nexora-ui.css" />

<div class="nx-root" data-nx-theme="light" data-nx-skin="plum">
  <div class="nx-card">
    <h3 class="nx-card-title">AURORA Storefront</h3>
    <button class="nx-btn nx-btn-md nx-btn-primary">发布到生产</button>
    <span class="nx-badge is-pill" data-tone="success">
      <i class="nx-dot-6"></i> 付款已确认
    </span>
  </div>
</div>
```

### Tailwind CSS v4 Preset

```css
@import "tailwindcss";
@import "nexora-ui/tokens.css";
@import "nexora-ui/tailwind.css";
```

Then use semantic utilities such as `bg-nx-canvas`, `bg-nx-surface`, `text-nx-accent-500`, `border-nx-border`, and `rounded-nx-lg`.

---

## 4. 5-Line Multi-Brand Skinning / 5 行多品牌换肤 ("同格局 × 一品一格")

Switch between Light / Dark Studio and 5 built-in brand skins (`plum`, `cobalt`, `emerald`, `amber`, `slate`) with a single attribute — or override `--nx-accent-*` for your own brand palette:

```html
<!-- 1. Built-in theme & brand skin -->
<div class="nx-root" data-nx-theme="dark" data-nx-skin="emerald">...</div>
```

```css
/* 2. Custom brand override in 5 lines */
[data-nx-skin="custom"] {
  --nx-accent-500: #6d28d9;
  --nx-accent-600: #5b21b6;
  --nx-accent-100: #f3ecff;
  --nx-accent-grad: linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%);
}
```

---

## 5. Complete Component Directory / 组件总览

### Web Admin (`nexora-ui/web` — 66 Components + `useToast`)

| Category | Components |
| :--- | :--- |
| **Shell & Layout (6)** | `AppShell`, `Topbar`, `SidebarNav`, `ActionRail`, `SubscriptionBanner`, `StickySaveBar` |
| **Buttons & Popups (7)** | `Button`, `SplitButton`, `Select`, `MultiSelect`, `DateRangePicker`, `Cascader`, `DropdownMenu` |
| **Form Controls (11)** | `Input`, `SearchInput`, `Textarea`, `Switch`, `Checkbox`, `RadioGroup`, `RadioCard`, `SegmentedControl`, `ChoiceChips`, `NumberStepper`, `Slider` |
| **Navigation (4)** | `Tabs`, `Breadcrumb`, `Stepper`, `Pagination` |
| **Data Display (16)** | `Card`, `KvDetailCard`, `KpiCard`, `PriorityTaskCard`, `Badge`, `StatusDotBadge`, `ShortId`, `CopyValueBox`, `DataTable`, `Accordion`, `Timeline`, `Alert`, `ReadonlyNotice`, `EmptyState`, `ErrorState`, `Skeleton` |
| **Overlays & Feedback (6)** | `Modal`, `SlideOverDrawer`, `RefundCalculatorModal`, `CommandPalette`, `ToastProvider` (`useToast`), `Tooltip` |
| **Auth, RBAC & Domain (16)** | `AuthSplitLayout`, `OtpInput`, `StoreSwitcher`, `PermissionMatrix`, `KeyValueJsonEditor`, `FileDropzone`, `GlobalUploadTray`, `QrPayCard`, `WriteOnlySecretField`, `BillingPlanCard`, `QuotaProgressBar`, `SecurityScanCard`, `ReviewRoundCard`, `TranslationProgressMatrix`, `VersionHistoryList`, `DangerZoneCard` |

### Native-Grade Editorial Mobile (`nexora-ui/mobile` — 25 Components)

| Category | Components |
| :--- | :--- |
| **Shell & Primitives (13)** | `MobileFrame`, `MobileShell`, `MobileLargeHeader`, `MobileFloatingDock`, `MobileUnderlineTabs`, `MobileHairlineList`, `MobileHairlineRow`, `MobileSwipeRow`, `MobileBottomSheet`, `MobileActionSheet`, `MobileDynamicToast`, `MobileSwitch`, `MobileEmptyState` |
| **Auth & Store (3)** | `MobileProgressiveAuth`, `MobileStoreSwitcher`, `MobileCreateStoreWizard` |
| **Commerce & PDP (6)** | `MobileRevenueHeroCard`, `MobileQuickIconStrip`, `MobileOrderRow`, `MobileOrderDetailSheet`, `MobileProductStage`, `MobileProductQuickEditSheet` |
| **Profile, Security & OLED Studio (3)** | `MobileProfileHub`, `MobileAccountSecurity`, `MobileDarkStudio` |

---

## 6. Scripts & Local Development / 本地开发与构建

```bash
npm run dev          # Start interactive playground locally
npm run typecheck    # TypeScript strict check
npm run test         # Run Vitest + Testing Library unit tests
npm run build        # Build ESM, CJS, .d.ts, and CSS bundles into dist/
npm run build:docs   # Build static interactive playground into dist-docs/
```

## License

MIT © [NEXORA UI Contributors](./LICENSE)
