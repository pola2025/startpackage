import { describe, expect, it } from 'vitest';
import { HOMEPAGE_STYLE_OPTIONS, RETIRED_HOMEPAGE_STYLES, getHomepageStyleName, getPreviousHomepageStyleName, isNewRetiredHomepageStyleSelection, isPaidHomepageStyle } from '../homepage-styles';

describe('homepage replacement catalog', () => {
  it('excludes retired choices and keeps their historical labels', () => {
    for (const retired of RETIRED_HOMEPAGE_STYLES) {
      expect(HOMEPAGE_STYLE_OPTIONS.some(option => option.url === retired.url)).toBe(false);
      expect(getHomepageStyleName(retired.url + '/')).toBe(retired.name);
    }
    expect(RETIRED_HOMEPAGE_STYLES.map(option => option.name)).toEqual([
      '스타일 1', '스타일 2', '스타일 3', '스타일 4', '스타일 5',
      '스타일 6', '스타일 7', '스타일 8', '스타일 9',
    ]);
  });
  it('offers only the five new styles with their full names', () => {
    expect(HOMEPAGE_STYLE_OPTIONS.map(option => option.name)).toEqual([
      '신규 1 · 선택형', '신규 2 · 대화형', '신규 3 · 제안형', '신규 4 · 비교형', '신규 5 · 브리핑형',
    ]);
    expect(HOMEPAGE_STYLE_OPTIONS.filter(option => option.category === 'new')).toHaveLength(5);
    expect(HOMEPAGE_STYLE_OPTIONS.filter(option => option.paid)).toHaveLength(0);
    expect(new Set(HOMEPAGE_STYLE_OPTIONS.map(option => option.url)).size).toBe(HOMEPAGE_STYLE_OPTIONS.length);
    for (const option of HOMEPAGE_STYLE_OPTIONS) {
      expect(getHomepageStyleName(option.url)).toBe(option.name);
      expect(isPaidHomepageStyle(option.url)).toBe(false);
    }
  });
  it('blocks retired URLs as new selections while accepting the same saved URL', () => {
    for (const { url } of RETIRED_HOMEPAGE_STYLES) {
      expect(isNewRetiredHomepageStyleSelection(url)).toBe(true);
      expect(isNewRetiredHomepageStyleSelection(url, url + '?history=1')).toBe(false);
    }
    expect(isNewRetiredHomepageStyleSelection('https://jmbiz.imweb.me/', 'https://brpartners.kr/')).toBe(true);
    expect(isNewRetiredHomepageStyleSelection(HOMEPAGE_STYLE_OPTIONS[0].url)).toBe(false);
  });
  it('keeps pre-existing demo and excluded paid URL compatibility', () => {
    expect(getHomepageStyleName('https://jmbiz.imweb.me/')).toBe('스타일 3');
    expect(getHomepageStyleName('https://startpackage-demo2.vercel.app/')).toBe('스타일 8');
    expect(getHomepageStyleName('https://jsbizfunding.kr/')).toBe('유료옵션 1');
    expect(getHomepageStyleName('https://startpackage-demo4.vercel.app/')).toBe('유료옵션 2');
    expect(getHomepageStyleName('https://richway-biz.com/')).toBe('유료옵션 3');
    expect(getPreviousHomepageStyleName('https://startpackagedemo5.vercel.app/?old=1')).toBe('이전 옵션 3');
    expect(getPreviousHomepageStyleName('유료옵션 2')).toBe('이전 옵션 2');
    expect(getPreviousHomepageStyleName(HOMEPAGE_STYLE_OPTIONS[0].url)).toBeNull();
    expect(isPaidHomepageStyle('https://jsbizfunding.kr/')).toBe(true);
    expect(isPaidHomepageStyle('https://startpackage-demo4.vercel.app/')).toBe(true);
    expect(isPaidHomepageStyle('https://richway-biz.com/')).toBe(true);
    expect(isPaidHomepageStyle('https://startpackagedemo5.vercel.app/')).toBe(true);
  });
});
