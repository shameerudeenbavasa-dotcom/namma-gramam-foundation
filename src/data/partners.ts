export interface Partner {
  /** The name, exactly as the partner writes it. */
  name: string;
  /** File name of the logo in public/assets/partners/. Without one, the name is shown on its own. */
  logo?: string;
  /** The partner's website, starting with https:// */
  url?: string;
}

/**
 * The organisations shown on the Partners page, in this order. Add only partners who agreed to be shown.
 * While the list is empty, nothing links to the page and search engines are told to skip it.
 *
 * Example: { name: 'Example College', logo: 'example-college.png', url: 'https://example.org' },
 */
export const PARTNERS: Partner[] = [];
