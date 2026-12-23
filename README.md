# UdhaarPay · concept prototype

A clickable prototype for **UdhaarPay**, an interest-free credit tab (udhaar) for kirana shops that already use a Razorpay soundbox. The buyer records her own credit on WhatsApp by scanning a brown QR, the soundbox reads it out, and an AI plans the month-end reminders that the shopkeeper approves.

Built by Chirag Khandelwal (2511095) for the Razorpay AI PM take-home, Track 2: Razorpay in Your Pocket.

> Concept only. Every name, number and shop in it is made up, and it is not a Razorpay product.

## Links

- **Live prototype:** [udhaarpay-prototype.vercel.app](https://udhaarpay-prototype.vercel.app/)
- **AI build log:** [AI_BUILD_LOG.md](AI_BUILD_LOG.md): the AI tools used, key prompts and agent setup, what AI did versus what I decided, and known limitations

## What you can try

- **Buyer and shopkeeper side by side.** The buyer phone is on the left (a smartphone with WhatsApp, or a keypad phone with SMS) and the shopkeeper on the right.
- **Four shopkeeper interfaces:** iPhone, Android (Material), Lite (big buttons and read-aloud for first-time phone users) and a web dashboard with analytics, each shown inside a Razorpay-style app with UdhaarPay embedded.
- **Seven languages:** English, Hindi, Bengali, Marathi, Telugu, Tamil and Kannada. Set the site, the shopkeeper app and the buyer's messages separately.
- **Guided story or free tapping.** Sixteen story steps cover setup, the buyer flow, the shopkeeper flow, AI collection, what happens when she doesn't pay, and online business payments (coming soon). Turn on *Free explore* to jump to any screen.
- **All features.** The deck's ten features in its ranked order. Each part of the four built (Must) features has a *Show me* button that opens it on the right device, and an ⓘ with a one-line description. The six later features carry their MoSCoW tag.
- **Soundbox.** It slides in only when it speaks, with a tone and a spoken line in the shop's language. Turn sound on with the speaker button.

Keyboard: ← and → move through the story.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Deploy

On Vercel: Add New → Project → import this repo → Deploy. Vercel detects Vite, so no settings are needed.

## Notes

- Built with Vite and React. There is no backend; all data is synthetic and lives in `src/world.js`.
- The translations in `src/i18n/` are first drafts and should be checked by native speakers.
- Fonts (Inter, Roboto and Noto Sans for each Indic script) are bundled with the site, so it does not call Google Fonts.
