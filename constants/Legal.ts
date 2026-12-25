// Legal text shown in the app and at /privacy (App Store Connect needs a URL).

export type PolicySection = {
  heading?: string;
  text: string;
};

export const privacyPolicy: PolicySection[] = [
  { heading: 'QuietHaven Privacy Policy', text: 'Effective December 22, 2026' },
  {
    text: 'QuietHaven is a free directory of study spaces in Dallas–Fort Worth. It has no accounts and no ads.',
  },
  { heading: 'What the app uses', text: '' },
  {
    text: 'Location (optional): when you tap Near me, your device location is used to sort places by distance. It is used on your device only - never stored or sent to us.',
  },
  {
    text: 'Community reports: when you send a report (noise, crowd, seating, amenities and an optional note), it is stored in our database with an anonymous session id and shown to other users for 3 hours. You can delete your own report in the app. Notes are limited to 500 characters. Reviews: when you submit a review (star rating, optional short text and highlights), it is stored with your anonymous session id and stays hidden until we approve it, then it is shown to other users. You can delete your own review in the app. Review text is limited to 280 characters.',
  },
  {
    text: 'Saved places: stored only on your device.',
  },
  {
    text: 'Anonymous usage counts: we record simple events (app opened, which location page was opened, Near me tapped) with no user id, IP address or device information.',
  },
  {
    text: 'Website analytics: the website uses Cloudflare Web Analytics, which counts page views without cookies or personal data.',
  },
  { heading: "What we don't do", text: '' },
  {
    text: 'No accounts, no ads, no selling data, no tracking across other apps or sites, and no stored location.',
  },
  { heading: 'Retention', text: '' },
  {
    text: 'Condition reports expire after 3 hours and can be deleted by their author. Reviews stay until their author deletes them or we remove them during moderation. Anonymous event counts are kept until the developer deletes them.',
  },
  { heading: 'Children', text: '' },
  { text: 'QuietHaven is not directed at children under 13.' },
  { heading: 'Contact', text: '' },
  {
    text: 'Questions or deletion requests: quiethaven.app@gmail.com',
  },
];

export const termsOfUse: PolicySection[] = [
  { heading: 'QuietHaven Terms of Use', text: 'Effective December 22, 2026' },
  {
    text: 'QuietHaven is free and provided as is, without warranties. Hours and amenities can be wrong or out of date - always double-check before you travel.',
  },
  {
    text: 'Community reports and reviews must be honest and respectful. No spam, harassment, hate or illegal content. Reviews are checked before they become public. We may hide or delete reports and reviews that break this rule, and may block repeat offenders.',
  },
  {
    text: 'Submitted reports are visible to other QuietHaven users for 3 hours. Only report what you can see, and do not include personal information in a note.',
  },
  {
    text: "On the App Store, Apple's standard Licensed Application End User License Agreement also applies.",
  },
  { text: 'Contact: quiethaven.app@gmail.com' },
];
