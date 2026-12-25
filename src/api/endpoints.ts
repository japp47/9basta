export const ENDPOINTS = {
  PRODUCTS: '/products',
  CURRENT_DROP: '/drops/current',
  DROP_WAITLIST: '/drops/current/waitlist',
  KLUB_STATS: '/klub/stats',
  KLUB_MEMBERS: '/klub/members',
  KLUB_ME: '/klub/members/me',
  KLUB_SUBSCRIBE: '/klub/subscribe',
  CHHUTTI_REGISTER: '/klub/chhutti/register',
  CURRENT_VOTE: '/votes/current',
  VOTE_BALLOTS: '/votes/:voteId/ballots',
  BUILDS: '/community/builds',
  BUILD_UPVOTES: '/community/builds/:buildId/upvotes',
  CHAPTERS: '/chapters',
  MEETUPS: '/klub/meetups',
  MEETUP_RSVPS: '/klub/meetups/:meetupId/rsvps',
  CITY_BACKERS: '/chapters/forming/:cityId/backers',
} as const;

/** Fills `:param` placeholders, encoding each value. */
export function withParams(template: string, params: Record<string, string>): string {
  return template.replace(/:([a-zA-Z]+)/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : encodeURIComponent(value);
  });
}
