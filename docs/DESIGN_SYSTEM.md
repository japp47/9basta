# 9Basta design system

The brand comes from the original mockups in `design-reference/`. The tokens are in `src/styles/index.css`
under `@theme`, and Tailwind turns each one into a utility (`--color-haldi` becomes `bg-haldi`, `text-haldi` and so on).
Tailwind's default palette is switched off (`--color-*: initial`), so only brand colours exist.

## Colour

| Token | Hex | Use |
|---|---|---|
| `ink` | #1C1714 | Text, dark grounds, the ink button, the hard stamp shadow |
| `haldi` | #E3A21A | Turmeric. The Klub band, the hero stage, highlights on dark |
| `mitti` | #B4532A | Clay. The primary button, focus ring, prices and live markers |
| `cream` | #FBF4E3 | The page ground, under `bg-wash` |
| `chalk` | #F7F4EE | Quiet fills inside cards |
| `paper` | #FFFFFF | Cards and inputs |
| `sand` | #F1E6CF | Product card ground |
| `body` / `muted` | #3C3934 / #5E5A54 | Body copy and secondary text, both AA on chalk and paper |
| `line` / `line-strong` | #E7E2D8 / #D9D3C7 | Borders |
| `neem`, `forest`, `rose`, `neel`, `stone` | | Bag and city colours. Use them for the product, never as UI accents |

The 3D scene can't read CSS variables, so it uses the same values from `BRAND` in `src/constants/colours.ts`.
Change both together.

## Type

Three faces, all SIL Open Font License, served from fontsource. The idea is a school notebook, grown up: a
printed heading, a Hindi line in a poster hand, and notes in the margin in pen.

| Token | Face | Use |
|---|---|---|
| `font-display` | Bricolage Grotesque (variable: weight 200–800, width 75–100, optical size 12–96) | Headings in sentence case, weight 700, tracking built into `text-display-sm` to `-xl` (fluid clamp) |
| `font-sans` | Bricolage Grotesque | Everything else. Body is 17px |
| `font-dev` | Yatra One | Hindi (`lang="hi"`): the brand line, the scene words, city names. Set it a step larger than the English next to it |
| `font-note` | Caveat (variable weight) | Handwritten notes only: `HandNote`, the values written on the name slip. Never for body copy or buttons |

- **No all-caps labels and no monospace.** Prices, counts and member numbers use `tabular-nums` in the body face.
- **One loud element per page:** the drop or roll number, set `font-extrabold font-stretch-condensed`.
- Latin Bricolage is about 130 KB (woff2). Yatra and Caveat load only when a glyph on the page needs them.
- The 3D textures draw text on a canvas, so `src/features/bag3d/textures.ts` names the font directly. Change both together.

## Grounds and textures

| Utility | Use |
|---|---|
| `bg-wash` | The page ground: haldi light top right, a haldi and mitti glow low down, over `cream`. Fixed behind the whole site on `body::before`, so sections stay transparent |
| `bg-sun` | The bright haldi gradient for the Klub bands and the hero stage |
| `bg-grad-haldi`, `-ink`, `-mitti`, `-neem` | Card grounds for the scene cards and Klub perks |
| `bg-ruled` | Notebook paper: a red margin at 44px and blue rules every 28px. The name slip, the founder card, the builder preview |
| `stamp-edge` | A perforated postage-stamp edge (6px bites). Needs at least 12px of padding |

Section grounds are transparent over the wash, or `bg-paper/60` for a quieter band. Don't add flat white sections.

## Shape and depth

- **Radius:** `sm` 8 to `md` 12 for controls and `card` 16 for cards, then `tile` 18, `panel` 22 and `stage` 28.
  The bigger the surface, the bigger the radius. Buttons and chips are pills.
- **Shadows:** a hard ink offset (`shadow-stamp`, `shadow-lift`), like a printed tag. It is not a soft blur.
  The only blurred shadow is `shadow-menu`, for floating menus.
- **Motion:** `ease-soft`. Buttons lift 2px on hover and press flat on click, and linked cards lift 2px.
  Nothing animates on scroll.

## Components

All in `src/components/ui/`. Reuse them. Don't restyle a copy.

| Component | Notes |
|---|---|
| `Button`, `ButtonLink` | Variants `primary` (mitti), `ink`, `haldi`, `outline`, `ghost`. Sizes `sm` 40px, `md` 52px, `lg` 60px. `isLoading` disables the button and announces it. One primary action per view |
| `Field` | Label, hint and error, wired with `aria-describedby` and `aria-invalid` |
| `Swatch`, `ToggleChip` | Radio and checkbox semantics for the colour, patch and add-on pickers. Inside a `radiogroup`, arrow keys move the choice (`lib/moveRadio.ts`) |
| `ProgressBar` | The drop counter and vote bars. Always labelled |
| `Sheet` | Radix Dialog: right drawer, bottom sheet or full screen. Traps and restores focus |
| `Skeleton`, `EmptyState`, `QueryError` | The loading, empty and error states every async view needs |

## Layers

The header is `z-40` at every width and must stay positioned (`sticky` or `relative`, never `static`). Its bar has a
backdrop blur, which traps the shop panel's own z-index inside it, so the header's level is what keeps the panel above
the page. Floating controls are `z-50`, the sheet overlay `z-60` and sheets `z-70`. Page content sets no z-index
above 10.

## Brand art

`Gathri` (the mascot, with moods and a motif per city), `JaaliIllustration` and `BagIllustration` (the SVG Jaali
20L and Core 22L, also the 3D fallbacks), `Charm` (the six Jaali charms, one line weight on a 64px grid), `CityTag` and `Wordmark` live in `src/components/brand/`. The Gathri motif for each city is drawn in
`gathriParts.tsx`. `HandNote` is a Caveat note with a drawn arrow (`down-left`, `down-right`, `up-left`,
`up-right`), placed only over a light ground. `TaglineStrip` is the Hinglish marquee above the footer: two copies,
the second hidden from screen readers, paused on hover and focus and by reduced motion.

## Copy

Sentence case on buttons and labels, with a verb and an object ("Get my number", "Continue in the builder").
No arrows in button text. Hindi appears as a second voice beside English, never in place of it. Errors say what
happened and what to do next.

The voice is casual Hinglish, written the way a college friend texts: "Zip toota? Free mein theek.", "Only 300.
Phir khatam.". The lines live in `src/constants/copy.ts`; the Hindi brand line is `बस्ता, बड़ा हो गया।`. Don't
say "lifetime", "for life" or "Made in Kanpur", and don't promise a repair term the brand hasn't set.
