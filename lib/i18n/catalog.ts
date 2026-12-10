/**
 * Every piece of UI copy and every URL the tests rely on, per locale.
 * Specs never inline text: one spec runs in both languages and reads its strings from here.
 */

export const LOCALES = ['en', 'uk'] as const;
export type Locale = (typeof LOCALES)[number];

export const PAGE_KEYS = ['home', 'experience', 'projects', 'notes', 'contact'] as const;
export type PageKey = (typeof PAGE_KEYS)[number];

export interface SitePage {
  path: string;
  title: string;
}

export interface Strings {
  /** Value of <html lang> and of the switcher link's lang attribute. */
  htmlLang: string;
  /** Value of hreflang in <link rel="alternate">. */
  hreflang: string;
  languageName: string;
  /** The h1 on the home page and the name in the footer. */
  ownerName: string;
  pages: Record<PageKey, SitePage>;
  posts: SitePage[];
  search: {
    /** Finds exactly one post in this language. */
    term: string;
    expectedTitle: string;
  };
  contact: {
    nameLabel: string;
    emailLabel: string;
    messageLabel: string;
    submit: string;
    required: string;
    invalidEmail: string;
    validationError: string;
    success: string;
  };
}

export const SITE_NAME = 'Alina Kuliak';

/** Footer links: the same in both languages. */
export const SOCIAL_LINKS = {
  linkedin: { name: 'LinkedIn', href: 'https://www.linkedin.com/in/alina-kuliak' },
  github: { name: 'GitHub', href: 'https://github.com/alina-kuliak' },
} as const;

export const catalog: Record<Locale, Strings> = {
  en: {
    htmlLang: 'en-US',
    hreflang: 'en',
    languageName: 'English',
    ownerName: 'Alina Kuliak',
    pages: {
      home: { path: '/', title: 'Home' },
      experience: { path: '/experience/', title: 'Experience' },
      projects: { path: '/projects/', title: 'Projects' },
      notes: { path: '/notes/', title: 'Notes' },
      contact: { path: '/contact/', title: 'Contact' },
    },
    posts: [
      { path: '/testing-translations/', title: 'How I test translations on a bilingual site' },
      { path: '/one-test-two-languages/', title: 'One Playwright test, two languages' },
      { path: '/bug-report/', title: 'A bug report a developer can act on' },
    ],
    search: { term: 'switcher', expectedTitle: 'How I test translations on a bilingual site' },
    contact: {
      nameLabel: 'Your name',
      emailLabel: 'Your email',
      messageLabel: 'Message',
      submit: 'Send',
      required: 'Please fill out this field.',
      invalidEmail: 'Please enter a valid email address.',
      validationError: 'One or more fields have an error. Please check and try again.',
      success: 'Thank you! Your message has been sent.',
    },
  },
  uk: {
    htmlLang: 'uk',
    hreflang: 'uk',
    languageName: 'Українська',
    ownerName: 'Аліна Куляк',
    pages: {
      home: { path: '/uk/', title: 'Головна' },
      experience: { path: '/uk/dosvid/', title: 'Досвід' },
      projects: { path: '/uk/proekty/', title: 'Проєкти' },
      notes: { path: '/uk/notatky/', title: 'Нотатки' },
      contact: { path: '/uk/kontakty/', title: 'Контакти' },
    },
    posts: [
      { path: '/uk/testuvannia-perekladiv/', title: 'Як я тестую переклади на двомовному сайті' },
      { path: '/uk/odyn-test-dvi-movy/', title: 'Один тест Playwright, дві мови' },
      { path: '/uk/bah-report/', title: 'Баг-репорт, з яким розробнику легко працювати' },
    ],
    search: { term: 'перемикач', expectedTitle: 'Як я тестую переклади на двомовному сайті' },
    contact: {
      nameLabel: 'Ваше ім’я',
      emailLabel: 'Ваш email',
      messageLabel: 'Повідомлення',
      submit: 'Надіслати',
      required: 'Заповніть це поле.',
      invalidEmail: 'Введіть коректну адресу електронної пошти.',
      validationError: 'Одне або кілька полів містять помилку. Перевірте й спробуйте ще раз.',
      success: 'Дякую! Ваше повідомлення надіслано.',
    },
  },
};

export const t = (locale: Locale): Strings => catalog[locale];

/** The other language of the site, for switching tests. */
export const otherLocale = (locale: Locale): Locale => (locale === 'en' ? 'uk' : 'en');
