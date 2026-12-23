# UdhaarPay · AI build log

Chirag Khandelwal · 2511095 · Razorpay AI PM assignment, Track 2: Razorpay in Your Pocket · last updated 24 Dec 2026

Deliverables: one-page product note, 90-second video, [prototype](https://udhaarpay-prototype.vercel.app/) (code in this repo), 10-slide pitch deck and this log.

## 1. AI tools and models used

I used one AI assistant, **Claude (model: Claude Opus 5.5, by Anthropic)**, in the Claude app for every deliverable. Claude ran its own sub-agents for research and review, and these ran on Claude too.

| Model | Used for |
| --- | --- |
| Claude Opus 5.5 | Research, analysis, writing, code, translation, the slides and the review |

**Other tools used:** Kokoro (kokoro-onnx 0.6.1, open-source text-to-speech, for the soundbox's spoken line in the video), Vite and React (the app), GitHub and Vercel (hosting and Vercel Web Analytics), Playwright (headless-browser tests and filming the video scenes), ffmpeg (video encoding), numpy and scipy (music bed and soundbox tones), PocketSphinx (offline speech recognition, used only to check the video's audio), pptxgenjs and LibreOffice (the one-pager and its PDF), and the Inter font.

## 2. Key prompts, workflows and agent setup

**Workflow.** It started with research. I gave Claude my idea and the assignment brief, and we brainstormed the product together. Claude then gathered public sources into one evidence file.

Next I asked Claude to set up three agents to test the idea against that evidence:

1. **Positive agent:** made the strongest case for why the idea would work.
2. **Negative agent:** made the strongest case for why it never would.
3. **Decision maker:** weighed both cases and made the final call.

The decision maker's call set the direction. From there the work went to the product flows, the video, the prototype, the one-pager and the deck, then a review that sent me back to rebuild. Each deliverable was built more than once over 22 and 23 December.

**Agent setup.**

| Stage | Setup |
| --- | --- |
| Research | One evidence file from public sources (Razorpay docs, NPCI, RBI, WhatsApp pricing, the LBS kirana study, rivals' results), which the three agents above argued from. |
| Build and test loop | I designed how the website should look. Claude wrote the code, built it, and ran Playwright scripts that click through every story step and every *Show me* button on each device. It read the screenshots, fixed what was wrong, pushed to GitHub and checked that the Vercel deploy succeeded. |
| Video | I gave the concept, the flow and the direction, and decided how, what and when to animate. Claude built the scenes as an animated web page, filmed it frame by frame and encoded it scene by scene. My recorded voiceover was added on top without re-encoding the audio. |
| Deck | Built in Claude's slide editor. I reworked it with comments on the slides, which Claude answered and applied, and with Claude working inside the deck. |
| Review | An independent agent that had not seen the work being made scored the video and prototype against the brief's scorecard and checkpoints. It found 3 critical and 8 major shortfalls. Before submitting I asked Claude to review all deliverables again. |

**Key prompts:**

1. **Raw idea prompt:** "My idea is a QR for small kirana shops, chai tapris and paan shops. Every scan opens two modes: Pay now, a normal UPI payment in the buyer's own app, and Pay later. Pay later asks the buyer for an amount and a promise date. The soundbox then announces the promise. How do we avoid login friction for the buyer? Can we partner with UPI apps? Can the data feed credit lending and factoring? Is this a good fit for Razorpay, and how could Razorpay beat the existing khata apps as a late entrant?"
2. **Three agents:** "Create three agents: one positive, one negative and one decision maker."
3. **Evaluation agent:** "Set up an independent agent that evaluates the video and prototype against the brief's scorecard the way the panel would, and lists everything that falls short."
4. **Video:** "Show in the video that Ramesh's WhatsApp messages can flow to Razorpay through Meta API notifications."
5. **Product frame:** "In the prototype and the pitch deck, the device mockup should look like the Razorpay app, with UdhaarPay embedded inside it."

## 3. AI output I rejected or corrected, and why

**The buyer's scan.** Claude's buyer flow relied on a scan of the shop's QR opening WhatsApp. I rejected it: a buyer at a kirana scans with a UPI app, and a UPI app reads a QR as a payment, so it cannot open WhatsApp. The fix became the core of the design: a separate **brown QR** for credit, a "scan with camera" sticker beside it, and Ramesh recording the entry himself if a buyer scans with a UPI app anyway.

Other corrections:

| What went wrong | Caught by | Fix |
| --- | --- | --- |
| The deck listed features the prototype showed only inside the guided story | Me | Finished the partly built Musts and added an All features page with a *Show me* button for each part |
| The video and the prototype used different customers, dates and AI plans under the same names | Me | Moved the prototype onto the video's data and timeline |
| The first drafts had no business case, no success metrics and no reason AI beats a fixed rule | Review agent | Added the ₹11 cost, what Razorpay gets back, the pilot metrics and the Mohan and Sunita example |
| The video's brown QR said "Buy now, pay later", which reads as lending | Final Claude review | Re-rendered that scene to say "Add to your tab at this shop"; the voiceover is untouched |

## 4. What AI did versus what I decided

**Claude did:** the research and evidence file, the opposing-agent analysis, all code (about 4,100 lines across 24 commits), the translations into six Indian languages, building and encoding the video scenes to my direction, the music and soundbox voice, the one-pager layout, the first drafts of the deck, and the test scripts and visual checks.

**What it sped up:** I estimate this would have taken me about 200 hours without AI, or roughly two months at four hours a day. With Claude it took three days, 22 to 24 December. The biggest savings were in writing the code, translating the app into six languages, and testing every screen after each change.

**I decided:**

| Decision | What I decided |
| --- | --- |
| Track | Track 2, Razorpay in Your Pocket, built around a kirana's credit book |
| Website design | How the prototype site should look |
| Video direction | The concept, the flow and the direction, and how, what and when to animate |
| Who records credit | The buyer, on her own WhatsApp, through the brown QR (see section 3) |
| Whose number | The shop's own WhatsApp Business number, not Razorpay's |
| Household tabs | My idea: one family, one payer, one reminder. Claude worked out the consent steps |
| Supplier pay later | Shown as "coming soon", after the pilot, so the deck shows where this leads |
| Rules | I asked for a regulatory check (DPDP, RBI lending rules, GDPR) before settling consent and the interest-free tab |
| Scope | Features ranked by RICE with MoSCoW; the four Musts are what the prototype builds |
| How much the AI does alone | Auto-send is built but off by default; in the pilot Ramesh approves every plan |
| Deck | Read without a presenter, no point repeated, at most 10 slides |
| Review | An independent agent scores the work as a panel would, and the video and prototype are rebuilt to tell one story |

## 5. Known limitations, risks and verification steps

**Limitations**

- Nothing is live. No Razorpay, WhatsApp, Meta or NPCI system is called. The WhatsApp chats, soundbox, SMS, payments, webhooks and the AI plan (scripted, no live model) are simulated, and every customer, shop and amount is synthetic.
- The market case rests mainly on one LBS study of 26 Mumbai grocery shops. A pilot would need to confirm it in other cities.
- The ₹11 a shop a month cost assumes about 80 reminders at Meta's current India price of ₹0.115 per utility message plus GST. Meta can change that price.

**Risks**

- A wrong reminder can cost a shop a regular customer. The design limits this: Ramesh approves every plan in the pilot, auto-send is off by default, reminders go only between 9 am and 7 pm, at most 2 a week, and only to buyers who opted in, who can reply STOP.
- The tab is interest-free and record-only, but a legal check that it is not lending under RBI's Digital Lending Directions is listed as a pilot need, not done.
- The six Indian-language versions were translated by Claude and need a native-speaker check before any pilot.
- AI-written figures can be wrong, which is why every figure is linked to its source.

**Verification steps**

- Every figure in the deck links to a public source on its last slide. Claude rechecked each one against its source in the final review.
- Playwright scripts check the prototype after each change: all 27 *Show me* buttons open the right part, the 16-step story reaches the end on iPhone, Android, Lite and web with no page errors, and each of the 37 ⓘ icons shows its own one-line description.
- Every slide and the one-pager were rendered and checked for overflow and fit. The one-pager's PowerPoint passes file validation.
- The video was checked on stills at its busiest moments and its audio with PocketSphinx. The final file's voiceover was confirmed identical, byte for byte, to my recording.
- The independent review agent's scorecard and the final review set the last round of fixes listed in section 3.
