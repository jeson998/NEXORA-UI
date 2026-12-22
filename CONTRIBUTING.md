# Contributing to NEXORA-UI

Thank you for your interest in contributing to **NEXORA-UI**!

## Development Setup

```bash
git clone https://github.com/jeson998/NEXORA-UI.git
cd NEXORA-UI
npm install
npm run dev
```

## Quality Checks

Before opening a pull request, make sure every check passes cleanly:

```bash
npm run typecheck
npm run test
npm run build
npm run build:docs
```

## Design Principles

1. **Zero Bare `<select>`**: Always use custom floating popovers with full keyboard support (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`) and click-outside dismiss.
2. **Spacious Scale & Editorial Restraint**: Preserve the 3-layer spatial hierarchy (`L0 Obsidian`, `L1 Porcelain`, `L2 Soft Wash Rail`) on Web and pure `#FFFFFF` open-hairline breathing room on Mobile (never nest boxed cards inside boxed cards).
3. **Zero Emojis in UI**: Use crisp `1.65–1.8px` geometric SVG stroke icons from `src/icons/Icons.tsx`.
4. **Accessible Native Overlays**: Use native `<dialog>` with `closedby="any"`, `showModal()`, and the light-dismiss fallback in `src/utils/useDialogModal.ts`.
5. **Dual Consumption**: Keep semantic CSS classes (`.nx-*`, `.mpm-*`, `.nxm-*`) cleanly documented in `src/styles/nexora-ui.css` so non-React consumers (Vue, Tauri, plain HTML) can use them directly.
