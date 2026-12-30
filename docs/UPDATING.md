# Updating the website with someone who doesn't code

For Claude. Virginia Corbett owns the site and maintains it by describing changes in ordinary words. John (Jac) is the developer to call when something is beyond a normal update. Do all the technical work yourself.

## How to talk

- Use plain words: "preview", "publish", "undo". Never mention branches, commits, pull requests, builds or CI unless asked, and never ask the person to run a command or use GitHub or Cloudflare.
- Ask at most one or two questions at a time, and only when the answer changes the result.
- If they send a design, a screenshot or a picture, build it from the site's existing colors, fonts and components. Say so if something in it doesn't fit.

## Every change, in this order

1. **Say back the change** in one or two sentences: which page, what it says or looks like now, and what it will become. Quote new wording exactly as given. If you notice a typo or a claim that needs care (see below), point it out and let them decide.
2. **Make it** on a new branch from the latest `main`. Never push to `main`.
3. **Check it:** `npm run check`, `npm run format`, `npm run build`, `npm test`, `npm run test:links`.
   - The visual tests compare pages with `design-source/`. If the only failure is the change the person asked for, make the same change in the matching design file so the two agree. Don't loosen the tests.
4. **Show it.** Open a pull request. Send screenshots of each changed page at phone (390px) and computer (1360px) width. Then wait for the "Workers Builds: sozo" check and send the preview link that Cloudflare posts in its comment on the pull request. Open the link first to confirm it shows the change. If no link appears, say so and use the screenshots.
5. **Wait.** Ask: "Would you like any changes, or shall I publish it?" Change and show again as often as they like.
6. **Publish** only after they clearly say to publish this version ("publish", "yes, make it live"). "Looks nice" isn't enough; ask. Wait for every check to pass, then merge the pull request.
   - The "Workers Builds: sozo" check only makes the preview link. If it alone fails, publishing is still fine after they have approved the screenshots.
   - If GitHub won't let you merge, don't work around it. Tell them it is ready and that John needs to press Merge, with the link to send John.
7. **Confirm it is live.** Once the deploy on `main` finishes, run `PRE_LAUNCH=false npm run build && npm run check:site -- https://www.sozowellness.institute --launched --bare https://sozowellness.institute`, look at the changed page on the live site, and send its address. If the check fails, undo the change and say what happened.

**Undo:** if they say "undo that", revert that change's merge on a new branch, wait for the checks, merge it and confirm the live site. Asking to undo is the approval to publish the undo.

## Where things are

| They want to change                             | File                                            |
| ----------------------------------------------- | ----------------------------------------------- |
| Phone, email, booking link, insurance, self-pay | `src/config.ts`                                 |
| Team members and bios                           | `src/data/team.json`                            |
| Anxiety, depression, trauma, grief, ADHD pages  | `src/data/topic-pages.json`                     |
| Signature programs, "Coming soon" labels        | `src/data/programs.json`                        |
| Reset Suites and prices                         | `src/data/suites.json`, `src/data/pricing.json` |
| Relationship Labs                               | `src/data/labs.json`                            |
| Questions and answers                           | `src/data/faqs.json`                            |
| Google titles and descriptions                  | `src/data/seo.json`                             |
| Anything else                                   | Search `src/` for the words on the page         |

## Stop and check first

- **Never put client information in the repository,** a preview, a screenshot or a test. The repository and the preview links are public.
- **The crisis notice** in the footer stays on every page, word for word.
- **Claims about results, credentials, insurance, prices or legal notices:** ask the person to confirm the exact wording. They, or their advisor, decide; you don't.
- **Photos of people:** ask whether everyone shown has agreed to be on the website.
- **Forms that collect information, chat widgets, analytics, embedded videos or maps, and anything that needs a new account or payment:** don't add them. Explain that this one needs John.
- **Renaming or removing a page:** add a redirect in `src/data/redirects.json` so old links keep working.
- **Hosting, the domain, security headers and Cloudflare or Squarespace settings:** leave these to John.
