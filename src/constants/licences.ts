const CC = 'https://creativecommons.org/';

/** Open licences our borrowed photos come under. All of them allow commercial use. */
export const LICENCES = {
  cc0: { name: 'CC0', url: `${CC}publicdomain/zero/1.0/` },
  pd: { name: 'public domain', url: `${CC}publicdomain/mark/1.0/` },
  by2: { name: 'CC BY 2.0', url: `${CC}licenses/by/2.0/` },
  by3: { name: 'CC BY 3.0', url: `${CC}licenses/by/3.0/` },
  bySa2: { name: 'CC BY-SA 2.0', url: `${CC}licenses/by-sa/2.0/` },
  bySa3: { name: 'CC BY-SA 3.0', url: `${CC}licenses/by-sa/3.0/` },
  bySa4: { name: 'CC BY-SA 4.0', url: `${CC}licenses/by-sa/4.0/` },
  /** Their API rules ask for this exact kind of link. */
  unsplash: { name: 'Unsplash', url: 'https://unsplash.com/?utm_source=9basta&utm_medium=referral' },
} as const;

export interface PhotoCredit {
  id: string;
  what: string;
  by: string;
  /** The photographer's own page. Unsplash asks for it. */
  byUrl?: string;
  page: string;
  licence: keyof typeof LICENCES;
}

/** Where a Wikimedia Commons photo lives. Add the file name. */
export const COMMONS = 'https://commons.wikimedia.org/wiki/File:';
