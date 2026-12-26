/**
 * Real places, straight from Unsplash's own servers: their rules want photos found through the API to load from there, with the
 * address they gave us. `sat=-100` makes them black and white before they are sent.
 */
const LOOK = 'fit=crop&sat=-100&fm=webp&q=68';
const WIDE = 'w=1920&h=1080';
const TALL = 'w=800&h=1300&crop=focalpoint';

/** `across` is what a tall crop keeps in the middle, 0 to 1. */
function place(address: string, across: number) {
  const src = `https://images.unsplash.com/${address}&${LOOK}`;
  return { wide: `${src}&${WIDE}`, tall: `${src}&${TALL}&fp-x=${across}` };
}

export const PLACES = {
  classroom: place('photo-1757192420362-3629ce30d2e3?ixid=M3wxMTc1ODM4fDB8MXxzZWFyY2h8MXx8ZW1wdHklMjBsZWN0dXJlJTIwaGFsbHxlbnwxfDB8fHwxNzk4Mjc5Mzc0fDA&ixlib=rb-4.1.0', 0.5),
  oldClassroom: place('photo-1777259759623-b39589cfff9b?ixid=M3wxMTc1ODM4fDB8MXxzZWFyY2h8Mnx8ZW1wdHklMjBsZWN0dXJlJTIwaGFsbHxlbnwxfDB8fHwxNzk4Mjc5Mzc0fDA&ixlib=rb-4.1.0', 0.5),
  metro: place('photo-1643467220785-49612855af5a?ixid=M3wxMTc1ODM4fDB8MXxzZWFyY2h8Mnx8bWV0cm8lMjB0cmFpbiUyMGluZGlhfGVufDF8MHx8fDE3OTgyNzkzNzd8MA&ixlib=rb-4.1.0', 0.45),
  gym: place('photo-1544033527-b192daee1f5b?ixid=M3wxMTc1ODM4fDB8MXxzZWFyY2h8MXx8Z3ltJTIwYmxhY2slMjBhbmQlMjB3aGl0ZSUyMHdlaWdodHN8ZW58MXwwfHx8MTc5ODI3OTQxMHww&ixlib=rb-4.1.0', 0.5),
  street: place('photo-1764097239465-35c71bc67530?ixid=M3wxMTc1ODM4fDB8MXxzZWFyY2h8NXx8YmFja3BhY2slMjBzdHJlZXQlMjBpbmRpYXxlbnwxfDB8fHwxNzk4Mjc5NTcwfDA&ixlib=rb-4.1.0', 0.5),
  train: place('photo-1654954193232-c716eeba1e9b?ixid=M3wxMTc1ODM4fDB8MXxzZWFyY2h8OXx8aW5kaWFuJTIwcmFpbHdheXMlMjB0cmFpbnxlbnwxfDB8fHwxNzk4Mjc5NDMzfDA&ixlib=rb-4.1.0', 0.35),
  mountains: place('photo-1700241765943-32b32211756f?ixid=M3wxMTc1ODM4fDB8MXxzZWFyY2h8OHx8aGltYWNoYWwlMjBtb3VudGFpbnN8ZW58MXwwfHx8MTc5ODI3OTU2MHww&ixlib=rb-4.1.0', 0.5),
  maidan: place('photo-1715020233765-cfe1ad0633ef?ixid=M3wxMTc1ODM4fDB8MXxzZWFyY2h8OXx8c3RyZWV0JTIwY3JpY2tldCUyMGluZGlhfGVufDF8MHx8fDE3OTgyNzk1NjJ8MA&ixlib=rb-4.1.0', 0.49),
} as const;
export type PlaceId = keyof typeof PLACES;
