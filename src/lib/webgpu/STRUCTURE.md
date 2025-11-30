# WebGPU Library Structure

This document explains the organization of the WebGPU utilities library.

## Directory Structure

```
src/lib/webgpu/
├── core/               # Core WebGPU initialization
│   ├── device.js       # GPU device & adapter setup
│   ├── canvas.js       # Canvas context configuration
│   └── index.js        # Re-exports
│
├── geometry/           # Vertex data & shapes
│   ├── vertex.js       # Vertex class & builders
│   └── index.js        # Re-exports
│
├── shaders/            # WGSL shader code
│   ├── basic.wgsl      # Phase 1: Basic colored geometry
│   └── index.js        # Shader loading utilities
│
├── rendering/          # Rendering abstractions
│   ├── pipeline.js     # Pipeline creation helpers
│   ├── renderpass.js   # Render pass utilities
│   └── index.js        # Re-exports
│
├── index.js            # Main entry point (re-exports all)
├── README.md           # Usage examples
└── STRUCTURE.md        # This file

Future additions:
├── uniforms/           # Uniform buffer management (Phase 2)
├── camera/             # Camera & controls (Phase 4)
└── textures/           # Texture loading & management
```

## Module Responsibilities

### Core (`core/`)
Handles WebGPU initialization and canvas setup.

**Key Functions:**
- `initWebGPU()` - Initialize adapter & device
- `configureCanvas()` - Set up canvas context
- `setupFullscreenCanvas()` - Auto-resizing canvas

**When to use:** Start of every WebGPU application.

### Geometry (`geometry/`)
Provides clean APIs for creating vertex data.

**Key Classes:**
- `Vertex` - Single vertex with position + color
- `VertexBufferBuilder` - Build vertex arrays
- `Shapes` - Helper for common shapes (triangle, quad, etc.)
- `VertexLayout` - Pipeline vertex layout configuration

**When to use:** Creating any geometry data.

### Shaders (`shaders/`)
Contains WGSL shader source code and loading utilities.

**Key Exports:**
- `Shaders.basic` - Basic vertex + fragment shader
- `createShaderModule()` - Helper to compile shaders

**When to use:** Loading shaders for your pipeline.

### Rendering (`rendering/`)
Simplifies pipeline and render pass creation.

**Key Functions:**
- `createBasicPipeline()` - Create a 2D rendering pipeline
- `beginRenderPass()` - Start a render pass
- `executeRenderPass()` - Execute draw commands

**When to use:** Setting up pipelines and render passes.

## Usage Patterns

### Minimal Example (Phase 1)

```javascript
import {
  initWebGPU,
  configureCanvas,
  VertexBufferBuilder,
  Vertex,
  VertexLayout,
  Shaders,
  createShaderModule,
  createBasicPipeline,
  beginRenderPass
} from '$lib/webgpu';

// 1. Initialize
const { device } = await initWebGPU();
const { context, format } = configureCanvas(canvas, device);

// 2. Create geometry
const vertexData = new VertexBufferBuilder()
  .addVertex(Vertex.create([0.0, 0.5], [1, 0, 0]))
  .addVertex(Vertex.create([-0.5, -0.5], [0, 1, 0]))
  .addVertex(Vertex.create([0.5, -0.5], [0, 0, 1]))
  .build();

const vertexBuffer = device.createBuffer({ /* ... */ });

// 3. Create pipeline
const shader = createShaderModule(device, Shaders.basic);
const pipeline = createBasicPipeline(device, {
  shaderModule: shader,
  format,
  vertexBuffers: [VertexLayout.getLayout()]
});

// 4. Render
function frame() {
  const encoder = device.createCommandEncoder();
  const pass = beginRenderPass(encoder, context.getCurrentTexture().createView());

  pass.setPipeline(pipeline);
  pass.setVertexBuffer(0, vertexBuffer);
  pass.draw(3);
  pass.end();

  device.queue.submit([encoder.finish()]);
  requestAnimationFrame(frame);
}
```

## Design Principles

1. **DRY (Don't Repeat Yourself)**
   - Common patterns extracted into reusable functions
   - Boilerplate reduced to single function calls

2. **Type Safety**
   - JSDoc annotations for all public APIs
   - Works with TypeScript and JavaScript

3. **Progressive Learning**
   - Simple APIs for beginners
   - Advanced options available when needed
   - Clear upgrade paths (2D → 3D)

4. **Self-Documenting**
   - Descriptive function names
   - Comprehensive comments
   - Usage examples in docs

5. **Real-World Patterns**
   - Mirrors production graphics engine architecture
   - Scales from learning projects to real applications

## Extending the Library

### Adding New Shader Types (Phase 2+)

1. Create `shaders/animated.wgsl`
2. Import in `shaders/index.js`:
   ```javascript
   import animatedShader from './animated.wgsl?raw';
   export const Shaders = {
     basic: basicShader,
     animated: animatedShader
   };
   ```

### Adding Uniform Buffers (Phase 2)

Create `uniforms/buffer.js`:
```javascript
export class UniformBuffer {
  constructor(device, size) { /* ... */ }
  update(data) { /* ... */ }
}
```

Then export from `uniforms/index.js` and `webgpu/index.js`.

### Adding 3D Support (Phase 3)

1. Create `Vertex3D` class in `geometry/vertex3d.js`
2. Add depth pipeline helper in `rendering/pipeline.js`
3. Create `camera/camera.js` for view/projection matrices

## Learning Path

**Phase 1** (Current): Use `core/`, `geometry/`, `shaders/basic`, `rendering/`

**Phase 2** (Next): Add `uniforms/` module for animated properties

**Phase 3**: Extend `geometry/` with 3D vertices, add depth support

**Phase 4**: Add `camera/` module with orbital controls

**Phase 5**: Multi-pass rendering, post-processing effects

---

This structure grows with you as you learn WebGPU!
