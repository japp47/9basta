import { proxyLink, readProxy, whatsAppLink } from './proxy';

const hashOf = (link: string): string => new URL(link).hash;

describe('Proxy links', () => {
  it('carries a name in any script, and never in the part a server sees', () => {
    for (const name of ['Rohan', 'जसप्रीत', 'Mary Jo']) {
      const link = proxyLink(name, 'https://example.com');
      expect(readProxy(hashOf(link))).toBe(name);
      expect(new URL(link).pathname + new URL(link).search).toBe('/klub/chhutti');
    }
  });

  it('refuses anything that is not a plain name', () => {
    for (const bad of ['#proxy=', '#proxy=R', '#proxy=%E0%A4%A', '#proxy=%3Cimg%20src%3Dx%3E', `#proxy=${'a'.repeat(40)}`, '#proxy=visit%20evil.com', '#roll-call', '']) {
      expect(readProxy(bad)).toBeUndefined();
    }
  });

  it('puts the whole message into the share link', () => {
    expect(new URL(whatsAppLink('Aa & b #1')).searchParams.get('text')).toBe('Aa & b #1');
  });
});
