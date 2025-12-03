# Asset Placeholders

This directory contains static assets for the KalaKruti Anand e-commerce platform.

## Structure

```
assets/
├── images/
│   ├── products/     # Product photography
│   ├── patterns/     # Pattern samples
│   └── icons/        # UI icons
└── fonts/            # Custom fonts (if any)
```

## Product Images

Product images should follow this naming convention:

- `{product-id}-{variant-number}.jpg`
- Example: `cc-001-1.jpg`, `cc-001-2.jpg`

### Image Specifications

- Format: JPEG for photos, PNG for graphics with transparency
- Dimensions: 800x1000px (portrait)
- Resolution: 72 DPI for web
- File size: < 200KB (optimized)
- Color space: sRGB

### Optimization

Before uploading images, optimize them using:

- [TinyPNG](https://tinypng.com/)
- [Squoosh](https://squoosh.app/)
- ImageOptim (Mac)
- RIOT (Windows)

## Pattern Images

Pattern samples should be:

- 200x200px thumbnails
- Showing the pattern detail clearly
- Consistent lighting and background

## Icons

UI icons should be:

- SVG format preferred
- 24x24px or 32x32px
- Monochrome or matching brand colors

## TODO

- [ ] Add product photography (6+ products)
- [ ] Create pattern sample images
- [ ] Design custom logo
- [ ] Add social media icons
- [ ] Create favicon set
- [ ] Add Navratri color graphics (optional)
