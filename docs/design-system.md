# Bunkie design system

Open [the component gallery](http://localhost:3000/design-system) on the running app to try the components in light, dark, or system mode. The gallery uses sample household expenses and runs without Supabase credentials.

## Foundations

[Global styles](../src/app/globals.css) define the semantic tokens for both themes. Use the Tailwind utilities listed here when building features.

| Role            | Utilities                                    | Use                                               |
| --------------- | -------------------------------------------- | ------------------------------------------------- |
| Canvas          | `bg-background text-foreground`              | Page backgrounds and default text                 |
| Card            | `bg-card text-card-foreground border-border` | Group summaries, forms, and other grouped content |
| Popover         | `bg-popover text-popover-foreground`         | Menus and floating panels                         |
| Primary         | `bg-primary text-primary-foreground`         | The main action in a view                         |
| Secondary       | `bg-secondary text-secondary-foreground`     | Less prominent actions and labels                 |
| Muted           | `bg-muted text-muted-foreground`             | Supporting text, placeholders, and inset surfaces |
| Accent          | `bg-accent text-accent-foreground`           | Hovered or highlighted rows and controls          |
| Input and focus | `border-input ring-ring`                     | Field boundaries and keyboard focus               |
| Destructive     | `bg-destructive text-destructive-foreground` | Irreversible actions                              |
| Success         | `bg-success text-success-foreground`         | Completed, settled, or a positive balance         |
| Warning         | `bg-warning text-warning-foreground`         | An item needs attention                           |
| Information     | `bg-info text-info-foreground`               | Helpful context or a neutral update               |

- Use Geist Sans for UI text and Geist Mono for codes and identifiers. Use `tabular-nums` for amounts in lists and tables so digits line up.
- Start with `text-2xl font-semibold tracking-tight` for page titles and `text-lg font-semibold` for section headings. Use `text-base` for prose, `text-sm` for labels and supporting text, and `text-xs` for concise metadata.
- Use Tailwind's 4 px spacing unit. Typical steps are `gap-2` for related controls, `gap-4` for form fields and card grids, and `gap-6` or `gap-8` between sections. Use `rounded-md` for controls and `rounded-lg` or `rounded-xl` for cards.
- Use borders for inline surfaces and shadows where surfaces overlap. Let grids and action rows wrap or stack on narrow screens.

## Components and patterns

Import primitives from [`src/components/ui`](../src/components/ui).

- **Actions.** Use `Button` for actions and `Button asChild` with a link for navigation. Use the default variant for the main action, outline or ghost for secondary actions, and the destructive variant inside a confirmation flow for deletion. Give icon-only buttons accessible names.
- **Forms.** Pair every input with a visible label. Link help and error text to the input, and apply `aria-invalid` when validation fails. Use the existing form helpers with React Hook Form for validation.
- **Statuses.** Use the `success`, `warning`, and `info` variants on `Badge`. Include a label such as “Settled” or “Payment due” so the meaning is available without color.
- **Expense lists.** Keep the expense title and payer together. Right-align comparable amounts where space allows and include a text label for balance direction.
- **Empty states.** Explain what belongs in the view and provide the next action when the user can add an item.
- **Overlays.** Use the existing dialog, drawer, and dropdown primitives for focus management and keyboard interaction. Supply a descriptive title for dialogs.

Preview new or revised primitives in the gallery. Check keyboard focus, labels, and wrapping on a narrow viewport in both themes.
