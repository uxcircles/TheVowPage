// ISO 3166-1 alpha-2 codes for the EEA (EU 27 + Iceland, Liechtenstein,
// Norway) plus the UK - the only places PECR/UK GDPR or the EU's own
// e-Privacy rules actually require asking before setting a non-essential
// cookie. A visitor from anywhere else defaults straight to
// analytics_storage "granted" and never sees CookieConsentBanner at all -
// GA itself flagged a 0% consent rate for non-EEA traffic as a likely
// misconfiguration, since most of that traffic was never legally required
// to be asked in the first place.
export const CONSENT_REQUIRED_COUNTRIES = new Set([
  // EU
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR",
  "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK",
  "SI", "ES", "SE",
  // EEA, not EU
  "IS", "LI", "NO",
  // UK
  "GB",
]);

export const CONSENT_REQUIRED_COOKIE = "consent-required";

/** Vercel populates this on its own edge network in production; it's
 * absent in local dev and most other hosts, so an unknown country
 * defaults to "consent required" - the safer direction to guess wrong in
 * (asking someone who didn't strictly need it, rather than silently
 * skipping a real EEA/UK visitor). */
export function countryRequiresConsent(countryCode: string | null): boolean {
  if (!countryCode) return true;
  return CONSENT_REQUIRED_COUNTRIES.has(countryCode.toUpperCase());
}
