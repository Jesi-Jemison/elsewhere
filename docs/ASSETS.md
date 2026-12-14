# Elsewhere style guide and asset register

Original sprint artwork, 12 December 2026. Owner review pending. Run node icons.mjs to regenerate the scalable 24-unit SVG sources in public. The compass rose is rose.svg. No stock photography or third-party font licences are required. Use photos you have rights to and describe each image.

| Source | Use |
|---|---|
| [i0.svg](../public/i0.svg) | List |
| [i1.svg](../public/i1.svg) | Map |
| [i2.svg](../public/i2.svg) | Gallery |
| [i3.svg](../public/i3.svg) | Table |
| [i4.svg](../public/i4.svg) | Calendar |
| [i5.svg](../public/i5.svg) | Collections |
| [i6.svg](../public/i6.svg) | Nearby |
| [i7.svg](../public/i7.svg) | Dashboard |
| [i8.svg](../public/i8.svg) | Pin |
| [i9.svg](../public/i9.svg) | Import |

Georgia headings at 32 px, system sans body at 16 px. Ink #123d3d on paper #f6f6ee, pine #08645c for actions, mist #dceee5 for hover, ochre #ffbb73 for decorative accents. The rose and contour lines stand in for missing images. Keep status readable in text.

Reusable components in app.js and style.css cover form fields, action buttons, modal forms, grids and photo cards. Mobile wraps navigation, stacks controls and scrolls wide tables inside the table region. Desktop spreads cards and forms across available columns. Keep keyboard focus visible and respect reduced motion. Targets are under 150 KB gzipped JS and 12 KB CSS. Review with real image volumes before raising limits.