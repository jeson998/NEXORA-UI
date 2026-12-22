# Changelog

All notable changes to `nexora-ui` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-22

### Added
- **Design Tokens & Multi-Brand Skinning (`dist/tokens.css`, `dist/nexora-ui.css`, `dist/tailwind-preset.css`)**:
  - 3-Layer Spatial Hierarchy: L0 Obsidian Chrome (`#14101B`), L1 Porcelain Workspace (`#F7F6F9` + `#FFFFFF`), and L2 Soft Royal Wash Rail.
  - Full Light & Dark Studio themes (`[data-nx-theme="light" | "dark"]`) and 5 built-in brand skins (`plum`, `cobalt`, `emerald`, `amber`, `slate`).
  - Tailwind CSS v4 `@theme` preset (`nexora-ui/tailwind.css`).
- **Web Admin Component Suite (`nexora-ui/web` — 66 components + `useToast`)**:
  - Shell & Layout: `AppShell`, `Topbar`, `SidebarNav`, `ActionRail`, `SubscriptionBanner`, `StickySaveBar`.
  - Zero-Native-Select Custom Popups: `Select`, `MultiSelect`, `DateRangePicker`, `Cascader`, `DropdownMenu`, `Button`, `SplitButton`.
  - Form Controls & Navigation: `Input`, `SearchInput`, `Textarea`, `Switch`, `Checkbox`, `RadioGroup`, `RadioCard`, `SegmentedControl`, `ChoiceChips`, `NumberStepper`, `Slider`, `Tabs`, `Breadcrumb`, `Stepper`, `Pagination`.
  - Data Display & Overlays: `Card`, `KvDetailCard`, `KpiCard`, `PriorityTaskCard`, `Badge`, `StatusDotBadge`, `ShortId`, `CopyValueBox`, `DataTable`, `SlideOverDrawer`, `Modal`, `RefundCalculatorModal`, `CommandPalette`, `Accordion`, `Timeline`, `Alert`, `ReadonlyNotice`, `ToastProvider`, `Tooltip`, `EmptyState`, `ErrorState`, `Skeleton`.
  - Auth, RBAC & Domain Suite: `AuthSplitLayout`, `OtpInput`, `StoreSwitcher`, `PermissionMatrix` (exact 3-column `Module | Resource | Operations` with auto-dependency grant & cascade removal confirmation `<dialog>`), `KeyValueJsonEditor`, `FileDropzone`, `GlobalUploadTray`, `QrPayCard`, `WriteOnlySecretField`, `BillingPlanCard`, `QuotaProgressBar`, `SecurityScanCard`, `ReviewRoundCard`, `TranslationProgressMatrix`, `VersionHistoryList`, `DangerZoneCard`.
- **Native-Grade Editorial Mobile Suite (`nexora-ui/mobile` — 25 components)**:
  - Seamless pure `#FFFFFF` editorial canvas and `#09080E` OLED Dark AI Studio.
  - `MobileFrame`, `MobileShell`, `MobileLargeHeader`, `MobileFloatingDock`, `MobileUnderlineTabs`, `MobileHairlineList`, `MobileHairlineRow`, `MobileSwipeRow`, `MobileProgressiveAuth`, `MobileStoreSwitcher`, `MobileCreateStoreWizard`, `MobileRevenueHeroCard`, `MobileQuickIconStrip`, `MobileOrderRow`, `MobileOrderDetailSheet`, `MobileProductStage`, `MobileProductQuickEditSheet`, `MobileProfileHub`, `MobileAccountSecurity`, `MobileDarkStudio`, `MobileBottomSheet`, `MobileActionSheet`, `MobileDynamicToast`, `MobileSwitch`, `MobileEmptyState`.
- **Interactive Playground & Documentation SPA** (`npm run build:docs`) with live theme/skin switching and one-click code snippets.
- **Unit Test Suite** (Vitest + Testing Library) & GitHub Actions CI/Pages pipeline.
