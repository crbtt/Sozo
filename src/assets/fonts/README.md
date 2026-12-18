# Fonts

Self-hosted copies of the two typefaces in the designs, Latin subset, exactly as Google Fonts serves them to browsers (Figtree v9 variable, weights 300–900; Libre Bodoni v9 regular and italic). Both are under the SIL Open Font License 1.1 (`OFL-*.txt`).

They're committed rather than downloaded at build time because Astro's Google provider fetches builds without the fonts' `prep` table. Without it, machines that hint fonts (many Linux and Android setups) auto-hint the text and draw it noticeably wider than the design. Committed files also make every build identical and keep builds independent of Google.

`astro.config.mjs` declares them under `fonts`.
