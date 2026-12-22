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
  /** Official social media profiles. Add entries only once accounts are confirmed. */
  socialLinks: [] as SocialLink[],
};
