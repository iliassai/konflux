# Button variants in Konflux

This guide explains how the shared button works, which styles it offers, and how to use or extend it. The examples match the current implementation in [`components/ui/button.tsx`](../components/ui/button.tsx).

## The basic idea

Use the shared `Button` for actions so screens share the same shape, spacing, press feedback, and theme colors. Choose a **variant** for the action's visual importance and a **size** for its touch target. The component is a React Native `Pressable` styled with Uniwind classes and the app's Nordic theme tokens.

```tsx
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

<Button variant="default" onPress={saveChanges}>
  <Text>Save changes</Text>
</Button>
```

`Button` takes its visible content as children. Use the shared `Text` component inside it: the button provides a text style context, which applies the right foreground color for the selected variant.

## Available variants

| Variant | Use it for | Theme treatment |
|---|---|---|
| `default` | The main action in a section or flow | Nordic primary fill |
| `destructive` | Removing, deleting, or other destructive actions | Nordic negative fill |
| `outline` | A secondary action that should remain easy to find | Background fill and border |
| `secondary` | A supporting action with less emphasis than the primary | Nordic secondary fill |
| `ghost` | A low-emphasis action in a row or compact area | No permanent fill; pressed state uses the accent surface |
| `link` | Inline navigation or a text-like action | Primary-colored text |

Choose a variant by the action's meaning, not just by which color you prefer. Usually a screen should have one visually dominant primary action; use outline, secondary, ghost, or link for supporting actions.

## Use a variant in a screen

```tsx
<Button variant="default" onPress={handleCreate}>
  <Text>Create group</Text>
</Button>

<Button variant="outline" onPress={handleJoin}>
  <Text>Join with invite code</Text>
</Button>

<Button variant="destructive" onPress={handleDelete}>
  <Text>Delete group</Text>
</Button>
```

The button examples screen in **You → Test variants** previews all six styles together. Its route is `/you/button-variants`.

## Sizes and layout

The `size` prop controls the default height and horizontal padding:

```tsx
<Button size="sm" variant="secondary" onPress={handleLater}>
  <Text>Later</Text>
</Button>

<Button size="lg" className="w-full" variant="default" onPress={handleContinue}>
  <Text>Continue</Text>
</Button>
```

Available sizes are `sm`, `default` (the default), `lg`, and `icon`. Add `className` for layout adjustments such as `w-full`, `rounded-xl`, or `justify-between`. Keep a button's colors tied to its semantic variant; if a repeated action needs a different meaning or contrast, add a named variant rather than restyling individual screens.

For an icon-only button, use the `icon` size and give it an accessibility label:

```tsx
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Plus } from 'lucide-react-native';

<Button
  size="icon"
  variant="default"
  accessibilityLabel="Add an item"
  onPress={handleAdd}>
  <Icon as={Plus} />
</Button>
```

## Disabled buttons

Pass `disabled` when the action cannot be taken yet. The shared component dims disabled buttons, and the underlying `Pressable` prevents presses. Keep the reason clear in nearby text when it is not obvious.

```tsx
<Button variant="default" disabled={!formIsValid} onPress={handleSubmit}>
  <Text>Create plan</Text>
</Button>
```

## How the variants are implemented

`buttonVariants` in `components/ui/button.tsx` defines the button surface and layout for each `variant` and `size`. `buttonTextVariants` defines the matching text color and pressed text treatment. Both use semantic Uniwind classes such as `bg-primary`, `text-primary-foreground`, `border-border`, and `text-destructive`, which resolve through the light and dark Nord palettes in [`global.css`](../global.css).

When adding a new variant:

1. Confirm a real screen needs a distinct action role.
2. Add its surface and pressed styles under `buttonVariants` using existing semantic theme tokens.
3. Add its readable text style under `buttonTextVariants` so foreground and background contrast stay paired.
4. Preview it in **You → Test variants** in both light and dark themes.

Prefer adding the smallest useful change to the shared component. Do not create a separate button implementation for a screen that only needs a different width or alignment; those belong in `className`.
