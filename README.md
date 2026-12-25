# advrajeshgaikwad.in

Single-page profile site for Adv. Rajesh Gaikwad. It carries only the particulars
listed in the Schedule to Rule 36 of the Bar Council of India Rules, plus the declaration.

## Edit the content

All wording comes from `content/profile.json`. Dates are `YYYY-MM-DD`. Lists take one item per entry.
Run `node build.mjs` (Node 18 or later) and open `dist/index.html`.

## Development link

GitHub Pages on a free account needs a public repository. While the repository is private,
a push only checks that the site builds.

1. Open Settings, General, Danger Zone, and change the visibility to public.
2. Open Settings, Pages, and set Source to **GitHub Actions**.
3. Run "Build and deploy site" from the Actions tab.

While `stage` is `dev`, every page carries a draft banner and tells search engines not to index it.
Anyone who has the link can still open it.

## Go live

The production build fails until all of these are filled in `content/profile.json`:

- every item under `profile`, with `nameConfirmed` set to `true`
- `approval.advocateApprovedOn`
- `approval.bciReference` and `approval.bciApprovedOn`

Then set `stage` to `production`, push, add `advrajeshgaikwad.in` under Settings, Pages, Custom domain,
and in Hostinger's DNS point the domain at GitHub Pages:

- A records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- CNAME for `www`: `<your-github-username>.github.io`

Publish exactly what was approved. A later wording change needs fresh clearance.

## Enquiry form

Built, but off. It is not among the Schedule's particulars. To use it after clearance, set
`features.enquiryForm` to `true`, `features.enquiryEndpoint` to the office tool's web app address, and
`features.enquiryFormClearedOn` to the date, then turn on the form in the office tool's settings.
