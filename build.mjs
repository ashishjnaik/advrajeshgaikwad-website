// Builds dist/ from content/profile.json. No dependencies: `node build.mjs`.
// A production build stops unless every particular and both approvals are recorded.
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync } from 'node:fs';

const root = new URL('.', import.meta.url);
const path = (p) => new URL(p, root);
const site = JSON.parse(readFileSync(path(process.env.PROFILE || 'content/profile.json'), 'utf8'));
const { profile: p, approval, features } = site;
if (!['dev', 'production'].includes(site.stage)) fail(['"stage" must be "dev" or "production".']);
const production = site.stage === 'production';

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const empty = (v) => (Array.isArray(v) ? !v.some((x) => String(x).trim()) : !String(v ?? '').trim());
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v));
function fail(list) {
  console.error('Build stopped:\n- ' + list.join('\n- '));
  process.exit(1);
}

const REQUIRED = {
  name: 'Name', nameMarathi: 'Name in Marathi', address: 'Office address', telephone: 'Telephone',
  email: 'E-mail', enrolmentNumber: 'Enrolment number', enrolmentDate: 'Date of enrolment',
  originalBarCouncil: 'State Bar Council of original enrolment',
  currentBarCouncil: 'State Bar Council on whose roll the name stands',
  barAssociations: 'Bar Association membership', qualifications: 'Qualifications',
  areasOfPractice: 'Areas of practice',
};
const problems = [];
if (production) {
  for (const [k, label] of Object.entries(REQUIRED)) if (empty(p[k])) problems.push(`${label} is missing.`);
  if (p.nameConfirmed !== true) problems.push('Set nameConfirmed to true once the advocate confirms both spellings.');
  if (!isDate(approval.advocateApprovedOn)) problems.push('approval.advocateApprovedOn needs a date (YYYY-MM-DD).');
  if (!isDate(approval.bciApprovedOn)) problems.push('approval.bciApprovedOn needs a date (YYYY-MM-DD).');
  if (empty(approval.bciReference)) problems.push('approval.bciReference needs the Bar Council letter reference.');
  if (features.enquiryForm && !isDate(features.enquiryFormClearedOn))
    problems.push('The enquiry form is on, but features.enquiryFormClearedOn has no date.');
}
if (!empty(p.enrolmentDate) && !isDate(p.enrolmentDate)) problems.push('enrolmentDate must be YYYY-MM-DD.');
if (features.enquiryForm && production && !/^https:\/\/script\.google\.com\//.test(features.enquiryEndpoint))
  problems.push('features.enquiryEndpoint must be the office tool web app address.');
if (problems.length) fail(problems);

const pending = '<span class="pending">Awaiting details</span>';
const text = (v) => (empty(v) ? pending : esc(v).replace(/\n/g, '<br>'));
const list = (v) => (empty(v) ? pending : `<ul>${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`);
const date = (v) => (empty(v) ? pending
  : new Date(v + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
const tel = empty(p.telephone) ? pending : `<a href="tel:${esc(p.telephone.replace(/[^\d+]/g, ''))}">${esc(p.telephone)}</a>`;
const mail = empty(p.email) ? pending : `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`;

const page = (title, body, script = '') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${production ? `<link rel="canonical" href="https://${esc(site.domain)}/">` : '<meta name="robots" content="noindex, nofollow, noarchive">'}
<meta name="referrer" content="no-referrer">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="styles.css">
</head>
<body>
${production ? '' : '<p class="draft">Development draft for review. Not published, not approved for public use.</p>'}
${body}
${script}
</body>
</html>
`;

const home = page(`${p.name}, Advocate`, `<header class="wall">
  <div class="plate">
    <p class="mr" lang="mr">${text(p.nameMarathi)}</p>
    <h1>${text(p.name)}</h1>
    <p class="role"><span lang="mr">वकील</span> <span>Advocate</span></p>
  </div>
</header>
<main>
  <section aria-labelledby="contact">
    <h2 id="contact">Office</h2>
    <dl>
      <div><dt>Address</dt><dd>${text(p.address)}</dd></div>
      <div><dt>Telephone</dt><dd>${tel}</dd></div>
      <div><dt>E-mail</dt><dd>${mail}</dd></div>
    </dl>
  </section>
  <section aria-labelledby="enrolment">
    <h2 id="enrolment">Enrolment</h2>
    <dl>
      <div><dt>Enrolment number</dt><dd>${text(p.enrolmentNumber)}</dd></div>
      <div><dt>Date of enrolment</dt><dd>${date(p.enrolmentDate)}</dd></div>
      <div><dt>Originally enrolled with</dt><dd>${text(p.originalBarCouncil)}</dd></div>
      <div><dt>Currently on the roll of</dt><dd>${text(p.currentBarCouncil)}</dd></div>
      <div><dt>Bar Association</dt><dd>${list(p.barAssociations)}</dd></div>
    </dl>
  </section>
  <section aria-labelledby="qualifications">
    <h2 id="qualifications">Qualifications</h2>
    ${list(p.qualifications)}
  </section>
  <section aria-labelledby="practice">
    <h2 id="practice">Areas of practice</h2>
    ${list(p.areasOfPractice)}
  </section>
</main>
<footer>
  <p>I declare that the information given on this page is true.</p>
  <p>${text(p.name)}, Advocate</p>
  ${features.enquiryForm ? '<p><a href="enquiry.html">Send an enquiry</a> <a href="privacy.html">Privacy notice</a></p>' : ''}
</footer>`);

const enquiry = page(`Enquiry, ${p.name}, Advocate`, `<main class="narrow">
  <p><a href="index.html">Back to profile</a></p>
  <h1>Send an enquiry</h1>
  <p>This form only passes on your contact details. It does not create an advocate and client relationship. Do not send case papers, confidential facts or anything with a court deadline here.</p>
  <form id="enquiry" data-endpoint="${esc(features.enquiryEndpoint)}">
    <label for="name">Name</label><input id="name" name="name" autocomplete="name" maxlength="80" required>
    <label for="phone">Mobile number</label><input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="15" pattern="[0-9+ ]{10,15}" required>
    <label for="email">E-mail (optional)</label><input id="email" name="email" type="email" autocomplete="email" maxlength="120">
    <label for="subject">What is it about, in one line (optional)</label><input id="subject" name="subject" maxlength="200">
    <div class="trap" aria-hidden="true"><label for="website">Leave this empty</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
    <label class="check"><input type="checkbox" name="consent" value="yes" required> <span>I agree to my details being used to reply to this enquiry, as the <a href="privacy.html">privacy notice</a> explains.</span></label>
    <button>Send enquiry</button>
    <p id="status" role="status"></p>
  </form>
</main>`, '<script src="enquiry.js"></script>');

const privacy = page(`Privacy notice, ${p.name}, Advocate`, `<main class="narrow">
  <p><a href="index.html">Back to profile</a></p>
  <h1>Privacy notice</h1>
  <p>The enquiry form collects your name, mobile number, and, if you give them, your e-mail and a one-line subject.</p>
  <p>These details are used only to reply to you. They are kept in a register that the advocate controls and are not sold or used for marketing.</p>
  <p>Enquiries that do not become an engagement are deleted within 90 days.</p>
  <p>To see, correct or delete your details, or withdraw your consent, write to ${mail}.</p>
</main>`);

rmSync(path('dist'), { recursive: true, force: true });
mkdirSync(path('dist'));
cpSync(path('src/styles.css'), path('dist/styles.css'));
cpSync(path('src/fonts'), path('dist/fonts'), { recursive: true });
writeFileSync(path('dist/index.html'), home);
writeFileSync(path('dist/robots.txt'), production ? 'User-agent: *\nAllow: /\n' : 'User-agent: *\nDisallow: /\n');
if (production) writeFileSync(path('dist/CNAME'), site.domain + '\n');
if (features.enquiryForm) {
  writeFileSync(path('dist/enquiry.html'), enquiry);
  writeFileSync(path('dist/privacy.html'), privacy);
  cpSync(path('src/enquiry.js'), path('dist/enquiry.js'));
}
const missing = Object.entries(REQUIRED).filter(([k]) => empty(p[k])).map(([, l]) => l);
console.log(`Built ${site.stage} site in dist/.` + (missing.length ? ` Still awaiting: ${missing.join(', ')}.` : ''));
