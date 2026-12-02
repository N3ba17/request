---
paths:
  - 'resources/js/**'
---

# Js

## Regenerate Wayfinder with --with-form
Run `php artisan wayfinder:generate --with-form` (not bare `wayfinder:generate`). vite.config.ts sets `wayfinder({ formVariants: true })`, so pages call `store.form()` on generated routes. A bare regenerate strips the `.form()` variants and breaks auth/settings pages at runtime.
