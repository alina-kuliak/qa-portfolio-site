/**
 * Expected content of the portfolio site (site/), per locale.
 * Specs never inline text: the same spec runs on the English and the Ukrainian page.
 */
import type { Locale } from '../i18n/catalog';

export const SECTION_IDS = ['skills', 'experience', 'projects', 'contact'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export interface SiteStrings {
  /** Relative to the site root, so the same specs work on a subpath (GitHub Pages) or a domain. */
  path: string;
  /** Path in the canonical / hreflang URLs on the production domain. */
  canonicalPath: string;
  htmlLang: string;
  titleIncludes: string;
  ownerName: string;
  nav: Record<SectionId, string>;
  downloadCv: string;
  /** CV PDF in this language, in site/assets/. Its version for the site has no phone number. */
  cvFile: string;
  /** Number of the card highlighted with the accent colour. */
  accentCard: string;
}

export const CARD_NUMBERS = ['01', '02', '03', '04', '05', '06'];
export const STATS_COUNT = 4;

/** Contact links in the order they appear. A phone number must never be published on the site. */
export const SOCIAL = {
  linkedin: 'https://www.linkedin.com/in/alina-kuliak',
  telegram: 'https://t.me/alina_kuliak',
  email: 'mailto:alinakuliak@gmail.com',
  github: 'https://github.com/alina-kuliak',
} as const;

export const siteCatalog: Record<Locale, SiteStrings> = {
  en: {
    path: './',
    canonicalPath: '/',
    htmlLang: 'en',
    titleIncludes: 'Alina Kuliak',
    ownerName: 'Alina Kuliak',
    nav: { skills: 'Skills', experience: 'Experience', projects: 'Projects', contact: 'Contact' },
    downloadCv: 'Download CV',
    cvFile: 'Alina_Kuliak_QA_CV.pdf',
    accentCard: '01',
  },
  uk: {
    path: 'uk/',
    canonicalPath: '/uk/',
    htmlLang: 'uk',
    titleIncludes: 'Аліна Куляк',
    ownerName: 'Аліна Куляк',
    nav: { skills: 'Навички', experience: 'Досвід', projects: 'Проєкти', contact: 'Контакти' },
    downloadCv: 'Завантажити CV',
    cvFile: 'Alina_Kuliak_QA_CV_uk.pdf',
    accentCard: '01',
  },
};
