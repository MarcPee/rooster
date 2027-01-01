# Rooster

A responsive static website for Rooster, a blues and rock band. It keeps the uploaded Rooster logo in the header, hero, and footer and uses licensed photography, animated full-site smoke, and a rugged vintage whiskey-label theme with central editable content, mobile navigation, synthesized riff previews, and a booking form that opens the visitor’s email app.

## Run locally

Requires Python 3 and Node.js/npm. No install or build step is needed.

```sh
npm run dev
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The server binds to loopback only.

## Edit site content

Open `js/content.js` in a text editor. Change the text between the single quotes, save the file, and refresh the browser. Do not rename the keys or remove the quotes and commas.

- `brand` controls the ROOSTER name, BLUES & ROCK tagline, and logo alternative text.
- `hero`, `about`, `music`, `shows`, `manifesto`, `booking`, and `footer` control the main website copy. `about` contains the fluent English band story and verified musical influences.
- `gallery` controls the live-gallery heading, introduction, alternative text for all fifteen photos, and photo-viewer labels.
- `contact.email` controls both the visible booking address and the address used by the booking form.
- `shows.events` controls the found event details, booking copy, and source labels. Event years remain marked as “year not listed” until they are confirmed.
- `sources` controls the Cultuurhuis Heerlen and public Facebook source URLs.
- `photo` controls the hero photo credit and source URL.

Online content is curated for accuracy and relevance. Results about other bands with similar names are excluded. No phone number or unlicensed third-party photos are published.

To change the logo, replace `assets/rooster-logo.png` with a new image using the same filename. The current image is 776 × 950 pixels with transparency.

## Edit the visual theme

The colors and fonts are defined at the top of `styles.css`. The rugged whiskey-label theme uses warm near-black surfaces, aged parchment text, copper and subdued whiskey accents, and deep crimson. Headings use Alfa Slab One, labels use Special Elite, and body copy uses Roboto Slab. Slightly rotated headings, double label borders, heavier grain, and animated smoke give the site a worn stage-poster character without copying a drinks brand’s logo.

The hero photograph is `assets/blues-rock-guitar.jpg` by **Andre Moura**, downloaded from [Pexels](https://www.pexels.com/photo/close-up-shot-of-an-electric-guitar-6445429/) and used under the [Pexels license](https://www.pexels.com/license/). It covers the full hero and is reused as a blurred fixed smoke texture behind the site sections. The smoke drifts slowly and the existing reduced-motion rule stops the drift. The image is cropped, darkened, and desaturated with CSS. Attribution is not required but is shown in the hero. The uploaded band logo remains in `assets/rooster-logo.png`, in the header, on the right side of the hero, and in the footer. On narrow screens, the hero logo moves below the copy and aligns right. The favicon is a neutral typographic “R” rather than an additional cartoon character.

## Live photo gallery

Fifteen uploaded live photos from the Belfeld jam session appear in a responsive masonry gallery directly below About. Their original aspect ratios are preserved, with explicit dimensions, native lazy loading, and asynchronous decoding. Alternative text is centrally editable through `gallery` in `js/content.js`.

With JavaScript, each photo opens in a full-screen native dialog viewer. Use the Previous and Next buttons or the left and right arrow keys to browse, and Close, Escape, or the dialog backdrop to exit. The viewer shows the photo number and alternative text, keeps focus inside the dialog, locks background scrolling, and returns focus to the selected photo when closed. Without JavaScript, the gallery remains visible and the viewer stays hidden.

Change the CSS variables in `:root` to adjust the palette. Keep text contrast at or above 4.5:1 for normal-sized text; the automated tests check the key color pairs.

## Browser and accessibility support

The layout uses flexible columns and breakpoints at 1050, 900, 800, 560, and 480 pixels. The root font size remains 100%, browser zoom is not disabled, long text and email addresses can wrap, and the navigation switches to a menu earlier on narrow screens. Reduced-motion, higher-contrast, and forced-colors preferences have dedicated rules. Without JavaScript, the navigation remains usable, the booking form and audio controls are hidden, and a noscript message directs visitors to the booking email link.

## Checks

Requires Node.js 18 or newer.

```sh
npm test
npm run check
```

The tests cover local assets, content bindings, the English About translation, the fifteen-photo live gallery, photo-viewer navigation and accessibility, source-link safety, fragment links, responsive and browser-setting support, accessibility basics, theme colors, WCAG AA contrast, booking-email generation, and audio scheduling.

## Customize before launch

- Replace the demo `booking@rooster.example` address through `contact.email` in `js/content.js`.
- Add confirmed tour dates through the `shows` content; found events remain marked “year not listed” until their years are confirmed.
- Replace the synthesized riff previews with licensed recordings when audio is available.
- Review the band copy, logo, and contact details before publishing.

## Deployment

Publish the repository root on any static web host. There is no server-side runtime or build output.
