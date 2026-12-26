# 9Basta design system

The tokens are in `src/styles/index.css`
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

`night`, `night-deep`, `night-raised`, `night-line`, `dust` and `lamp` belong to the Chhutti page only. See "Chhutti, the one dark page".

## Type

Three faces on every page, plus one for the home page and Chhutti, all SIL Open Font License, served from fontsource. The idea is a school notebook, grown up: a
printed heading, a Hindi line in a poster hand, and notes in the margin in pen.

| Token | Face | Use |
|---|---|---|
| `font-display` | Bricolage Grotesque (variable: weight 200–800, width 75–100, optical size 12–96) | Headings in sentence case, weight 700, tracking built into `text-display-sm` to `-xl` (fluid clamp) |
| `font-sans` | Bricolage Grotesque | Everything else. Body is 17px |
| `font-dev` | Yatra One | Hindi (`lang="hi"`): the brand line, city names. Set it a step larger than the English next to it |
| `font-wide` | Mona Sans (variable: weight 200–900, width 75–125) | The whole Chhutti page, and headings on the home page. Headings use the `headline` utility, its widest and heaviest cut |
| `font-note` | Caveat (variable weight) | Handwriting only: `HandNote`, the values written on the name slip. Never for body copy or buttons |

- **No all-caps labels and no monospace.** Prices, counts and member numbers use `tabular-nums` in the body face.
- **One loud element per page:** the drop or roll number, set `font-extrabold font-stretch-condensed`.
- Latin Bricolage is about 130 KB (woff2). Yatra and Caveat load only when a glyph on the page needs them.
- The 3D textures draw text on a canvas, so `src/features/bag3d/textures.ts` names the font directly. Change both together.

## Grounds and textures

| Utility | Use |
|---|---|
| `bg-wash` | The page ground: haldi light top right, a haldi and mitti glow low down, over `cream`. Fixed behind the whole site on `body::before`, so sections stay transparent |
| `bg-morning` | The home hero: haldi light that melts into the page. `Sun` moves inside it |
| `bg-sun` | The bright haldi gradient behind the Klub page's join form |
| `bg-grad-haldi`, `-ink`, `-mitti` | Card grounds for the Klub perks |
| `bg-ruled` | Notebook paper: a red margin at 44px and blue rules every 28px. The name slip and the founder card |

Section grounds are transparent over the wash, or `bg-paper/60` for a quieter band. Don't add flat white sections.

## Shape and depth

- **Radius:** `sm` 8 to `md` 12 for controls and `card` 16 for cards, then `tile` 18, `panel` 22 and `stage` 28.
  The bigger the surface, the bigger the radius. Buttons and chips are pills.
- **Shadows:** a hard ink offset (`shadow-stamp`, `shadow-lift`), like a printed tag. It is not a soft blur.
  The only blurred shadow is `shadow-menu`, for floating menus.
- **Motion:** `ease-soft`. Buttons lift 2px on hover and press flat on click, and linked cards lift 2px.
  Nothing animates on scroll, except on the Chhutti page.

## The home page

Chhutti's look in daylight: one very large headline per section, one real thing to look at, lots of room. No stamps, no tags
hanging over cards, no words hidden behind a bag.

- **Hero:** the 3D bag stands in the light with nothing around it. `Sun` (`components/brand/`) is one layer that leans a few pixels
  towards the mouse. Keep it faint and slow: a brighter, faster one was too much.
- **Scenes** (`scenes.ts`): four flat, bright cards, each with a still of one of our bags, one handwritten note and one link to that exact
  bag. The stills are renders of the 3D models (`images/`), and the line under the cards says so. Render them again when a model changes.
- **Make it yours:** the name you type fills the wall behind the bag. `letterSize.ts` works out the size from measured letter widths, so
  any name fits. The ground changes with the bag colour (`stageLook.ts`).
- **Klub:** the name typed here appears on the slip and goes to the join form through router state, never the address bar.
- **The name slip** (`MemberCard`) takes its height from what is written on it. Don't give it a fixed shape: that is what cut it off.

## Chhutti, the one dark page

`/klub/chhutti` is the run club: real photos on black, one yellow light, very large type. The rest of the site stays on haldi and cream.

- **What it sells:** childhood. School, the last bell, gully cricket, games everyone still knows. Every section should make someone
  remember something first and explain second.
- **Words:** plain English. Hindi only where there is no English word (gully, tiffin, stapu). No Devanagari headings and no slang lines.
- **Turning a page dark:** the route sets `handle: { ground: 'night' }`, which turns the nav and footer black and drops the
  running strip. The page wraps itself in `data-ground="night"`, which swaps `ink`, `cream`, `paper`, `muted` and `mitti` for night values,
  so `Field` and the other shared components work unchanged. A light island inside it (the shop panel) uses `data-ground="cream"`.
- **Colour:** `night` for the ground, `night-deep` behind photos, `night-raised` for cards, `night-line` for rules, `chalk` for text,
  `dust` for secondary text. `lamp` is the only bright colour: the main action, a hovered row, the logo on the band.
- **Photos:** in `features/chhutti/photos/`, listed in `photos.ts` with alt text and a smaller copy for phones. They come from
  Wikimedia Commons under licences that allow commercial use, and stand in until Chhutti has photos of its own. Every photo needs a
  line in `PHOTO_CREDITS`; the page prints them at the end and says none of them show Chhutti. No recognisable faces.
- **On other pages:** the home page shows the same opening in daylight (`ChhuttiTeaser`): the raised hand in front of the word, on
  `bg-golden-hour`, a 4 pm sky that melts into the cream. The word stretches with the scroll and the mouse moves the sun. The Klub banner
  is the only dark band outside this page. Wherever the photos appear, say they are not ours and link to the credits.
- **Light:** `Torch` darkens a photo except for one soft circle, which follows the mouse. `Glow` is the faint yellow light on plain
  black. Both use `usePointerLight`, which draws only while the light is moving and ignores touch.
- **Scroll:** `useScrollProgress` writes how far a block has scrolled into its `--p`, and CSS does the rest, so scrolling never renders
  React. Tailwind can't see class names built at runtime, so pass changing values through `style`.
- **The wristband is black with the yellow logo mark and nothing else:** no wordmark, no name, no house colour. In the hero it is drawn
  onto the photo; in the sign-up section it is the page's only 3D scene, loaded when you get near it. WebGL colours are in `colours.ts`
  and mirror the CSS tokens.
- **The Desk Rave** is the crowd making its own beat: four houses, one sound each, then silence, then the bell. `beat.ts` runs the sound,
  the pads and the lights, so they cannot drift apart. Lights pulse twice a second at most; keep it under three.
- **The 3D hand:** built from the MakeHuman base mesh and skins (CC0, no credit needed). `scripts/build-hand.mjs` makes `hand.bin` and
  `scripts/build-skin.html` the skin pictures. Edit the scripts, not the files. `skin.ts` patches one line of three.js's lighting to
  soften the shadows; `skin.test.ts` fails if an upgrade moves that line.
- **Made-up lines:** the questions in "You could ask" and "They could ask you" are examples written by us. Never present them as quotes
  from members.
- **Proxy links** carry a friend's first name after the `#`, so it never reaches a server. `proxy.ts` accepts letters only.
- **Without motion or WebGL:** under reduced motion every block rests at its finished state, with all words lit. The pause switch stops
  the lights. Without WebGL the wristband is a drawing.

The header publishes two measured heights. `--nav-height` is the menu bar, the only part that stays on screen on a phone: use it for
sections that stick under it. `--top-height` is the announcement and the menu bar together: use it for a first section that fills the rest
of the screen. Never a fixed number: the announcement takes two lines on a phone.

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
`gathriParts.tsx`. `HandNote` is a Caveat note with a drawn arrow, placed only on a clear, flat ground. `TaglineStrip` is the running strip
above the footer: plain English lines in the `headline` cut, very large, with a Jaali charm after each. The second copy is hidden from
screen readers. It stops on hover and with the pause switch, and rests under reduced motion. The Chhutti page leaves it out.

**The Core 22L** has a double-stitched main zip, a top zip, a webbing belt with haldi tacks and two buckles, a woven label, a full front pocket
with its own zip, and side pockets. The 3D model (`features/bag3d/BagModel.tsx`) and the flat drawing (`BagIllustration`) show the same parts in
the same places, so change both together. Trims are ribbons laid on the body's formula (`ribbon.ts`), with small painted textures.

## The first screen

The top of the home page is one word from edge to edge, the bag standing in front of it, and the spacebar. Around it: the Hindi line, the two
bag names, one button. Nothing else goes there, and nothing glows brown. Anything more about a bag goes in a screen of its own further down, as
the charms and the waitlist do in `pages/home/CharmSection.tsx`.

### The intro

The first time the home page opens in a visit, Gathri lands and turns into the bag (`public/intro/`, 4.5 s, no sound), then the yellow lifts
off the page that loaded behind it. `public/intro.js` runs it before the app. It stays off a refresh, every other page, links to a section,
reduced motion and data saver, and a tap, a key or a scroll ends it. `wide.mp4` is for screens wider than tall, `tall.mp4` for the rest. A new
video needs both shapes, the yellow `GROUND` from the script behind it, and about 250 kB at most.

## One thing to do on every page

Each page has a single physical action, made of real photographs. It answers your hand and nothing else moves to compete with it.

| Page | What you do | Where |
| --- | --- | --- |
| Home | Hold the spacebar: the bag opens and a day's belongings fly out | `pages/home/hold` |
| Chhutti | Hold out the last minute of the last period till the bell | `features/chhutti/lastPeriod.ts` |
| Shop | Bags on hooks outside a classroom: brush past, pull or swipe and they swing | `features/catalog/useSwings.ts` |
| Klub | Sign a white school shirt with your finger, mouse or keyboard, and save the picture | `features/shirt` |
| Bag pages | Pack it: drag or tap real things into your bag, and it zips up | `features/belongings/PackIt.tsx` |
| Page not found | Lost property you can pick up and throw | `features/belongings/LostProperty.tsx` |

- **The place is always black and white.** Only the belongings, the bag and the yellow of the key have colour. While you hold, the photo
  gets brighter and loses its grain. It never turns into colour.
- **Real photos only,** of things people really carry. No drawings, no models, no computer-made pictures, no other brand's logo in view.
- **One number runs each of them.** `Opener` (how far open the bag is) and `LastPeriod` (how much of the minute has gone) are read by the
  picture, the key and the sound, so they can never disagree. Holding is slow, letting go snaps back.
- **The film after the bell** (`features/chhutti/film`) is AI-made, and the page says so. It is black and white except the ball, ends with the ball
  filling the screen, and plays to its end even if the key is let go. It is fetched whole and played from memory, because our server cannot send
  video in pieces and iPhones need that. No film, or reduced motion: the photo of the maidan. Replace it with a real one after the first run.
- **The key** (`components/ui/SpaceKey.tsx`) is an outlined cap on its own edge. It sinks 8px and fills left to right with `--fill`.
  Read it as part of a sentence: "Hold [spacebar] to open it". On a phone, and with motion off, it says "this".
- **Space still works as usual.** A quick tap scrolls the page. Fields, dialogs and buttons reached with the keyboard keep their space.
  `useHoldKey` has the rules and their tests.
- **Nobody has to hold or drag.** A tap on the key holds it for you, a tap on a thing packs it, and both work from the keyboard. Without
  motion things are simply there or not, and the spacebar is left alone.
- **Sound** is made in the browser, only after a press, and has its own switch.

### Places and belongings

Everything is in `features/belongings`: `things.ts` (cut-outs), `places.ts` (backgrounds), `bagfuls.ts` (what goes with which day; Home and
the bag pages share it) and `credits.ts`. The types make sure nothing is missing a credit.

- **Places load straight from Unsplash.** Their rules want photos found through the API to come from their servers, with the address they
  gave us. `sat=-100` makes them black and white before they are sent. `img-src` in `public/_headers` allows `images.unsplash.com`.
- **Cut-outs are our own edits,** so they live in `photos/`: webp, longest side about 600px, under 70 kB.
- **Props** (`props.ts`: hook, shirt, wall) hold a scene together. The wall is `SchoolWall`: a real one, the lower half painted darker like every
  Indian school's. The shirt starts with a few unsigned notes. Never sign them with made-up people.
- **Pictures of our own bags** (`features/catalog/images`) are taken from the 3D models, straight on. Take them again if a model changes, and
  replace them with photos once there are samples. A bag with no picture of its exact colour is drawn instead.
- **Credit both** the photographer and Unsplash, with links. Then call the photo's `download_location` once, which is how they count use.
- **The API keys stay in `.env`** and are only for finding photos on a developer's computer. Never give them a `VITE_` name: everything
  with that name is public. The site itself doesn't need them.

## The dark theme

Black, off-white and one mustard light, like a power cut with a single bulb left on. **It is the default**; the light theme is chosen with the switch in the nav
(`LightSwitch`, a zip that opens on the night), kept in localStorage by `src/hooks/useTheme.ts`, and set as `<html data-theme="dark">`.

- **Tokens swap, names keep their jobs.** `ink` is text, `cream` the page, `paper` a raised surface, `mitti` the accent, `action` the
  main button. Use those and a component works in both themes. Reach for `dark:` only when the design itself changes.
- **Coloured cards and slips of paper** carry `data-ground="bright"`: their own light colours come back inside.
- **`night`, `lamp`, `chalk-fixed`** never change.
- **Every page has both themes, except Chhutti.** It is always black and has no switch: its route says `handle: { ground: 'night' }`,
  and `public/theme.js` skips its path. A test keeps the two in step. It sits on the light tokens (`THEMELESS_PAGE_THEME`), whatever the default is.

## Titles and link previews

All in `src/constants/meta.ts`. One idea runs through them: **backpacks for backbenchers**, and each page is a moment from school.
Inner pages read `Page | its moment | 9Basta`; the home page leads with the name. Use a pipe, never a colon or a dot. Keep titles
under 60 characters and descriptions under 160 (a test checks both), and don't put drop sizes, prices or dates in them.

`build/pageMeta.ts` writes one HTML file per page with its own tags, because WhatsApp and Instagram never run our JavaScript.
A new page needs an entry in `PAGE_META` and a 1200 x 630 card in `public/share/`. If the domain changes,
change `SITE_URL` too: link previews need a full address for the picture.

## Copy

Sentence case on buttons and labels, with a verb and an object ("Get my number", "Continue in the builder").
No arrows in button text. Hindi appears as a second voice beside English, never in place of it. Errors say what
happened and what to do next.

The home page and the Chhutti page speak plain English, with the Hindi brand line `बस्ता, बड़ा हो गया।` (in `src/constants/copy.ts`) as the
one Hindi moment. Other pages still have some casual Hinglish. Either way, write the way a college friend texts. Don't
say "lifetime", "for life" or "Made in Kanpur", and don't promise a repair term the brand hasn't set.
