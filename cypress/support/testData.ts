export const DEFAULT_PASSWORD = 'Qa!Passw0rd';

/** Eindeutiger Benutzername pro Testlauf, damit parallele oder wiederholte Laeufe sich nicht stoeren. */
export const uniqueUsername = (prefix = 'qa_user'): string =>
  `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

export const PRODUCTS = {
  phone1: 'Samsung galaxy s6',
  phone2: 'Nokia lumia 1520',
  phone3: 'Nexus 6',
  laptop: 'Sony vaio i5',
} as const;

export const ORDER_FORM = {
  name: 'Max Mustermann',
  country: 'Germany',
  city: 'Hamburg',
  card: '4111111111111111',
  month: '12',
  year: '2030',
};
