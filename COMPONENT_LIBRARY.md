# AudioSync Component Library

Complete UI component library following Calm Tech design principles.

## Design Philosophy

**"The interface disappears, and the conversation stays in focus."**

- Minimal visual weight
- Reduce cognitive load
- Only essential elements
- Purposeful whitespace
- No shadows, blur, or gradients
- Subtle animations only

## Design Tokens

Located in `client/src/styles/tokens.ts`:

- **Colors**: Background, surface, accent, text, status colors
- **Typography**: Font families, sizes, line heights
- **Spacing**: Consistent spacing scale
- **Border Radius**: Rounded corners
- **Transitions**: Animation timings
- **Z-Index**: Layering scale

## UI Components

### Card

**Variants**: `default`, `elevated`, `interactive`
**Padding**: `sm` (16px), `md` (20px), `lg` (24px)

```tsx
<Card variant="elevated" padding="lg" fadeIn>
  Content
</Card>
```

### Button

**Variants**: `primary`, `secondary`, `ghost`, `danger`
**Sizes**: `sm`, `md`, `lg`
**Features**: Loading state, left icon, full width

```tsx
<Button variant="primary" size="md" isLoading leftIcon={<Icon />}>
  Click me
</Button>
```

### Input

**Features**: Label, helper text, error message, left/right icons, password toggle

```tsx
<Input
  label="Email"
  helperText="We'll never share your email"
  error="Invalid email"
  leftIcon={<Mail />}
/>
```

### Modal

**Sizes**: `sm` (400px), `md` (500px), `lg` (600px)
**Features**: Backdrop click, Escape key, focus trap, body scroll lock

```tsx
<Modal
  isOpen={isOpen}
  onClose={handleClose}
  title="Modal Title"
  size="md"
>
  Content
</Modal>
```

### Tabs

**Features**: Animated underline indicator, keyboard navigation

```tsx
<Tabs
  items={[
    { id: '1', label: 'Tab 1', content: <div>Content 1</div> },
    { id: '2', label: 'Tab 2', content: <div>Content 2</div> },
  ]}
/>
```

### Badge

**Variants**: `default`, `accent`, `success`, `warning`, `error`, `live`
**Sizes**: `sm`, `default`

```tsx
<Badge variant="live" size="sm">Live</Badge>
```

### Avatar

**Sizes**: `xs` (24px), `sm` (32px), `md` (40px), `lg` (48px)
**Features**: Image with fallback to initials, online indicator

```tsx
<Avatar src="/avatar.jpg" name="John Doe" size="md" online />
```

### Spinner

**Sizes**: `sm`, `md`, `lg`
**Design**: Simple rotating circle with accent color

```tsx
<Spinner size="md" />
```

### Toast

Integrated with `react-hot-toast`. Configuration exported from component.

```tsx
import { toastConfig } from '@/components/ui';
<Toaster {...toastConfig} />
```

### Dropdown

**Features**: Keyboard navigation, groups, outside click to close

```tsx
<Dropdown
  trigger={<Button>Menu</Button>}
  items={[
    { id: '1', label: 'Item 1', onClick: () => {} },
    { id: '2', label: 'Item 2', onClick: () => {}, group: 'Actions' },
  ]}
/>
```

### Tooltip

**Positions**: `top`, `bottom`, `left`, `right`
**Features**: Hover trigger, arrow indicator

```tsx
<Tooltip content="Tooltip text" position="top">
  <button>Hover me</button>
</Tooltip>
```

### Divider

**Features**: Horizontal/vertical, optional text, spacing variants

```tsx
<Divider text="or" spacing="md" />
```

### EmptyState

**Features**: Icon, title, description, optional action button

```tsx
<EmptyState
  icon={<Music />}
  title="No sessions yet"
  description="Create your first session to get started"
  action={{ label: 'Create Session', onClick: handleCreate }}
/>
```

### Skeleton

**Variants**: `text`, `circle`, `rect`, `card`
**Features**: Customizable width/height, optional animation

```tsx
<Skeleton variant="card" width="100%" height="200px" />
```

## Audio Components

### Waveform

**Features**: WaveSurfer.js integration, click to seek, progress overlay, loading state

```tsx
<Waveform
  audioUrl="/audio.mp3"
  height={48}
  onSeek={(time) => console.log(time)}
/>
```

### AudioPlayer

**Modes**: Standard or global (bottom-anchored)
**Features**: Play/pause, time display, waveform, volume control

```tsx
<AudioPlayer audioUrl="/audio.mp3" global />
```

### MiniPlayer

**Design**: Compact player for lists
**Features**: Play button + duration only

```tsx
<MiniPlayer audioUrl="/audio.mp3" />
```

### RecordingIndicator

**Features**: Pulsing dot, optional "REC" text

```tsx
<RecordingIndicator showText />
```

## Usage

### Import from Barrel

```tsx
import { Button, Card, Input, Modal } from '@/components/ui';
```

### Individual Imports

```tsx
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
```

## Accessibility

All components include:

- Proper ARIA attributes
- Keyboard navigation support
- Focus management
- Screen reader support
- Semantic HTML

## Animation Guidelines

- **Fade in**: 200ms for modals, cards
- **Scale on press**: 0.98 for buttons
- **Slide transitions**: 8px for modals
- **Pulse**: 1s loop for live indicators
- **No bounce, no dramatic effects**

## Color Usage

- **Accent**: Primary actions, active states
- **Text Primary**: Main content
- **Text Secondary**: Supporting text
- **Text Muted**: Placeholders, hints
- **Status colors**: Use sparingly, contextual only

## Best Practices

1. **Minimal animations**: Only where they add value
2. **No visual noise**: Avoid unnecessary decorations
3. **Consistent spacing**: Use design tokens
4. **Purposeful whitespace**: Don't overcrowd
5. **Clear hierarchy**: Use typography scale
6. **Accessible**: Always consider a11y

## Component Status

✅ All components implemented and typed
✅ Full TypeScript support
✅ Accessibility features included
✅ Calm Tech design principles followed
✅ Production-ready

