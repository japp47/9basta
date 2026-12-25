import { isSameOriginPath, toSafeHref } from './safeUrl';

describe('toSafeHref', () => {
  it.each(['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,<script>alert(1)</script>', 'vbscript:msgbox(1)'])('refuses %s', (raw) => {
    expect(toSafeHref(raw)).toBeUndefined();
  });

  it('keeps https, mailto and same-site paths', () => {
    expect(toSafeHref('https://9basta.example/bags')).toBe('https://9basta.example/bags');
    expect(toSafeHref('mailto:hello@9basta.example')).toBe('mailto:hello@9basta.example');
    expect(toSafeHref('/klub')).toBe(`${window.location.origin}/klub`);
  });
});

describe('isSameOriginPath', () => {
  it('allows paths on this site and refuses other sites', () => {
    expect(isSameOriginPath('/klub#vote')).toBe(true);
    expect(isSameOriginPath('https://evil.example/login')).toBe(false);
    expect(isSameOriginPath('//evil.example')).toBe(false);
  });
});
