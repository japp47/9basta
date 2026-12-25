/**
 * The brand's voice in one place: casual, Hinglish where it lands, never shouty.
 * Hindi lines carry lang="hi" wherever they are rendered.
 */
export const BRAND_LINE_HI = 'बस्ता, बड़ा हो गया।';

export const ANNOUNCEMENT = "Drop 001 is live: 300 numbered bags, then khatam. Klub gets in 24 hours early.";

/** The running strip above the footer. Each line stands on its own. */
export const TAGLINES = [
  { id: 'bas', text: 'Bas, ek basta.' },
  { id: 'hi', text: BRAND_LINE_HI, lang: 'hi' },
  { id: 'scenes', text: 'College. Commute. Ghar wapsi.' },
  { id: 'khatam', text: 'Only 300. Phir khatam.' },
  { id: 'naam', text: 'Naam tera, basta tera.' },
  { id: 'zip', text: 'Zip toota? Free mein theek.' },
  { id: 'klub', text: 'Designed by the Klub, not a boardroom.' },
] as const;

export const FOOTER_LINE = 'One bag for every scene, designed with the Klub.';
