# UdhaarPay · AI build log

Chirag Khandelwal · 2511095 · Razorpay AI PM assignment, Track 2: Razorpay in Your Pocket · last updated 24 Dec 2026

This log covers the one-page product note, the 90-second video, the [prototype](https://udhaarpay-prototype.vercel.app/) (its code is in this repo) and the 10-slide pitch deck.

## 1. AI tools and models used

I used one AI assistant, **Claude by Anthropic**, in the Claude app for every deliverable. The sub-agents that did the research and the reviews were also Claude.

| Model | Used for |
| --- | --- |
| Claude Opus 5.5 | Research, analysis, writing, code, translation, the video scenes, the slides and the first review |
| Claude Opus 5.6 | The final reviews on 24 December and the fixes that came out of them |

**Other tools used:**

- Kokoro (kokoro-onnx 0.6.1, open-source text-to-speech): the soundbox's spoken line in the video
- Vite and React: the app
- GitHub and Vercel: hosting and Vercel Web Analytics
- Playwright: testing in a headless browser and filming the video scenes
- ffmpeg: video encoding
- numpy and scipy: the music bed and soundbox tones
- PocketSphinx (offline speech recognition): checking the video's audio, nothing else
- pptxgenjs and LibreOffice: the one-pager and its PDF
- Inter: the font

## 2. Key prompts, workflows and agent setup

**Workflow.** I started with research. I gave Claude my idea and the assignment brief, and we brainstormed the product together. Claude then collected public sources into one evidence file.

Next I asked for three agents to test the idea against that file:

1. **Positive agent:** argued why the idea would work.
2. **Negative agent:** argued why it never would.
3. **Decision maker:** weighed the two and made the final call.

We built on that decision: first the product flows, then the video, the prototype, the one-pager and the deck. A review then sent me back to rebuild. Every deliverable was built more than once over 22 and 23 December.

**Agent setup.**

| Stage | Setup |
| --- | --- |
| Research | One evidence file from public sources: Razorpay docs, NPCI, RBI, WhatsApp pricing, the LBS kirana study and rivals' results. The three agents argued from this file. |
| Build and test loop | I designed how the website should look. Claude wrote the code, then ran Playwright scripts that click through every story step on each device and every feature button. It read the screenshots, fixed what was wrong, pushed to GitHub and checked the Vercel deploy. |
| Video | I gave the concept, the flow and the direction, and decided how, what and when to animate. Claude built the scenes as an animated web page, filmed it frame by frame and encoded it scene by scene. My recorded voiceover went on top without re-encoding the audio. |
| Deck | Built in Claude's slide editor. I reworked it by commenting on the slides, which Claude answered and applied, and by using Claude inside the deck. |
| Review | An agent that had not seen the work being made scored the video and prototype against the brief's scorecard and checkpoints. It found 3 critical and 8 major shortfalls. On 24 December I had all five deliverables reviewed twice more, each time by three new agents: one listing only strengths, one only weaknesses, and one deciding. |

**Key prompts:**

1. **Raw idea prompt:** "My idea is a QR for small kirana shops, chai tapris and paan shops. Every scan opens two modes: Pay now, a normal UPI payment in the buyer's own app, and Pay later. Pay later asks the buyer for an amount and a promise date. The soundbox then announces the promise. How do we avoid login friction for the buyer? Can we partner with UPI apps? Can the data feed credit lending and factoring? Is this a good fit for Razorpay, and how could Razorpay beat the existing khata apps as a late entrant?"
2. **Three agents:** "Create three agents: one positive, one negative and one decision maker."
3. **Video:** "Show in the video that Ramesh's WhatsApp messages can flow to Razorpay through Meta API notifications."
4. **Product frame:** "In the prototype and the pitch deck, the device mockup should look like the Razorpay app, with UdhaarPay embedded inside it."
5. **Evaluation agents:** "Evaluate all 5 deliverables using 3 agents from scratch: one which will list all positive details about the submission, one which will only list all negative details, and one final decision maker. Use the assignment brief to evaluate. Check for logic coherence across all 5 submissions. Also check if there are repetitions or logic clashes in any single submission."

## 3. AI output I rejected or corrected, and why

**The buyer's scan.** Claude's buyer flow relied on a scan of the shop's QR opening WhatsApp. I rejected it. A buyer at a kirana scans with a UPI app, and a UPI app reads a QR as a payment, so it cannot open WhatsApp. The design is now built around the fix: a separate **brown QR** for credit with a "scan with camera" sticker beside it. If a buyer still scans with a UPI app, Ramesh records the entry himself.

Other corrections:

| What went wrong | Caught by | Fix |
| --- | --- | --- |
| The deck listed features the prototype showed only inside the guided story | Me | Finished the partly built Musts and added an All features page where each part opens on the right device |
| The video and the prototype used different customers, dates and AI plans under the same names | Me | Moved the prototype onto the video's data and timeline |
| The first drafts had no business case, no success metrics and no reason AI beats a fixed rule | Review agent | Added the ₹11 cost, what Razorpay gets back, the pilot metrics and the Mohan and Sunita example |
| The video's brown QR said "Buy now, pay later", which reads as lending | Final Claude review | Re-rendered that scene to say "Add to your tab at this shop"; the voiceover is untouched |

## 4. What AI did versus what I decided

**Claude did** the research and evidence file, the opposing-agent analysis, all the code (about 4,100 lines) and the translations into six Indian languages. It built and encoded the video scenes to my direction, and made the music and the soundbox voice. It also laid out the one-pager, wrote the first drafts of the deck, and wrote and ran the tests.

**What it sped up.** I estimate this would have taken me about 200 hours without AI, or roughly two months at four hours a day. With Claude it took three days, 22 to 24 December. Most of the saving was in writing the code, translating the app into six languages, and testing every screen after each change.

**I decided:**

| Decision | What I decided |
| --- | --- |
| Track | Track 2, Razorpay in Your Pocket, built around a kirana's credit book |
| Website and video | How the site should look; the video's concept, flow, direction and animation |
| Who records credit | The buyer, on her own WhatsApp, through the brown QR |
| Whose number | The shop's own WhatsApp Business number, not Razorpay's |
| Household tabs | My idea: one family, one payer, one reminder. Claude worked out the consent steps |
| Supplier pay later | Shown as "coming soon", after the pilot, so the deck shows where this leads |
| Rules | A regulatory check (DPDP, RBI lending rules, GDPR) before settling consent and the interest-free tab |
| Scope | Features ranked by RICE with MoSCoW; the prototype builds the four Musts |
| How much the AI does alone | No auto-send in the pilot: Ramesh approves every plan |
| Deck | Reads without a presenter, repeats no point, at most 10 slides |
| Review | Agents score the work as a panel would. After the first review, the video and prototype were rebuilt to tell one story |

## 5. Known limitations, risks and verification steps

**Limitations**

- Nothing is live. No Razorpay, WhatsApp, Meta or NPCI system is called. The WhatsApp chats, soundbox, SMS, payments and webhooks are simulated, and the AI plan is scripted, with no live model. Every customer, shop and amount is synthetic.
- The market case rests mainly on one LBS study of 26 Mumbai grocery shops. A pilot would need to confirm it in other cities.
- The cost of ₹11 a shop a month assumes about 80 reminders at Meta's current India price of ₹0.115 per utility message, plus GST. Meta can change that price.

**Risks**

- A wrong reminder can cost a shop a regular customer. So Ramesh approves each plan, reminders go only between 9 am and 7 pm and at most twice a week, and WhatsApp reminders go only to buyers who opted in. A buyer can reply STOP at any time.
- The tab is interest-free and record-only. Someone still has to check legally that it does not count as lending under RBI's Digital Lending Directions. That check is not done; the deck lists it as something the pilot needs.
- Claude translated the six Indian-language versions. Native speakers need to check them before any pilot.
- AI-written figures can be wrong, so every figure in the deck is linked to its source.

**Verification steps**

- Claude rechecked each figure in the deck against its source. The links are on the last slide.
- After each change, Playwright scripts check that all 26 feature buttons open the right part, that the 16-step story reaches the end on iPhone, Android, Lite and web with no page errors, and that each of the 36 ⓘ icons shows its own description.
- Every slide and the one-pager were rendered and checked for overflow. The one-pager's PowerPoint passes file validation.
- The video was checked on stills at its busiest moments, and its audio with PocketSphinx. The voiceover in the final file is identical, byte for byte, to my recording.
