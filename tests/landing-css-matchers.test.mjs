import { describe, expect, it } from 'vitest';
import { declRules, declValue, growsIn, hasDecl, mediaCss, tracks } from './helpers/landing.mjs';

// The CSS matchers read the meaning of a declaration, not the minifier's
// spelling: merged selector lists, reordered declarations, `flex:auto` for
// `flex:1 1 auto`, and spacing inside selectors all match the same rule.
const minified = [
  '.footer-top{flex:auto;align-content:center}',
  '.a,.footer-name-row,.b{height:calc(clamp(120px,14.2vw,204px)/1.28205)}',
  '@media (width<=1024px){.footer-centre{order:1}.footer-switches{order:2}}',
  '@media (width>1024px){html.fx .svc-card{ height: clamp(480px, min(1px,2px), 600px) }}',
].join('');

describe('landing CSS matchers read meaning, not the minifier spelling', () => {
  it('finds a rule inside a merged selector list, whatever the spacing', () => {
    expect(hasDecl(minified, '.footer-name-row', 'height', /^calc\(clamp\(120px/)).toBe(true);
    expect(hasDecl(minified, 'html.fx   .svc-card', 'height', /^clamp\(/)).toBe(true);
  });

  it('finds a nested rule the minifier scoped with its ancestor (.footer .x:hover)', () => {
    expect(hasDecl('.footer .footer-social:hover{transform:translateY(-2px)}', '.footer-social:hover', 'transform', /translateY/)).toBe(true);
    expect(hasDecl('.footer .footer-social-x:hover{transform:none}', '.footer-social:hover', 'transform')).toBe(false);
  });

  it('does not depend on the order of declarations', () => {
    expect(declValue(minified, '.footer-top', 'align-content')).toBe('center');
  });

  it('treats flex:auto and flex:1 1 auto as the same grow factor, and flex:none as none', () => {
    expect(growsIn('.footer-top{flex:1 1 auto}', '.footer-top')).toBe(true);
    expect(growsIn(minified, '.footer-top')).toBe(true);
    expect(growsIn('.track{flex:none}', '.track')).toBe(false);
  });

  it('mediaCss keeps only the bodies of the @media blocks that pass the test', () => {
    const mobile = mediaCss(minified, (header) => header.includes('width<=1024px'));
    expect(declValue(mobile, '.footer-switches', 'order')).toBe('2');
    expect(declValue(mobile, 'html.fx .svc-card', 'height')).toBeUndefined();
  });

  it('splits a grid track list at the top level only', () => {
    expect(tracks('minmax(0,1fr) auto minmax(0,1fr)')).toHaveLength(3);
  });

  it('a selector that is absent matches nothing, so a negative check cannot pass vacuously', () => {
    expect(declRules(minified, '.missing')).toEqual([]);
    expect(hasDecl(minified, '.missing', 'height')).toBe(false);
  });
});
