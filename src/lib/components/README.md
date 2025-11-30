# Reusable Svelte Components

This directory contains reusable UI components following Svelte 5 best practices.

## PhaseCard

A reusable card component for displaying learning phase information.

### Features

- **Dynamic styling** based on phase status
- **Conditional interactivity** (clickable when `href` provided)
- **Svelte 5 snippets** for flexible content (`{@render children}`)
- **Type-safe props** with JSDoc annotations
- **Computed classes** using `$derived` runes

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `phaseNumber` | `number \| string` | Required | Phase number (e.g., 1, 2, "∞") |
| `title` | `string` | Required | Phase title (e.g., "Triangle Renderer") |
| `status` | `PhaseStatus` | `'coming-soon'` | Status badge: `'complete'`, `'in-progress'`, `'coming-soon'`, `'experimental'` |
| `href` | `string \| undefined` | `undefined` | Link URL (card becomes clickable if provided) |
| `children` | `Snippet` | - | Content to render inside card (uses Svelte 5 snippets) |

### Usage Examples

#### Basic Usage

```svelte
<script>
  import PhaseCard from '$lib/components/PhaseCard.svelte';
</script>

<PhaseCard phaseNumber={1} title="Triangle Renderer" status="complete" href="/phases/phase1">
  <ul>
    <li>• WebGPU initialization</li>
    <li>• Vertex buffers</li>
    <li>• Basic shaders</li>
  </ul>
</PhaseCard>
```

#### Coming Soon Phase (Not Clickable)

```svelte
<PhaseCard phaseNumber={2} title="2D Animation" status="coming-soon">
  <p>Learn about uniform buffers and time-based animation</p>
</PhaseCard>
```

#### In Progress Phase

```svelte
<PhaseCard phaseNumber={3} title="3D Cube" status="in-progress" href="/phases/phase3">
  <ul>
    <li>• 3D coordinates</li>
    <li>• Depth testing</li>
  </ul>
</PhaseCard>
```

#### Experimental Phase

```svelte
<PhaseCard phaseNumber="∞" title="Playground" status="experimental">
  <p>Experiment with your own ideas!</p>
</PhaseCard>
```

### Status Configuration

Each status has a specific badge appearance:

- **`complete`**: Green badge, interactive (if `href` provided)
- **`in-progress`**: Yellow badge and border, interactive
- **`coming-soon`**: Gray badge, muted appearance, not interactive
- **`experimental`**: Purple badge

### Styling Details

The component uses **Tailwind CSS** classes with dynamic computation:

- **Base classes**: Border, padding, transitions
- **Status-based classes**: Different colors and opacity
- **Hover states**: Only active when clickable
- **Text colors**: Dynamic based on completion status

### Svelte 5 Features Demonstrated

1. **`$props()` rune**: Modern prop destructuring
2. **`$derived()` rune**: Computed values (replaces `$:`)
3. **`{@render children}`**: Snippet rendering (replaces `<slot>`)
4. **`<svelte:element>`**: Dynamic element type (a vs div)

### Best Practices

✅ **Props are type-safe** with JSDoc
✅ **Default values** for optional props
✅ **Conditional rendering** for interactivity
✅ **Computed classes** prevent repetition
✅ **Semantic HTML** (uses `<a>` when href provided)

### Extending the Component

To add a new status type:

1. Add to the `PhaseStatus` typedef:
   ```javascript
   @typedef {'complete' | 'in-progress' | 'coming-soon' | 'experimental' | 'archived'} PhaseStatus
   ```

2. Add to `statusConfig`:
   ```javascript
   archived: {
     label: 'Archived',
     classes: 'bg-gray-700'
   }
   ```

3. (Optional) Add custom styling in `cardClasses` derived value

---

**Note**: This component uses Svelte 5 syntax. Make sure your project is using Svelte 5.x or later.
