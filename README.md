# Rooster

A responsive static website for Rooster, a blues and rock band. It includes the uploaded Rooster logo, central editable content, mobile navigation, synthesized riff previews, and a booking form that opens the visitor’s email app.

## Run locally

Requires Python 3 and Node.js/npm. No install or build step is needed.

```sh
npm run dev
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The server binds to loopback only.

## Edit site content

Open `js/content.js` in a text editor. Change the text between the single quotes, save the file, and refresh the browser. Do not rename the keys or remove the quotes and commas.

- `brand` controls the ROOSTER name, BLUES & ROCK tagline, and logo alternative text.
- `hero`, `about`, `music`, `shows`, `manifesto`, `booking`, and `footer` control the main website copy.
- `contact.email` controls both the visible booking address and the address used by the booking form.
- `shows.status` and `shows.cardDescription` are the places to add confirmed show information.

To change the logo, replace `assets/rooster-logo.png` with a new image using the same filename. The current image is 776 × 950 pixels with transparency.

## Checks

Requires Node.js 18 or newer.

```sh
npm test
npm run check
```

The tests cover local assets, content bindings, fragment links, accessibility basics, booking-email generation, and audio scheduling.

## Customize before launch

- Replace the demo `booking@rooster.example` address through `contact.email` in `js/content.js`.
- Add confirmed tour dates through the `shows` content; the current show card is intentionally marked TBA.
- Replace the synthesized riff previews with licensed recordings when audio is available.
- Review the band copy, logo, and contact details before publishing.

## Deployment

Publish the repository root on any static web host. There is no server-side runtime or build output.
