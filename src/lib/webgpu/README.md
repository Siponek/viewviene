# WebGPU Utilities

Clean, type-safe utilities for working with WebGPU in Svelte.

## Vertex System

Located in `vertex.js` - provides a readable API for creating vertex data.

### Quick Examples

#### Basic Triangle

```javascript
import { VertexBufferBuilder, Vertex } from '$lib/webgpu/vertex.js';

const vertexData = new VertexBufferBuilder()
  .addVertex(Vertex.create([0.0, 0.5], [1.0, 0.0, 0.0]))    // Red top
  .addVertex(Vertex.create([-0.5, -0.5], [0.0, 1.0, 0.0]))  // Green left
  .addVertex(Vertex.create([0.5, -0.5], [0.0, 0.0, 1.0]))   // Blue right
  .build();
```

#### Using Hex Colors

```javascript
import { Shapes } from '$lib/webgpu/vertex.js';

const vertexData = Shapes.triangleHex(
  [0.0, 0.5], 0xFF0000,      // Red (#FF0000)
  [-0.5, -0.5], 0x00FF00,    // Green (#00FF00)
  [0.5, -0.5], 0x0000FF      // Blue (#0000FF)
);
```

#### Creating a Quad

```javascript
import { Shapes } from '$lib/webgpu/vertex.js';

// Centered square, cyan color
const vertexData = Shapes.quad(-0.5, -0.5, 1.0, 1.0, [0, 1, 1]);
```

### Pipeline Configuration

Use `VertexLayout.getLayout()` to ensure your pipeline matches your vertex structure:

```javascript
import { VertexLayout } from '$lib/webgpu/vertex.js';

const pipeline = device.createRenderPipeline({
  // ... other config
  vertex: {
    module: shaderModule,
    entryPoint: 'vs_main',
    buffers: [VertexLayout.getLayout()]  // ← Use this!
  }
});
```

### Why This Approach?

**Before** (hard to read, error-prone):
```javascript
const vertices = new Float32Array([
  0.0, 0.5, 1.0, 0.0, 0.0,    // What does this mean?
  -0.5, -0.5, 0.0, 1.0, 0.0,
  0.5, -0.5, 0.0, 0.0, 1.0
]);
```

**After** (self-documenting):
```javascript
const vertices = new VertexBufferBuilder()
  .addVertex(Vertex.create([0.0, 0.5], [1.0, 0.0, 0.0]))  // Clear intent!
  .addVertex(Vertex.create([-0.5, -0.5], [0.0, 1.0, 0.0]))
  .addVertex(Vertex.create([0.5, -0.5], [0.0, 0.0, 1.0]))
  .build();
```

### Extending for 3D

When you move to Phase 3 (3D), you can create a `Vertex3D` class:

```javascript
export class Vertex3D {
  constructor(x, y, z, r, g, b) {
    this.x = x; this.y = y; this.z = z;
    this.r = r; this.g = g; this.b = b;
  }

  static get COMPONENT_COUNT() { return 6; } // x,y,z,r,g,b
  static get BYTE_SIZE() { return 24; }
}
```

Same pattern, just more components!
