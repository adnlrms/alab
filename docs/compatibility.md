# ALAB compatibility (v17)

## Target devices
| Class | Widths | Notes |
|---|---|---|
| Small phone | 320–375 px | Budget Android, iPhone SE |
| Phone | 390–430 px | Most phones |
| Tablet | 768–1024 px | Portrait and landscape |
| Laptop / desktop | 1280–1920 px | Two-column layout from 900 px |

Browsers: Chrome, Safari (iPhone/iPad/Mac), Edge, Firefox, Samsung Internet. Inputs: touch, mouse, keyboard.

## Results (v17, Heat tab "Today's decision")
| Device / setting | Layout | Features | Input | Notes |
|---|---|---|---|---|
| 320 px phone (Chromium, emulated) | ✓ | ✓ | touch ✓ | no sideways scrolling, also at 200% text size |
| 390 px phone, light and dark (Chromium, emulated) | ✓ | ✓ | touch ✓, keyboard ✓ | Add reading, checklist, Details toggle tested |
| 768 px tablet portrait (Chromium, emulated) | ✓ | ✓ | touch ✓ | one column |
| 1024 px tablet landscape (Chromium, emulated) | ✓ | ✓ | touch ✓ | two columns, Details open |
| 1440 px laptop, light and dark (Chromium, emulated) | ✓ | ✓ | mouse ✓ | two columns |
| 1920 px desktop (Chromium, emulated) | ✓ | ✓ | mouse ✓ | two columns, hour chips wrap |
| Safari / iPhone (WebKit) | not tested | | | WebKit engine could not be installed in the test environment; check on a real iPhone |
| Firefox | not tested | | | same reason; check on a real device |

Uses only widely supported features: CSS Grid/Flexbox, `<details>`, `env(safe-area-inset-*)`, localStorage wrapped in try/catch.
