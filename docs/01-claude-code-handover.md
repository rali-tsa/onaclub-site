# ONA Club website (onaclub.bg): handover for Claude Code

Last updated 10 December 2026. Read this whole file before you change any code. It replaces all earlier briefs.

## 0. Where things stand

**The design is approved and version 1 of the code is built.** Ralitsa went through many rounds of feedback on full mockups of every page, on desktop and mobile. She approved them and said "Let's build the code". The site in `website/` implements those mockups. It builds, it was checked page by page in a real browser at desktop and mobile width, and the CMS admin loads.

**Your first job** is to run the site on this computer, check it against the screenshots in `docs/screenshots/` and the mockup canvas, fix anything broken, and show Ralitsa the result in her browser. Do not redesign anything. Do not deploy, create accounts or connect any service until she gives an explicit go-ahead for that step (section 7).

| | |
|---|---|
| Owner | Ralitsa Polimenova runs the project. Kalina Georgieva is the founder of ONA Club and the face of the brand. Both are non-technical, and both must be able to change everything on the site in the CMS without touching code. |
| What ONA Club is | A women's community in Varna. It runs themed parties, brunches, a book club, workshops and talks. Events are **open to everyone** (changed by Ralitsa on 30 December 2026). |
| Built | `website/`: the full site in Astro 7 with the Keystatic CMS, all pages, the newsletter flow to Google Sheets, feeds, forms and legal page drafts. Seed content includes 6 events, 4 albums, 6 real testimonials and 11 partners. |
| Not done | Real photos, partner logo files, real ticket links, legal company details. Nothing has been deployed. GitHub, Netlify and the Google Sheet do not exist yet. |
| Live | Nothing. The domain onaclub.bg is not pointed anywhere. |

### Files to read

| File | What it is |
|---|---|
| `docs/screenshots/*-desktop.png`, `*-mobile.png` | **The built site as it was approved for build**, captured from `website/` on 10 December 2026: home, events, event, gallery, about, partners, contacts, ticket popup, 404. Compare your local run with these. |
| `docs/screenshots/keystatic-event-form.png` | The CMS form for an event. |
| Mockup canvas: https://claude.ai/artifact/78TFAqguVfS1zMH6WEVJJX | The approved mockups of every page, desktop and mobile. Ralitsa can open it, and she may share screenshots from it. Where the code and the mockups differ, the decisions in section 2 win. |
| `website/README.md` | Ralitsa's own guide, in Bulgarian: running locally, the monthly routine, going live, Google Sheets, forms, pre-launch checklist. Keep it accurate when you change anything. |
| `website/keystatic.config.ts` | Every CMS field. |
| `website/integrations/google-apps-script/Code.gs` | The Google Sheets newsletter script, with set-up steps at the top. |
| `brand-assets/` | The original logo and the red and white versions. Never edit, move or rename these files. |

## 1. How to read the decisions

- **Fixed:** Ralitsa decided it. Do not change it, and do not ask again.
- **Recommended:** the current choice, made by Claude. Change it only with a clear reason, and tell her in plain words.
- **Yours:** implementation detail. Decide and move on.

Everything in sections 2 and 3 is fixed.

## 2. Fixed decisions

### Business and content

- All site copy is in **Bulgarian**. URLs are Bulgarian in Latin letters (`/sabitiya`, `/galeriya`, `/za-nas`, `/kontakti`), except the partners page, which is **`/partners`** in English, as she asked.
- The partner list, in this order: Сиела, Sinsay, Хармоника, Maze, Лабораторията, Why Not Cafe, Crave4, So Pharmacy, Социалната чайна, Picnic Days Варна, The Brick. Logo files are still missing (section 6).
- The 6 testimonials in the seed content are real reviews from an Instagram post. Show them **without captions**: no name, no "guest", no event type.
- Kalina is presented as **the founder**, with her photo, on the home page and the About page.
- About page title: „Всяка приятелка някога е била непозната.“
- Contact phone: +359 885 59 14 73. Instagram @onaclub.bg, TikTok @onaclub.bg.
- Partner reply promise: **3 working days**. The media kit download on `/partners` is approved.
- Keep the "Нашите правила" block on the About page for now.

### Her rules

1. **Zero maintenance.** Ralitsa and Kalina must be able to change every text, photo, link and setting in the CMS. Never hard-code content they might want to change. The only routine job is **adding events, about once a month**. Everything else is automatic: season label, upcoming vs past, the top announcement bar, "остават X дни", recommended events, filters, `.ics` files, and the newsletter feed.
2. **No ticket prices anywhere.** Pricing is dynamic and lives on the ticket platform.
3. **The ticket popup promotes only the newsletter.** When someone clicks "Купи билет", a popup offers the newsletter first, then sends them on to the ticket link. Its message: the newsletter goes out before Instagram announcements, early tickets are *often* cheaper (never promise "always"), and there are occasional surprises. It shows an event photo and has **a single consent checkbox** (newsletter only). It never names a specific event.
4. **Newsletter signup lives only in the footer** (plus the popup). There is no newsletter block on the home page.
5. **"We" voice** in activity copy ("ще направим сами"), warm and personal.
6. **Do not call events "вечер" in general copy.** Some events happen during the day.
7. **Full GDPR.** Double opt-in, explicit consent, unsubscribe in every email, unconfirmed signups deleted after 30 days, a privacy policy, a cookie policy, no tracking cookies.
8. Everything lives in local folders she controls (this folder), plus her own GitHub, Netlify and Google accounts.
9. Explain everything to her in plain Bulgarian, with screenshots. Never ask her to edit code.

### What she rejected, so you do not drift back

- **Black or dark text.** All text is the brand red.
- **Dark pink.** It clashes with the red. Secondary elements use the light pink `#F4C2C9`.
- **Anton or any heavy display face outside event titles.** It was too heavy on the home page. Event titles and dates use Oswald 500.
- **Ticket prices.**
- **"Последни билети" badges.**
- **18+ tags** on events.
- **The small logo in the header on the home page** (the big red logo in the hero replaces it).
- **A newsletter block on the home page.**
- **A photo-removal notice on the gallery.** The right to object stays in the privacy policy.
- **Captions on testimonials.**
- **Per-event email reminders.** Dropped; the "Напомни ми" button offers the general newsletter instead.
- **An example email address** shown in the signup field.
- **Partners in the main navigation.** It is linked only from the footer and shared by URL.

### Things she asked for and liked

- A big red logo, many event photos spread across the whole site, and a photo mosaic on the home page.
- The "Какво следва" row: four event cards with their CTA buttons **always aligned on one line**.
- A big red **"Разгледай галерията →"** button on the events page.
- The footer's big heading „Не изпускай следващото събитие“.
- Package details on `/partners` as **dropdowns**, also on mobile.
- Email redirect pages: `/blagodarim` (after signup), `/blagodarim?confirmed=1` ("Вътре си!", after confirming), `/otpisvane` (after unsubscribing).

## 3. Approved design (fixed)

### Colour tokens

Defined in `website/src/styles/global.css`.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--red` | `#A21216` | All text, headings, buttons, accents | 7.1 on beige, 5.1 on pink, 8.0 white on red |
| `--red-dark` | `#7E0E12` | Hover | 9.5 on beige |
| `--beige` | `#FBF0E3` | Page background | |
| `--pink` | `#F4C2C9` | Secondary buttons, chips, soft panels | |
| `--pink-pale` | `#FBE3E1` | Soft cards | 6.5 with red text |
| `--white` | `#FFFFFF` | Cards, text on red | |

There is no black or grey text anywhere. Keep every text pairing at 4.5:1 or above.

### Typography

All fonts are self-hosted through Fontsource and **must include Cyrillic**.

| Role | Font | Notes |
|---|---|---|
| Headings | Playfair Display 500/600, with *italic* accent words | Home, About, section titles |
| Event titles and dates | Oswald 500, uppercase | Only for events |
| Big footer heading | Oswald 700, uppercase | |
| Body | Inter 400–800 | |

Anton and Pinyon Script were removed because **they have no Cyrillic** and the browser fell back to Impact. Check any new font for Cyrillic before using it.

### Components

All in `website/src/components/`.

- **Header.** The announcement bar fills itself from the next event; an optional manual override is in Site settings. Navigation: Събития, Галерия, За нас, Контакти, plus a "Билети" button. The logo is hidden on the home page. On mobile there is a burger menu.
- **Footer.** The big heading, the newsletter form (`#abonirane`), links (including `/partners`), and legal links.
- **EventCard.** Grid and row layouts. On mobile it becomes a compact horizontal card. The CTA is pinned to the bottom of the card.
- **CTA logic** (`ctaFor` in `src/lib/content.ts`): "Купи билет" when there is a ticket link, "Запиши се" for free events, "Напомни ми" when tickets are not out yet.
- **TicketPopup.** See rule 3. It is skipped if the visitor has already subscribed, or closed it in the last 3 days.
- **Photo.** It shows a soft placeholder until a real photo is uploaded.

### Pages, top to bottom

- **Home `/`.** Hero: big logo, title with italic accent, two buttons, 4-photo collage. Marquee. Featured next event, with "остават X дни". "Какво следва" (4 cards). "Не просто парти. *Преживяване.*" (3 cards). Founder block (Kalina). Stats. Photo mosaic (6 photos from albums marked for home). "Какво казват момичетата" (testimonials). Partner logos.
- **Events `/sabitiya`.** Filters by type (built automatically from the categories in use), a list/month toggle, past events hidden automatically, a "Минали събития" section, and the gallery button.
- **Event `/sabitiya/[slug]`.** Cover, facts, program, dress code, "Важно да знаеш", "Добави в календара", an optional past album ("Миналата година в …"), "Може да ти хареса още", a sticky CTA on mobile, and Event JSON-LD.
- **Gallery `/galeriya`** and **album `/galeriya/[slug]`** with a lightbox.
- **About `/za-nas`.** Title, Kalina's story, the rules, photos.
- **Partners `/partners`.** Audience, ways to partner, package dropdowns, media kit, partnership form.
- **Contacts `/kontakti`.** Contact form, FAQ with visible answers and FAQ JSON-LD.
- **Service pages.** `/izprateno` (form sent), `/blagodarim`, `/otpisvane`, `404` with a centred CTA.
- **Legal drafts.** `/poveritelnost`, `/biskvitki`, `/usloviya`.

### Responsive rules

Test at 1440, 1280, 390 and 375 px. No horizontal scroll. Content never touches the screen edge on mobile (an earlier bug, fixed by giving `.section` vertical padding only). The mobile set has its own header, footer and compact cards.

## 4. The code in `website/`

### Keep

The whole structure. It matches the approved mockups and all of section 2.

- Content is read only through `src/lib/content.ts`, using the Keystatic reader. Pages never parse YAML directly.
- Dates are calculated in **Europe/Sofia** time. The season runs September–August (e.g. 2026/27).
- `src/lib/subscribe-client.ts` runs the footer forms and the popup.
- `src/pages/api/subscribe.ts` (on-demand) checks a honeypot, a minimum fill time and consent, then forwards to Apps Script.

### Known gaps and small fixes

- The founder signature „Калина Георгиева“ on the home page is hard-coded in `src/pages/index.astro`. Make it a CMS field (rule 1).
- Search for any other hard-coded Bulgarian text that the owners might want to change, and move it into the CMS. Button labels set by the CTA logic can stay in code.
- The mobile menu does not close on Escape yet (the popup and lightbox are native dialogs and already do).
- Ticket links are placeholders (`https://example.com/bileti`).
- Legal pages contain placeholders: [ИМЕ НА ФИРМАТА], ЕИК, address, [ДАТА]. Suggest she asks a lawyer to review them.
- Keystatic in GitHub mode uses `pathPrefix: 'website'`, because the repository root is the main folder. Check this when you first set up online editing.

### Things that tripped up the first build

- `@astrojs/netlify` must match Astro 7 (installed: 8.2.15). An older major version fails to install.
- YAML values containing `: ` must be quoted (for example `"Дрескод: пижами"`), or the build fails.
- Fonts without Cyrillic silently fall back (see section 3).
- The Keystatic admin produces a large-chunk warning on build. It is harmless.

## 5. Technical approach

| Area | Choice | Status |
|---|---|---|
| Framework | Astro 7.5, static output plus on-demand routes | Recommended, in place |
| CMS | Keystatic 0.6 (git-based, content as YAML in `src/content`, images in `public/images`) | **Fixed**: headless, no code needed to add events, content stays in her folder |
| Hosting | Netlify, `@astrojs/netlify` adapter, settings in the root `netlify.toml` (base `website`) | Recommended |
| Forms | Netlify Forms: `kontakt`, `partnyorstvo` | Recommended |
| Newsletter | `/api/subscribe` → Google Apps Script → Google Sheet "Абонати", double opt-in by email | **Fixed for now**: she wants emails in Google Sheets |
| Newsletter (once or twice a month) | `/sabitiya/rss.xml` feeds an RSS campaign in MailerLite or Brevo. `/events.json` is also available. | Recommended |
| Daily refresh | **Removed (Ralitsa, 11 Dec 2026).** No scheduled rebuilds: Netlify's free plan has 300 credits a month and each production deploy costs 15. `src/lib/date-refresh.ts` corrects the date-dependent parts in the browser instead: top bar, featured event, „Какво следва“, recommendations, „остават X дни“, season, and the CTA on past event pages. The „Минали събития“ section, feeds and `.ics` only update on the next CMS change. | **Fixed** |
| Calendar | `/sabitiya.ics` and per-event `.ics` | In place |
| Analytics | Optional Plausible (no cookies) via `PUBLIC_PLAUSIBLE_DOMAIN` | Recommended; ask her |
| Environment variables | Listed in `website/.env.example` | |

Versions installed on 10 December 2026: `astro` 7.5, `@keystatic/core` 0.6.10, `@keystatic/astro` 6, `react` 19.3. Check the current documentation before relying on any API from memory.

### Content model (Keystatic)

Organised in the admin under Събития и снимки, Съдържание на сайта, Партньори, Настройки.

- **Event:** title (makes the URL), date, "date to be confirmed", start and end time, venue, map link, type (парти, брънч, книжен клуб, работилница, среща, друго), cover, short description, description, program, dress code, important info, free entry, ticket link, "tickets not out yet", featured on home, past album, past album title, recommended events.
- **Album:** title, date, venue, photographer, cover, photos with alt text, show on home.
- **Testimonial:** label (for the admin only), text, order.
- **Partner:** name, logo, link, order.
- **Site settings:** email, phone, Instagram, TikTok, announcement override, footer heading and text.
- **Home, About, FAQ, Partners page:** every text and photo on those pages.

## 6. Build and review process

1. Load the Frontend Design skill before frontend work, if it is available.
2. In `website/`: `npm install`, then `npm run build`, then `npm run dev`. Open http://localhost:4321 and http://localhost:4321/keystatic.
3. With Playwright, capture every page at 1440, 1280, 390 and 375 px. Open the popup, the mobile menu, the lightbox and the partner dropdowns. Check for horizontal overflow and console errors. Compare with `docs/screenshots/`.
4. Fix the known gaps in section 4. Do not change the design.
5. Show Ralitsa the site running in her own browser, and the CMS. Walk her through adding one event in Keystatic, and show it appearing on the site.
6. Only after her approval, go live step by step (section 7).

### Quality gates

- Matches the screenshots and the decisions in sections 2 and 3.
- No horizontal scroll at any tested width. No console errors.
- All text meets 4.5:1 contrast.
- Keyboard: visible focus, skip link, the menu and popup close on Escape, form errors are announced.
- `prefers-reduced-motion` stops the marquee and other non-essential motion.
- Every font renders Cyrillic in the intended face.
- No prices, no 18+ tags, no "Последни билети", no black text.
- Nothing deployed and no account connected without her go-ahead.

## 7. Going live (each "You" step needs Ralitsa)

The plain-language steps are in `website/README.md`, sections 3–6. In short:

1. **GitHub.** **You:** create a private repository (e.g. `onaclub-site`) and give Claude the address. **Claude:** pushes the main folder (not only `website/`).
2. **Netlify.** **You:** sign up with GitHub and import the repository. The root `netlify.toml` sets everything. Deploy to the temporary `*.netlify.app` address first and review it there.
3. **Google Sheet.** **You:** create the Sheet and paste `Code.gs` (Extensions → Apps Script), deploy it as a web app, and add the daily `cleanupUnconfirmed` trigger. **Claude:** guides her and sets `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` in Netlify. Test a real signup end to end: row added, confirmation email, confirmed, unsubscribed.
4. ~~Daily rebuild~~: removed. Do not add a build hook or scheduled function. ONA Club gets its own free Netlify account, separate from Ralitsa's other site.
5. **Online editing (optional).** Set `PUBLIC_KEYSTATIC_GITHUB_REPO`, create the Keystatic GitHub App, and invite Kalina as a collaborator. **Draft workflow (Ralitsa, 12 Dec 2026):** Kalina edits, Ralitsa publishes once. Create branch `chernova`, make it the GitHub default branch so Keystatic saves there; Netlify production branch stays `main` (connect Netlify before switching the default, or set it explicitly). `netlify.toml` has `ignore` so non-main builds are skipped and cost no credits. Publishing = PR chernova → main, merge. Test this end to end before showing Kalina.
6. **Domain.** Only after her approval of the temporary address: add onaclub.bg in Netlify and change DNS at the registrar.
7. **Newsletter, once or twice a month.** An RSS campaign in MailerLite or Brevo from `https://onaclub.bg/sabitiya/rss.xml`.

## 8. Open questions for Ralitsa

Ask only when the stage needs it. Do not send her this list all at once.

**Before showing the site**
1. Real photos: hero (4), the three experience cards, Kalina's portrait, About (portrait plus 2), event covers, album photos.
2. Partner logos as files (SVG or PNG on a transparent background). They could not be downloaded automatically.
3. Kalina's story for the About page.

**Before going live**
4. Real ticket links for each event.
5. Company name, ЕИК and address for the legal pages, and whether a lawyer will review them.
6. Plausible analytics: yes or no.
7. Which email service for the RSS newsletter (once or twice a month): MailerLite or Brevo.
8. The sender address for the confirmation emails (Apps Script sends from the Google account that owns the script).
