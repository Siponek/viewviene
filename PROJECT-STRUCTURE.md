# ViewViene Project Structure

WebGPU learning project with Svelte 5 and organized architecture.

## Overview

This project follows a **clean, scalable approach**:
- **Reusable library** in `src/lib/webgpu/`
- **Reusable components** in `src/lib/components/`
- **Phase-based learning** in `src/routes/`

## Directory Structure

```
viewviene/
├── src/
│   ├── lib/
│   │   ├── webgpu/              # Reusable WebGPU library
│   │   │   ├── core/            # Device & canvas initialization
│   │   │   ├── geometry/        # Vertex data structures
│   │   │   ├── shaders/         # WGSL shader files
│   │   │   ├── rendering/       # Pipeline & render pass utilities
│   │   │   ├── index.js         # Main entry point
│   │   │   ├── README.md        # Usage examples
│   │   │   └── STRUCTURE.md     # Architecture documentation
│   │   │
│   │   └── components/          # Reusable Svelte components
│   │       ├── PhaseCard.svelte # Phase card component with Svelte 5
│   │       └── README.md        # Component documentation
│   │
│   └── routes/                  # SvelteKit pages
│       ├── +page.svelte         # Home - Phase overview (uses PhaseCard)
│       ├── phase1/              # Phase 1: Triangle Renderer
│       │   ├── +layout.svelte   # Layout with navigation
│       │   └── +page.svelte     # Phase 1 implementation
│       ├── phase2/              # (Future) Animation
│       ├── phase3/              # (Future) 3D + Depth
│       ├── phase4/              # (Future) Camera
│       └── phase5/              # (Future) Multi-pass
│
├── LEARNING-PLAN.md             # Your original curriculum
└── PROJECT-STRUCTURE.md         # This file
```

## Key Files

### Library (`src/lib/webgpu/`)

| File | Purpose |
|------|---------|
| `core/device.js` | WebGPU initialization (`initWebGPU()`) |
| `core/canvas.js` | Canvas setup (`configureCanvas()`) |
| `geometry/vertex.js` | Vertex classes & builders |
| `shaders/basic.wgsl` | Basic vertex + fragment shader |
| `rendering/pipeline.js` | Pipeline creation helpers |
| `rendering/renderpass.js` | Render pass utilities |

### Components (`src/lib/components/`)

| File | Purpose |
|------|---------|
| `PhaseCard.svelte` | Reusable phase card with status badges & navigation |

### Routes

| Route | Description |
|-------|-------------|
| `/` | Phase overview with navigation cards |
| `/phase1` | Phase 1: Triangle Renderer |
| `/phase1/+layout.svelte` | Shared layout with back navigation |

## Learning Path

### Current: Phase 1 Complete ✓
- Triangle rendering
- Vertex buffers
- Basic shaders
- Render loop
- **Clean library-based implementation**
- **Reusable PhaseCard component**

### Next: Phase 2 (Animation)
To implement Phase 2:

1. **Create route**: `mkdir src/routes/phase2`
2. **Add shader**: `src/lib/webgpu/shaders/animated.wgsl`
3. **Add uniforms**: `src/lib/webgpu/uniforms/buffer.js`
4. **Create page**: `src/routes/phase2/+page.svelte`
5. **Update home**: Change Phase 2 card status to `Status.COMPLETE`

### Future Phases
- **Phase 3**: 3D cube with depth testing
- **Phase 4**: Camera controls + Svelte UI
- **Phase 5**: Multi-pass rendering

## Development Workflow

### Starting Development
```bash
deno task dev
```
Opens at http://localhost:5175

### Type Checking
```bash
deno task check
```

### Navigation Structure

- **Home (`/`)**: Phase overview with status cards
- **Phase pages**: `/phase1`, `/phase2`, etc.
- **Layout**: Each phase has a layout with "All Phases" back button

## Architecture Benefits

### 1. Clean Navigation
- ✅ Single entry point at `/`
- ✅ Consistent navigation via layouts
- ✅ No redundant pages

### 2. DRY Principles
- ✅ Reusable `PhaseCard` component
- ✅ Shared WebGPU library
- ✅ Layout-based navigation

### 3. Progressive Learning
- ✅ Clear progression through phases
- ✅ Easy to add new phases
- ✅ Consistent structure

### 4. Svelte 5 Features
- ✅ `$props()` runes for component props
- ✅ `$derived()` for computed values
- ✅ `{@render children}` for snippets
- ✅ `<svelte:element>` for dynamic elements

## Import Patterns

### Everything from main entry:
```javascript
import {
  // Core
  initWebGPU,
  configureCanvas,

  // Geometry
  Vertex,
  VertexBufferBuilder,
  Shapes,
  VertexLayout,

  // Shaders
  Shaders,
  createShaderModule,

  // Rendering
  createBasicPipeline,
  beginRenderPass,
  ClearColors
} from '$lib/webgpu';
```

### Components:
```javascript
import PhaseCard, { Status } from '$lib/components/PhaseCard.svelte';
```

## Adding New Phases

### Quick Start Template

1. Create directory: `src/routes/phaseN/`
2. The layout is automatically inherited from `phase1/+layout.svelte`
3. Create `+page.svelte` with your implementation
4. Update home page status

### Example: Adding Phase 2

```svelte
<!-- src/routes/+page.svelte -->
<PhaseCard
  phaseNumber={2}
  title="2D Animation"
  status={Status.IN_PROGRESS}  <!-- Change from COMING_SOON -->
  href="/phase2"  <!-- Add href to make it clickable -->
>
  <ul>
    <li>• Uniform buffers</li>
    <!-- ... -->
  </ul>
</PhaseCard>
```

## Best Practices

1. **Use the library** - Don't repeat WebGPU boilerplate
2. **Use components** - Leverage `PhaseCard` and future components
3. **Follow the structure** - Each phase in its own route
4. **Document as you go** - Add comments explaining new concepts
5. **Test incrementally** - Verify each phase before moving forward

## Resources

- **Library docs**: `src/lib/webgpu/README.md`
- **Structure docs**: `src/lib/webgpu/STRUCTURE.md`
- **Component docs**: `src/lib/components/README.md`
- **Learning plan**: `LEARNING-PLAN.md`
- **WebGPU spec**: https://gpuweb.github.io/gpuweb/
- **WGSL spec**: https://gpuweb.github.io/gpuweb/wgsl/

---

Built with Svelte 5, WebGPU, and Deno. Ready for Phase 2! 🚀
