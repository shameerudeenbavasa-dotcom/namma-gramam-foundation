/** NGF can change the email, office, volunteer form and social links in the control panel (see siteContent.ts). */
export interface SocialLink {
  label: string;
  url: string;
}

/**
 * Verified organisation facts, taken from the approved website brief.
 * Only publish details here once they are confirmed by NGF.
 */
export const ORGANISATION_DATA = {
  name: 'Namma Gramam Foundation',
  abbreviation: 'NGF',
  identityPhraseTamil: 'நம்ம ஊர், நம்ம உயிர்',
  identityPhraseEnglish: 'Namma Oor, Namma Uyir',
  tagline: 'Building Inclusive & Sustainable Rural Ecosystems',
  website: 'www.nammagramam.org',
  legalStatus: 'Section 8 Company',
  incorporationDate: '29 December 2025',
  areaOfWork: 'Rural Development',
  geographicalScope: 'India',
  contact: {
    email: 'nammagramamfoundation@gmail.com',
    registeredOffice: [
      '11, Al Mamoor Apartment, 23/11, Vepery High Road',
      'Ripon Buildings, Tondiarpet Fort St George',
      'Chennai – 600003, Tamil Nadu',
    ],
  },
  /**
   * Link to the approved "NGF Volunteer Registration" Google Form.
   * Leave empty until the form is ready: the button then falls back to a volunteer enquiry on the Contact page.
   */
  volunteerFormUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSeeVqfV2-EQPqjVmXRasDFGCFqLxuZCqOqtRLJywBi_zC5Yxg/viewform',
  /**
   * Where contact-form messages are delivered, via FormSubmit (https://formsubmit.co, free, no account).
   * The first message sent from the live site triggers a one-time "Activate Form" email to this address;
   * after it is clicked, every message arrives directly in this inbox.
   * After activation, FormSubmit also emails a random alias string: put that here instead of the address
   * to keep the address out of the public page source.
   * TEMPORARY: switch to nammagramamfoundation@gmail.com once that inbox is ready.
   * Then also remove the line about the website team from the privacy policy (content.en.ts and content.ta.ts).
   * If left empty, the form falls back to opening the visitor's own email app.
   */
  contactFormRecipient: 'shameerudeenbavasa@gmail.com',
  /** Official social media profiles. Add entries only once accounts are confirmed. */
  socialLinks: [] as SocialLink[],
};
