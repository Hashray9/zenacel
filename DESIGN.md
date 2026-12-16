# Zenacel website: design and style spec

Status: **locked** (8 December 2026; updated 9 December 2026 with the owner's decisions D-0007 and D-0008). This document is the source of truth for building the Zenacel Technologies marketing site. Stack: Astro 7 + Tailwind CSS v4 (D-0003); this spec stays stack-agnostic.

- **Live reference page:** https://claude.ai/artifact/KRzckZ9kYjkuESexkbYeAG (private to the owner; ask them for access or use the local copy)
- **Local reference implementation:** [design/reference.html](design/reference.html), a single self-contained HTML file showing the exact look, copy and motion. Treat it as the visual spec, not as production code.
- **Logo:** [design/assets/zenacel-logo.svg](design/assets/zenacel-logo.svg) (traced vector of the supplied logo; replace with the designer's original vector if one exists)

When this document and the reference page disagree, this document wins.

---

## 1. Brand in one paragraph

Zenacel Technologies is a software studio. It designs, builds and supports custom software for businesses: web applications, internal tools, AI agents and automations. The name joins **Zen**ith + **Accel**eration: excellent work, delivered quickly. The site's job is to say clearly what Zenacel offers and make it easy to start a project.

Do **not** mention plans for the company's own products or hardware anywhere on the site.

## 2. Design principles

1. **Black and white only.** No accent colour, gradients, glow or shadows.
2. **Sharp corners everywhere.** `border-radius: 0` on every element: buttons, inputs, panels, images, focus rings.
3. **Plain English.** Short sentences, everyday words, no slogans or punchlines, no repeated ideas.
4. **One idea per section.** Each section is one ruled row: a small label on the left, one clear statement or list on the right.
5. **Clear horizons.** Hairline rules and generous vertical space separate sections, so the eye always knows where one idea ends.
6. **Quiet motion.** Only two animations: the logo drawing itself in the hero, and a faint dot grid with travelling lines behind the hero. Nothing else moves except hover states.

## 3. Colour tokens

Dark theme only.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0A0A0A` | Page background |
| `--ink` | `#F2F2F2` | Primary text, lines of the logo, white panels, button lines |
| `--sub` | `#8C8C8C` | Secondary text, labels, numbers |
| `--ln` | `#1F1F1F` | Section rules (between rows), header border |
| `--ln2` | `#333333` | Inner rules (list rows, FAQ, step dividers, input underlines, placeholder borders) |
| Panel number | `#6E6E6E` | Small numbers inside white panels |

Inverse blocks (the three "Why" panels) use `--ink` as background and `--bg` as text. They are the only light areas on the page.

## 4. Typography

Both fonts are free (SIL Open Font License) on Google Fonts.

- **Inter** (400, 500, 600): all readable text and headings.
- **Lekton** (400, 700): monospace, used only for the small hero intro line, numbers (01, 02…), placeholder labels and form labels.

| Role | Font | Size | Weight | Line height | Letter spacing |
|---|---|---|---|---|---|
| Hero statement (h1) | Inter | `clamp(40px, 5.2vw, 74px)` | 500 | 1.06 | -0.035em |
| Principle word (Fast / Reliable / Yours) | Inter | `clamp(48px, 6vw, 88px)` | 600 | 0.98 | -0.045em |
| Contact email | Inter | `clamp(30px, 4.4vw, 60px)` | 500 | 1.1 | -0.035em |
| Lead paragraph ("What" row) | Inter | `clamp(22px, 2.2vw, 30px)` | 400 | 1.4 | -0.015em |
| Service name | Inter | `clamp(24px, 2.4vw, 32px)` | 500 | 1.15 | -0.025em |
| Panel text | Inter | `clamp(19px, 1.7vw, 23px)` | 400 | 1.45 | -0.01em |
| Section label (h2: What, Services…) | Inter | 22px | 500 | 1.3 | -0.01em |
| Step / FAQ titles | Inter | 20–22px | 500 | 1.3 | -0.015em |
| Body | Inter | 18px (16–17px in lists) | 400 | 1.6 | 0 |
| Mono labels | Lekton | 15px (14px in placeholders) | 400 | 1.6 | 0.01em |

Enable `-webkit-font-smoothing: antialiased`. Use `text-wrap: balance` on the hero statement.

## 5. Layout and spacing

- **Container:** max width 1240px, centred, side padding `max(4vw, 20px)`.
- **Header:** sticky, 76px tall, `--bg` background, 1px `--ln` bottom border. Logo (mark 22×24px + wordmark 104×15px, 12px gap) on the left; nav links on the right, 36px apart, 16px, `--sub`, turning `--ink` on hover and for the section currently in view.
- **Section row:** CSS grid `1fr 4fr`, 40px gap, vertical padding `clamp(72px, 9vw, 130px)`, 1px `--ln` rule at the bottom. Left cell: the section label (h2). Right cell: the content.
- **Hero:** full-width band with a bottom rule; grid `7fr 5fr`, 40px gap, vertical padding `clamp(80px, 10vw, 140px)`; copy on the left, logo drawing on the right (max 460px wide, right-aligned).
- **Breakpoints:**
  - **≤ 960px:** hero and rows become one column (label above content); the logo drawing goes under the copy, left-aligned, max 340px; principle rows stack (word, then panel); process steps become 2 × 2; service rows put the description under the name.
  - **≤ 640px:** nav shows only "Contact"; process steps, work images and form fields become one column; footer columns stack.
- No horizontal scrolling at 360px width.

## 6. Components

### Line link (the only button style)
A 190px × 2px `--ink` line with the label 14px below it, followed by " →". On hover the line grows to 260px over 0.35s. Used for "Start a project" and the form's "Send". No filled or boxed buttons anywhere.

### Hero logo drawing (signature element)
An SVG of the Zenacel mark drawn from points, in mark coordinates (viewBox `-70 -70 584 614`):

- **Vertices:** apex (222, 2), base-left (2, 472), base-right (442, 472), inner apex (222, 40), inner-left (36, 440), inner-right (408, 440), cross-left (150, 196), cross-right (294, 196).
- **Edges, in drawing order:** apex→base-left, apex→base-right, inner apex→inner-left, inner apex→inner-right, cross-left→base-right, cross-right→base-left.
- **Background stars:** about 80 tiny dots (radius 0.4–1.5, opacity 0.12–0.52), randomly placed in the viewBox; half of them twinkle slowly (opacity 0.12 ↔ 0.6, 3.6s, alternating, random delays).
- **Sequence on page load:** vertices pop in (scale 0.2 → 1 with fade, 0.5s each, 0.08s apart), then each edge draws via stroke-dashoffset (1.3s, ease `cubic-bezier(.6,0,.2,1)`), starting at 0.6s and 0.35s apart. Finished in about 3s, then stays.
- **Style:** lines 1.1px `--ink`; vertices are 4.5px-radius `--ink` dots.

### Hero background
A canvas behind the hero only (not the rest of the page). It shows a dot grid every 32px (1.2px squares, `--ink` at 14% opacity). Four short line segments (60–180px long, fading from transparent to 32% `--ink`) glide along random grid rows or columns at 0.5–1.5px per frame and respawn when they leave the screen.

### Services list
Four rows separated by `--ln2` rules. Each row is a grid of `56px | 1.1fr | 1.6fr`: number (Lekton, `--sub`), service name (large Inter), one-sentence description (`--sub`).

### Principle rows ("Why")
Three rows; each is a 2-column grid. Left: number (Lekton) and one large word. Right: a white panel (`--ink` background, `--bg` text, padding `clamp(28px, 3.4vw, 48px)`, min height 280px) with the number at the top and one or two sentences at the bottom. Rows are separated by 56px space and a `--ln` rule.

### Process steps
Four equal columns under a `--ln2` top rule, separated by vertical `--ln2` rules. Each column: number (Lekton), title (44px below the number), one sentence.

### Work (project placeholders)
Two equal image slots (1600 × 1000, WebP) with a caption row underneath: project name on the left, "Industry · software type" in `--sub` on the right. Until real projects exist, show dashed `--ln2` placeholder boxes (min height 340px). If there are no projects at launch, hide this section rather than shipping placeholders.

### FAQ
Native `<details>` accordion rows with `--ln2` rules above and below. Question in Inter 500 at 20px; a "+" at the right in `--sub` rotates 45° when open; answer in `--sub`, max width 42em.

### Contact
The email address set very large with a 2px `--ink` underline, then a form: Name and Email side by side, "What do you need?" full width, all as underline-only fields (`--ln2`, turning `--ink` on focus), labels in Lekton, then the "Send" line link. Show an inline confirmation or error message next to the button.

### Footer
Two columns, each with a heading over a 2px `--ink` rule: **Contact** (email; while the email is hidden (D-0009), a "Start a project" link to the form; LinkedIn only once a company page exists, D-0007) and **Navigate** (Services, Process, FAQ). Below them, the full-width ZENACEL wordmark drawn as a thin outline (stroke only, 0.8px, no fill). Last, a legal line with "© 2026 Zenacel Technologies" and a "Privacy" link.

### Focus and hover
Visible focus: 1px `--ink` outline, 4px offset, square. Hover changes colour only (`--sub` → `--ink`) or grows the line link; no movement or shadows.

## 7. Final copy

Use this text as written.

**Header nav:** Services · Process · FAQ · Contact

**Hero**
- Intro (Lekton, `--sub`): Zenacel is a software studio. We design, build and support custom software for businesses.
- Statement (h1): Software built around your business.
- Link: Start a project

**What**
We build web applications, internal tools, AI agents and automations for companies that have outgrown spreadsheets and off-the-shelf software. *(in `--sub`)* The name comes from zenith and acceleration: excellent work, delivered quickly.

**Services**
1. **Custom software:** Web apps, customer portals and internal tools, built for your team and your process.
2. **AI agents:** Assistants that read documents, answer questions and complete tasks. A person approves anything important.
3. **Automation:** Your CRM, ERP, email and spreadsheets connected, so data moves without manual work.
4. **Support:** Monitoring, fixes and improvements after launch.

**Why**
1. **Fast:** You see a working first version within weeks. After that, we release small updates every week instead of one big launch at the end.
2. **Reliable:** Every change is tested before it is released. After launch we monitor your software and fix problems before your users notice them.
3. **Yours:** You own all the source code, and it runs in your own accounts. You can take it anywhere, at any time.

**Process**
1. **Call:** We learn about your business and the problem.
2. **Plan:** You get the scope, timeline and a fixed price in writing.
3. **Build:** You see working software every week.
4. **Support:** We launch it, train your team and keep it running.

**Work:** project name and "Industry · software type" per project (none yet).

**FAQ**
- *How much does a project cost?* It depends on the scope. After the first call we send a fixed price in writing.
- *How long does it take?* Most projects have a working first version within a few weeks. We agree the full timeline before we start.
- *Can you work with our existing systems?* Yes. Most of our work connects to tools you already use, such as your CRM, ERP, email and spreadsheets.
- *What happens after launch?* We offer monthly support that covers monitoring, fixes and improvements. You can also take the code to another team at any time.

**Contact:** large email address (hidden until mail for zenacel.com is set up, D-0009), then the form (Name, Email, What do you need?, Send), with a short "How we use your details" link to `/privacy` beside Send.

**Form messages** (shown next to Send): "Please add your name and a valid email." when the name is empty or the email is not valid. Until the form can send (T-11), a correct form shows "The form is not connected yet. Please try again in a few days." (wording chosen by the owner, 2026-12-11; the email address taken out on 16 December 2026, D-0009). It stays until the spam-check and email keys and the inbox (Q-0001) are saved in Cloudflare (T-11). Once they are, the form shows (approved by the owner on 15 December 2026, Q-0003): while sending, "Sending your message..."; when sent, "Thank you. Your message has been sent, and we will reply by email."; when sending fails, "Your message could not be sent. Please try again in a few minutes." (email address taken out, D-0009). Browsers without JavaScript see under the form: "Sending this form needs JavaScript turned on in your browser."

**Privacy page (`/privacy`):** plain-English notice under India's DPDP Act (D-0002): what the form collects, why, how long it is kept, how to ask for deletion, who to contact. Same layout as the main page (header, one ruled row per topic, footer).

**Privacy page copy (written by Builder-008, extended in T-11 and T-12; approved by the owner on 15 December 2026, Q-0002):**
- Page title: "Privacy | Zenacel Technologies". Description: "How Zenacel Technologies uses the details you send through the contact form." Heading (h1): "Privacy".
- *What we collect:* When you use the contact form, we collect your name, your email address and the message you write about what you need. We collect nothing else through the form.
- *Why we collect it:* We use these details only to reply to you and to talk with you about your project. We do not use them for anything else and we do not send marketing email. By pressing Send, you agree to us using your details in this way.
- *Who sees it:* Your message reaches us by email. Cloudflare Turnstile checks that a person, not a program, sent the form; to do this it looks at technical details of your browser and your IP address. Resend delivers the email to us. We do not sell your details or share them with anyone else.
- *How long we keep it:* We keep your name, email and message for 12 months after our last message to you. Then we delete them.
- *Visitor counts:* We count visits to this website with Cloudflare Web Analytics, to see how many people come and which pages they read. It sets no cookies, stores nothing on your device and does not follow you to other websites. It shows us totals, not individual people.
- *Your rights:* You can ask us which details we hold about you, ask us to correct them, ask us to delete them, or withdraw your agreement at any time. Send us a message through the contact form saying what you want, and we will confirm by email once it is done. If you are not happy with our answer, you can complain to the Data Protection Board of India.
- *Contact:* Zenacel Technologies is responsible for the details you send through the form. Write to us through the contact form for any question about this page or your details. (Below it, a "Contact" link to the form. Both sentences changed from "send an email" on 16 December 2026, D-0009.)

**404 page copy (draft for the owner to read):** Page title "Page not found | Zenacel Technologies". Heading (h1): "Page not found". Text: "The page you are looking for does not exist or has moved." Line link: "Back to the home page".

## 8. Assets

| Asset | Status | Spec |
|---|---|---|
| Logo mark + wordmark | Ready: `design/assets/zenacel-logo.svg` | Use `currentColor` so it renders in `--ink`. Mark geometry is in section 6. |
| Favicon / app icon | To make | Logo mark, white on `#0A0A0A`; SVG favicon plus 32px, 180px and 512px PNG |
| Social share image (Open Graph) | To make | 1200 × 630 PNG: black, finished logo drawing on the right, hero statement on the left |
| Project images (×2+) | Waiting for projects | 1600 × 1000 WebP, main screen on a plain black background |

No stock photos, illustrations or video. The logo drawing is the only picture on the page.

## 9. Placeholders to replace before launch

- Email: `hello@zenacel.com` (placeholder, **hidden on the site** until mail for zenacel.com is set up, D-0009; the form sends to the owner's inbox, Q-0001)
- LinkedIn URL (hidden until a company page exists, D-0007)
- Project names, industries and images (the Work section stays hidden until then)
- The contact form's destination inbox (Q-0001); sending is built in T-11 with Turnstile and Resend. The reference page only shows a message.

## 10. Accessibility and behaviour

- Respect `prefers-reduced-motion`: show the logo fully drawn with no animation, show a static dot grid, and turn off smooth scrolling.
- Semantic structure: one `h1` (hero), one `h2` per section label, `h3` for items.
- Form fields have visible labels; errors are announced (e.g. `aria-live="polite"`).
- Text contrast: `--ink` and `--sub` on `--bg` both pass WCAG AA for their sizes.
- Smooth scrolling to anchors, with a scroll offset equal to the header height (about 80px).
- Header nav highlights the section in view.

## 11. Closed decision

The hero no longer says "delivered in weeks": the owner chose the fallback "Software built around your business." on 9 December 2026, leaving speed to the "Fast" panel (D-0007). `design/reference.html` still shows the old headline; this document wins.
