# Rooster

A responsive static website for Rooster, a blues and rock band. It includes original SVG artwork, mobile navigation, synthesized riff previews, and a booking form that opens the visitor’s email app.

## Run locally

Requires Python 3 and Node.js/npm. No install or build step is needed.

```sh
npm run dev
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The server binds to loopback only.

## Checks

Requires Node.js 18 or newer.

```sh
npm test
npm run check
```

The tests cover local assets, fragment links, accessibility basics, booking-email generation, and audio scheduling.

## Customize before launch

- Replace the demo `booking@rooster.example` address in `index.html` and `js/booking.js`.
- Add confirmed tour dates to the Live section; the current show card is intentionally marked TBA.
- Replace the synthesized riff previews with licensed recordings when audio is available.
- Review the band copy, artwork, and contact details before publishing.

## Deployment

Publish the repository root on any static web host. There is no server-side runtime or build output.
