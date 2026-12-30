# ONA Club website (onaclub.bg)

Before doing anything in this folder, read `docs/01-claude-code-handover.md` in full. It holds the approved design, every decision Ralitsa has made, what she rejected, the state of the code and what to do next.

## Folder layout

- `website/` the site: Astro + Keystatic CMS, hosted on Netlify. Its own guide for Ralitsa is `website/README.md` (Bulgarian).
- `docs/` the handover and screenshots of the approved build.
- `brand-assets/` the original logo files. Never edit, move or rename anything here.
- `netlify.toml` Netlify settings (base folder `website`).

## Standing rules

- The design is approved and fixed. Fix bugs and fill gaps; do not redesign.
- Talk to Ralitsa in **Bulgarian**, in plain, non-technical language, and show screenshots. All site copy is Bulgarian.
- Zero maintenance: Ralitsa and Kalina change everything in the CMS. Never hard-code content they might want to change, and never ask them to edit code.
- No ticket prices, no 18+ tags, no "Последни билети" badges, no black or dark-pink text.
- The focus is the women's community, but events are open to everyone (Ralitsa, 30 December 2026).
- Never deploy, publish, change DNS or connect an external account (GitHub, Netlify, Google, MailerLite or Brevo) without her explicit go-ahead for that step.
- No invented testimonials, partners or photos. Use the placeholders until she supplies real ones.
- Keep `website/README.md` accurate whenever you change how something works.
