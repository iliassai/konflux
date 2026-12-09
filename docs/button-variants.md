# Shared UI variants

Konflux uses shared UI components for recurring appearance and interaction patterns. Their variants use semantic classes from `global.css`, so light and dark themes keep the same Nord palette. Use a variant for a repeated meaning or surface; keep one-off layout choices in the screen's `className`.

The gallery is available from **You → Test variants**. It previews text styles, buttons, badges, card surfaces and sizes, selection chips and markers, text fields, switches, checkboxes, modal surfaces, calendar day states, and event accents using the currently selected theme.

## Buttons

```tsx
<Button variant="default" size="xl" onPress={save}>
  <Text>Save</Text>
</Button>
```

Variants: `default`, `destructive`, `destructiveOutline`, `destructiveGhost`, `outline`, `secondary`, `soft`, `ghost`, `link`, and `field`.

Sizes: `sm`, `default`, `lg`, `xl`, `field`, `fieldSm`, `back`, `fab`, and `icon`. Use `className` for layout (for example, `w-full` or `justify-between`). Icon-only buttons need an accessibility label.

## Other shared variants

- `Card`: surfaces `surface`, `soft`, `selected`, `success`, `canvas`; sizes `compact`, `default`, `comfortable`, `roomy`, or `flush`. `CardContent` separately supports `default` and `compact` padding.
- `Text`: semantic roles including `screenTitle`, `pageTitle`, `dialogTitle`, `cardTitleLarge`, `cardTitle`, `compactTitle`, `emphasis`, `microLabel`, `sectionLabel`, `subheading`, `secondary`, `secondaryMedium`, `status`, `bodySecondary`, `caption`, `captionBody`, `captionEmphasis`, and `avatarInitials`, plus to-do states.
- `Badge`: `default`, `secondary`, `destructive`, `positive`, `soft`, or `outline`, with default or compact sizing.
- `SelectionChip`: `solid`, `soft`, `outline`, or `text` appearance, selected state, and `sm`/`md`/`lg` sizing.
- `SelectionIndicator`: radio or checkbox shape, selected state, and `sm`/`md` sizing.
- `TextField`: `sm`/`md` size and default/invalid state.
- `Checkbox`: `sm`/`md` sizing. The RNR switch and checkbox remain available where those components are specifically desired.
- `CalendarDayCell`: week/month layout with selected, today, and outside-month states.
- `EventAccent`: `primary`, `positive`, or `violet` theme accent.
- `modalSurfaceVariants`: sheet and dialog surfaces. `modalBackdropVariants` controls bottom/center alignment and light/default/strong scrims.

## Theme and implementation

Shared component styles live in `components/ui`. Their semantic colors (such as `bg-primary`, `text-muted-foreground`, `border-border`, and `bg-accent-soft`) resolve through the light and dark Nord tokens in `global.css`. For native props that need color strings, `useThemeColors` in `lib/theme.ts` reads those same CSS variables through Uniwind. `NativeTabs`, text input placeholders, and the date/time picker use it. Avoid raw color values in screens. For data-driven color, such as an event's category stripe, define a controlled mapping to theme tokens instead of embedding arbitrary colors.

When a repeated style is needed, first check the shared component and extend it with a named semantic variant if it represents a real reusable state. Do not add variants just to remove every local class: spacing, alignment, and screen-specific composition belong close to the screen.
