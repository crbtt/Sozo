# soZo Wellness Institute: approved design source

These are the approved page designs for the new soZo Wellness Institute website. They are the **source of truth** for layout, colors, typography, spacing and every word of copy.

They were exported from a design canvas. They are reference material, not production code: the pages use a design-tool template format and won't render correctly if opened directly in a browser.

## Pages (`pages/`)

| File | Page | Planned URL |
|---|---|---|
| `BrandStones.dc.html` | Homepage (stacking-stones video hero) | `/` |
| `RelationshipLab.dc.html` | The SoZo Relationship Lab® (hub) | `/relationship-lab/` |
| `LabPartnership.dc.html` | The Partnership Lab | `/relationship-lab/partnership/` |
| `LabReconnection.dc.html` | The Reconnection Lab | `/relationship-lab/reconnection/` |
| `LabFamily.dc.html` | The Family Lab | `/relationship-lab/family/` |
| `LabParenting.dc.html` | The Parenting Lab | `/relationship-lab/parenting/` |
| `LabLeadership.dc.html` | The Leadership Lab | `/relationship-lab/leadership/` |
| `LabConnection.dc.html` | SoZo Relationship Academy (formerly The Connection Lab) | `/relationship-lab/academy/` |
| `ResetSuites.dc.html` | The SoZo Reset Suites (hub) | `/reset-suites/` |
| `SuiteEnergy.dc.html` | The Energy Reset (The Fire Room) | `/reset-suites/energy/` |
| `SuiteGrounding.dc.html` | The Grounding Reset (The Earth Room) | `/reset-suites/grounding/` |
| `SuiteVagus.dc.html` | The Vagus Reset (The Beach Room) | `/reset-suites/vagus/` |
| `SuiteSound.dc.html` | The Somatic Sound Reset (The Sound Room) | `/reset-suites/sound/` |
| `TeamVirginiaCorbett.dc.html` | Virginia Corbett bio | `/team/virginia-corbett/` |
| `TeamAnnaEdwards.dc.html` | Anna Edwards bio | `/team/anna-edwards/` |
| `TeamGinneeneBarone.dc.html` | Ginneene Barone bio | `/team/ginneene-barone/` |
| `TeamLindsayDeiley.dc.html` | Lindsay Deiley bio | `/team/lindsay-deiley/` |
| `TeamVictoriaKunselman.dc.html` | Victoria Kunselman bio | `/team/victoria-kunselman/` |
| `TeamJamieSchlier.dc.html` | Jamie Schlier bio | `/team/jamie-schlier/` |
| `TeamKellyPenz.dc.html` | Kelly Penz bio | `/team/kelly-penz/` |
| `TeamJaclynDeem.dc.html` | Jaclyn Deem bio | `/team/jaclyn-deem/` |
| `Therapy.dc.html` | Therapy hub: six areas of care | `/therapy/` |
| `TherapyIndividual.dc.html` | Individual Therapy | `/therapy/individual-therapy/` |
| `TherapyAnxiety.dc.html` | Anxiety Therapy (practice's own text) | `/therapy/anxiety/` |
| `TherapyDepression.dc.html` | Depression Counseling (practice's own text) | `/therapy/depression/` |
| `TherapyTrauma.dc.html` | Trauma Therapy (practice's own text) | `/therapy/trauma/` |
| `TherapyADHD.dc.html` | ADHD Counseling (practice's own text) | `/therapy/adhd/` |
| `TherapyCouples.dc.html` | Couples Therapy | `/therapy/couples-counseling/` |
| `TherapyMarriage.dc.html` | Marriage Counseling | `/therapy/marriage-counseling/` |
| `TherapyPremarital.dc.html` | Premarital Counseling | `/therapy/premarital-counseling/` |
| `TherapyCouplesIntensives.dc.html` | Couples Intensives | `/therapy/couples-intensives/` |
| `TherapyFamily.dc.html` | Family Therapy | `/therapy/family-therapy/` |
| `TherapyGrief.dc.html` | Grief Counseling (practice's own text) | `/therapy/grief/` |
| `TherapyWomen.dc.html` | Women’s Mental Health | `/therapy/womens-mental-health/` |
| `TherapySomatic.dc.html` | Somatic Therapy | `/therapy/somatic-therapy/` |
| `TherapyIFS.dc.html` | Internal Family Systems (IFS) | `/therapy/ifs-therapy/` |
| `TherapyChristian.dc.html` | Christian Counseling | `/therapy/christian-counseling/` |
| `TherapyOverwhelm.dc.html` | Emotional Overwhelm | `/therapy/emotional-overwhelm/` |
| `TherapyTransitions.dc.html` | Life Transitions | `/therapy/life-transitions/` |
| `TherapyPsychiatric.dc.html` | Psychiatric Care & Medication Management | `/therapy/psychiatric-care/` |
| `TherapyMindBody.dc.html` | Mind-Body Care | `/therapy/mind-body-care/` |
| `AreaWexford.dc.html` | Therapy near Wexford | `/therapy/wexford/` |
| `AreaCranberry.dc.html` | Therapy near Cranberry Township | `/therapy/cranberry-township/` |
| `TherapyAcupuncture.dc.html` | Acupuncture | `/therapy/acupuncture/` |
| `TherapyReflexology.dc.html` | Reflexology | `/therapy/reflexology/` |
| `TherapyCBT.dc.html` | Cognitive Behavioral Therapy (CBT) | `/therapy/cognitive-behavioral-therapy/` |
| `TherapyPersonCentered.dc.html` | Person-Centered Therapy | `/therapy/person-centered-therapy/` |
| `TherapySolutionFocused.dc.html` | Solution-Focused Therapy | `/therapy/solution-focused-therapy/` |
| `TherapyEFT.dc.html` | Emotionally Focused Therapy (EFT) | `/therapy/emotionally-focused-therapy/` |
| `TherapySoundBath.dc.html` | Sound Bath Therapy | `/therapy/sound-bath-therapy/` |

Each page's `<title>` and `<meta name="description">` are its search title and description; `src/data/seo.json` holds the same values for the site.

## How to read a design file

- Markup lives inside `<x-dc>`. Inline `style="…"` attributes hold the exact design values, and `<helmet><style>` holds page-level CSS.
- `{{ name }}` placeholders are filled by the `renderVals()` method in the `<script type="text/x-dc">` block at the bottom of each file. **Lists such as suites, labs, team, FAQs and programs are often defined there, so read the script as well as the markup.**
- `<sc-for list="{{ items }}" as="item">` is a loop, `<sc-if value="{{ x }}">` is a conditional, and `<dc-import name="X">` embeds another design file.
- `data-props` on the script tag lists design "tweaks" and their default values. Use the defaults.
- Links between pages use the design filenames (`LabFamily.dc.html`, `BrandStones.dc.html#team`). Map them to the URLs in the table above.
- `bookHref` currently resolves to `tel:+14122138195`, because online booking isn't set up yet.

## Assets (`assets/`)

Every image and video path in the pages has been rewritten to point here.

- `images/sozo-logo.png`: the official logo. Use it as-is; don't redraw it.
- `video/hero-stones.mp4` (poster `images/hero-stones-candles.jpg`): homepage hero video.
- `video/lavender.mp4` (poster `images/lavender-sunset.jpg`): homepage "SoZo Difference" section.
- `images/reception.jpg`, `reset-suite-recliners.jpg`, `treatment-room-crystal-bowl.jpg`: homepage service cards and Reset Suites.
- `images/suite-*.jpg`, `singing-bowl-ripples.jpg`: Reset Suite artwork.
- `images/therapy-session.jpg`, `wellness-four-rooms.jpg`, `reset-suites-four-rooms-grid.jpg`: homepage cards and the Reset Suites section.
- `images/suite-*-room.jpg`, `sound-bath-bowls.jpg`: photos of the four Reset Suite rooms and the sound bowls.
- `images/lab-*.jpg`, `relationship-lab-collage.jpg`: Relationship Lab photos (one per lab, plus the five-lab collage on the hub page).
- `team/*.jpg`: team headshots. Each file is named after the person shown (`kelly-penz-wide.jpg` is Kelly's homepage photo).

Fonts are loaded from Google Fonts: **Libre Bodoni** (headings, including italic) and **Figtree** (body, weights 400, 500 and 600).
