---
name: Lumina Aura
colors:
  surface: '#fff8f5'
  surface-dim: '#e1d8d4'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf2ed'
  surface-container: '#f5ece8'
  surface-container-high: '#efe6e2'
  surface-container-highest: '#eae1dc'
  on-surface: '#1f1b18'
  on-surface-variant: '#4f4445'
  inverse-surface: '#34302d'
  inverse-on-surface: '#f8efea'
  outline: '#817475'
  outline-variant: '#d2c3c4'
  surface-tint: '#71585b'
  primary: '#71585b'
  on-primary: '#ffffff'
  primary-container: '#f8d7da'
  on-primary-container: '#755c5f'
  inverse-primary: '#debfc2'
  secondary: '#735c00'
  on-secondary: '#ffffff'
  secondary-container: '#fed65b'
  on-secondary-container: '#745c00'
  tertiary: '#5e5e5c'
  on-tertiary: '#ffffff'
  tertiary-container: '#e0dfdb'
  on-tertiary-container: '#62625f'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#fcdbde'
  primary-fixed-dim: '#debfc2'
  on-primary-fixed: '#281719'
  on-primary-fixed-variant: '#584144'
  secondary-fixed: '#ffe088'
  secondary-fixed-dim: '#e9c349'
  on-secondary-fixed: '#241a00'
  on-secondary-fixed-variant: '#574500'
  tertiary-fixed: '#e4e2de'
  tertiary-fixed-dim: '#c8c6c3'
  on-tertiary-fixed: '#1b1c1a'
  on-tertiary-fixed-variant: '#474744'
  background: '#fff8f5'
  on-background: '#1f1b18'
  surface-variant: '#eae1dc'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-md:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0.01em
  body-md:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-sm:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '700'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  container-padding: 24px
  gutter: 16px
  section-gap: 48px
---

## Brand & Style

This design system is built for a premium DIY crystal jewelry experience, blending the ethereal qualities of gemstones with high-end e-commerce precision. The brand personality is serene, sophisticated, and intentional. It aims to evoke a sense of calm creativity and luxury.

The visual style is **Minimalist with Tactile accents**. It leverages heavy whitespace and a restrained color palette to let the vibrant colors of the crystals serve as the primary visual interest. Subtle gold metallic finishes and soft-focus blurs provide a sense of material quality, mimicking the physical experience of high-end jewelry shopping. The interface follows a "Modern Editorial" aesthetic, prioritizing legibility and a sense of "air" between elements.

## Colors

The palette is rooted in soft, natural tones that complement a wide range of crystal hues without competing with them.

- **Primary (Petal Pink):** A very soft pastel used for subtle backgrounds and primary interactive states.
- **Secondary (Champagne Gold):** A refined metallic tone used for accents, active borders, and premium iconography.
- **Tertiary (Cream/Silk):** The primary surface color, providing a warmer, more luxurious feel than pure white.
- **Neutral (Charcoal Ember):** A soft, warm dark grey for text and functional icons to maintain high legibility without the harshness of true black.
- **Success/System:** Muted sage greens and dusty ambers are used sparingly for functional feedback.

## Typography

The typography strategy employs a "Serif for Soul, Sans for Scale" approach.

**Playfair Display** is used for headlines and product titles to convey elegance and a traditional boutique feel. It should be used with generous leading.

**Manrope** provides a clean, modern contrast for body copy, descriptions, and UI labels. Its geometric but slightly softened terminals maintain the approachable luxury of the app.

**Key Rules:**
- All labels and small captions should use 0.05em letter spacing and uppercase styling to enhance the "luxury brand" feel.
- Ensure a 2:1 ratio for line height on body text to maintain the "airy" feel of the design system.

## Layout & Spacing

The layout utilizes a **Fixed Grid** model for desktop (12 columns) and a **Fluid Grid** for mobile (4 columns).

**Mobile Philosophy:**
- **Margins:** A consistent 24px side margin creates a "frame" around the content, reinforcing the premium gallery feel.
- **Rhythm:** Vertical spacing should be generous. Use 48px or 64px gaps between major sections (e.g., between the 3D bracelet preview and the customization tray).
- **Safe Areas:** Interactive elements like the "Add to Cart" or "Generate Design" buttons should be pinned to the bottom with a frosted glass (glassmorphism) background to ensure visibility over scrolling content.

## Elevation & Depth

Depth is communicated through **Tonal Layers** and **Soft Ambient Shadows** rather than high-contrast separation.

- **Surface Tiers:** The base background is the Tertiary Cream. Product cards and customization trays use pure white surfaces to "lift" slightly.
- **Shadows:** Use extremely diffused shadows with a slight warm tint (`rgba(74, 69, 66, 0.06)`). Shadows should have a large blur radius (20px+) and 0px offset to mimic soft overhead lighting in a jewelry showroom.
- **Glassmorphism:** Navigation bars and floating action buttons use a 20px backdrop blur with a 70% white tint to maintain context while ensuring legibility.

## Shapes

The shape language is organic and soft, mirroring the polished nature of crystal beads.

- **Base Radius:** 8px (0.5rem) for standard inputs and buttons.
- **Large Radius:** 16px (1rem) for product cards and the primary "DIY tray."
- **Interactive Elements:** Selection rings for crystals should be perfectly circular to match the geometry of the product.
- **Borders:** Use 1px "Hairline" borders in Champagne Gold for active states or subtle dividers. Avoid heavy borders that disrupt the airy feel.

## Components

### Buttons
- **Primary:** Champagne Gold background with White text. High-gloss finish or subtle gradient.
- **Secondary:** Transparent background with a 1px Gold border.
- **Tertiary/Ghost:** Text only, using the Bold Label style with an icon.

### Selection Chips (Crystals)
- Square cards with 12px rounded corners.
- Active state: 2px Champagne Gold border with a slight inner glow.
- Labels are placed directly beneath the chip in `label-sm` style.

### Input Fields & Sliders
- **Sliders:** The track should be a thin neutral line; the "thumb" should be a 24px circular Gold or Pearl-textured element to feel tactile.
- **Select Menus:** Use a bottom-sheet pattern on mobile, maintaining the cream background and charcoal text.

### Interactive "DIY" Tray
- A persistent white container with 24px top-rounded corners that slides up.
- Uses a horizontal scroll for bead selection, ensuring the user can see the bracelet preview simultaneously.

### Cards
- No borders. Use the soft ambient shadow to define edges against the tertiary background. 
- Image-first approach with minimal text overlay.