# UI Foundation - Simple First

This project follows a simple-first visual strategy during MVP development.

## Why
- Reduce design complexity while product logic is still evolving.
- Keep implementation fast and consistent.
- Enable a future visual redesign with minimal code churn.

## Rules
1. Use semantic tokens from `src/app/globals.css`.
2. Prefer reusable UI utility classes:
- `ui-page`
- `ui-surface`
- `ui-card`
- `ui-muted`
- `ui-input`
- `ui-btn-primary`
- `ui-btn-secondary`
- `ui-link`
3. Avoid hardcoded colors in page files.
4. Keep spacing and radius consistent.

## Restyle Phase (later)
When MVP flows are complete:
1. Update tokens in one place (`globals.css`).
2. Refine utility classes.
3. Keep page structure unchanged where possible.

This approach allows fast iteration now and strong visual redesign later.
