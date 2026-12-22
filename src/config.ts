// Site-wide settings. Change values here; every page reads them.
import { PRE_LAUNCH } from 'astro:env/server';

export const config = {
  name: 'soZo Wellness Institute',
  /**
   * Final public address. Canonical URLs, Open Graph, sitemap and JSON-LD always use it.
   * www, like the old Squarespace site; the bare domain redirects here (see docs/DEPLOY.md).
   */
  canonicalDomain: 'https://www.sozowellness.institute',
  /**
   * Online booking for the Reset Suites. Leave empty to book by phone.
   * Only a link starting with https:// is used; then every "Book a Reset Suite"
   * button goes there and the "Online booking is coming soon" line disappears.
   */
  bookingUrl: 'https://sozowellnessinstitute.as.me/',
  /** Intake form behind "Begin your journey", "Request an appointment" and "Schedule a … consultation". */
  intakeFormUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLSeEMS2ufzmc4rc9c2h3apFbCn2vX39_0n_FJlcvLdI_xYJkag/viewform?usp=header',
  /** Client portal (TherapyNotes). The old site's /client-login redirects here too: keep src/data/redirects.json in step. */
  clientPortalUrl: 'https://www.therapyportal.com/p/sozowellness15143/',
  /** Insurance plans named on the Therapy pages and in the FAQ. */
  insurancePlans:
    'Aetna, Highmark, Blue Cross Blue Shield, Capital Blue Cross, Horizon Blue Cross Blue Shield, UnitedHealthcare, Optum, Meritain Health and UPMC Health Plan',
  /** Self-pay rates: a psychotherapy session, and a psychiatric session with the nurse practitioner. */
  selfPayRate: '$200',
  psychiatricSelfPayRate: '$300',
  instagramUrl: 'https://instagram.com/sozowellnessinstitute/',
  phone: { display: '(412) 213-8195', href: 'tel:+14122138195', e164: '+14122138195' },
  email: 'sozowellnessinstitute@gmail.com',
  address: {
    street: '2000 Georgetown Drive, Suite 203',
    locality: 'Sewickley',
    region: 'PA',
    postalCode: '15143',
    country: 'US',
  },
  /** While true: noindex on every page and robots.txt disallows everything. Set PRE_LAUNCH=false at launch. */
  preLaunch: PRE_LAUNCH,
} as const;

const onlineBooking = /^https:\/\//i.test(config.bookingUrl.trim());

/** Where "Book a Reset Suite" buttons go: online booking if set, otherwise a phone call. */
export const bookHref = onlineBooking ? config.bookingUrl.trim() : config.phone.href;
/** True while booking is by phone: shows "Call … to book. Online booking is coming soon." */
export const bookByPhone = !onlineBooking;
