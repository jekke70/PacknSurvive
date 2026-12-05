import { LANGUAGES, type LangCode, type LanguageOption, type DestinationContentMap } from './types';
import { UI_STRINGS, type UiStrings } from './ui';
import { EQUIPMENT_TRANSLATIONS } from './equipment';
import { UNIVERSE_APPS } from './universe';
import { CONTENT_EN } from './content/en';
import { CONTENT_DE } from './content/de';
import { CONTENT_NL } from './content/nl';
import { CONTENT_FR } from './content/fr';
import { CONTENT_IT } from './content/it';
import { CONTENT_ES } from './content/es';

export { LANGUAGES };
export type { LangCode, LanguageOption, UiStrings };

export const STORAGE_LANG_KEY = 'crazycamper_lang';

const CONTENT_BY_LANG: Record<Exclude<LangCode, 'sv'>, DestinationContentMap> = {
  en: CONTENT_EN,
  de: CONTENT_DE,
  nl: CONTENT_NL,
  fr: CONTENT_FR,
  it: CONTENT_IT,
  es: CONTENT_ES,
};

const VALID_LANGS = new Set<string>(LANGUAGES.map((l) => l.code));

let currentLang: LangCode = loadInitialLang();

function normalizeLangCandidate(raw: string | null | undefined): LangCode | null {
  if (!raw) return null;
  const base = String(raw).trim().toLowerCase().split(/[-_]/)[0];
  return VALID_LANGS.has(base) ? (base as LangCode) : null;
}

function loadInitialLang(): LangCode {
  // 1) URL parameter ?lang= (e.g. ?lang=de)
  try {
    if (typeof window !== 'undefined' && window.location && window.location.search) {
      const urlParam = new URLSearchParams(window.location.search).get('lang');
      const fromUrl = normalizeLangCandidate(urlParam);
      if (fromUrl) {
        return fromUrl;
      }
    }
  } catch {
    // ignore URL parsing errors
  }

  // 2) Saved language in localStorage
  try {
    const saved = localStorage.getItem(STORAGE_LANG_KEY);
    const fromStorage = normalizeLangCandidate(saved);
    if (fromStorage) {
      return fromStorage;
    }
  } catch {
    // ignore storage errors
  }

  // 3) Browser language (navigator.languages / navigator.language)
  try {
    if (typeof navigator !== 'undefined') {
      const candidates: string[] = [];
      if (Array.isArray(navigator.languages)) {
        candidates.push(...navigator.languages);
      }
      if (navigator.language) {
        candidates.push(navigator.language);
      }
      for (const cand of candidates) {
        const matched = normalizeLangCandidate(cand);
        if (matched) {
          return matched;
        }
      }
    }
  } catch {
    // ignore navigator errors
  }

  // 4) English fallback for all other languages
  return 'en';
}

export function withLangParam(rawUrl: string, lang: LangCode = currentLang): string {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (host === 'crazycamper.org' || host.endsWith('.crazycamper.org')) {
      parsed.searchParams.set('lang', lang);
      return parsed.toString();
    }
    return rawUrl;
  } catch {
    return rawUrl;
  }
}

export function getLang(): LangCode {
  return currentLang;
}

export function getCurrentLanguageOption(): LanguageOption {
  return LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];
}

export function setLang(lang: LangCode): void {
  if (!VALID_LANGS.has(lang)) return;
  currentLang = lang;
  try {
    localStorage.setItem(STORAGE_LANG_KEY, lang);
  } catch {
    // ignore storage errors
  }
  try {
    document.documentElement.lang = lang;
  } catch {
    // ignore
  }
}

export function getStrings(lang: LangCode = currentLang): UiStrings {
  return UI_STRINGS[lang] || UI_STRINGS.sv;
}

export function t(key: Exclude<keyof UiStrings, 'tileNames'>, params?: Record<string, string | number>): string {
  const dict = getStrings();
  let str = (dict[key] as string) || (UI_STRINGS.sv[key] as string) || String(key);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return str;
}

export function getEquipmentText(item: { id: string; name: string; short: string; desc: string }): {
  name: string;
  short: string;
  desc: string;
} {
  if (currentLang === 'sv') {
    return { name: item.name, short: item.short, desc: item.desc };
  }
  const map = EQUIPMENT_TRANSLATIONS[currentLang];
  const tr = map?.[item.id];
  if (!tr) return { name: item.name, short: item.short, desc: item.desc };
  return tr;
}

export function getDifficultyLabel(svDifficulty: string): string {
  switch (svDifficulty) {
    case 'Lätt':
      return t('diffEasy');
    case 'Medel':
      return t('diffMedium');
    case 'Svår':
      return t('diffHard');
    case 'Expert':
      return t('diffExpert');
    case 'Legendarisk':
      return t('diffLegendary');
    default:
      return svDifficulty;
  }
}

export function getStatLabel(statKey: string): string {
  if (statKey === 'warmth') return t('statWarmth');
  if (statKey === 'food') return t('statFood');
  if (statKey === 'shelter') return t('statShelter');
  if (statKey === 'weight') return t('statWeight');
  return statKey;
}

export function getDestinationText(dest: {
  id: string;
  name: string;
  shortName?: string;
  region: string;
  difficulty: string;
  riskSummary: string;
  description: string;
  specialRule?: { label?: string; detail?: string };
}): {
  name: string;
  shortName: string;
  region: string;
  difficulty: string;
  riskSummary: string;
  description: string;
  ruleLabel: string;
  ruleDetail: string;
} {
  const diffLabel = getDifficultyLabel(dest.difficulty);
  if (currentLang === 'sv') {
    return {
      name: dest.name,
      shortName: dest.shortName || dest.name,
      region: dest.region,
      difficulty: diffLabel,
      riskSummary: dest.riskSummary,
      description: dest.description,
      ruleLabel: dest.specialRule?.label || '',
      ruleDetail: dest.specialRule?.detail || '',
    };
  }
  const tr = CONTENT_BY_LANG[currentLang]?.[dest.id];
  if (!tr) {
    return {
      name: dest.name,
      shortName: dest.shortName || dest.name,
      region: dest.region,
      difficulty: diffLabel,
      riskSummary: dest.riskSummary,
      description: dest.description,
      ruleLabel: dest.specialRule?.label || '',
      ruleDetail: dest.specialRule?.detail || '',
    };
  }
  return {
    name: tr.name,
    shortName: tr.shortName || tr.name,
    region: tr.region,
    difficulty: diffLabel,
    riskSummary: tr.riskSummary,
    description: tr.description,
    ruleLabel: tr.ruleLabel ?? dest.specialRule?.label ?? '',
    ruleDetail: tr.ruleDetail ?? dest.specialRule?.detail ?? '',
  };
}

export function getEventText(
  destId: string,
  eventIndex: number,
  origEv: { title: string; place?: string; desc: string }
): { title: string; place: string; desc: string } {
  if (currentLang === 'sv') {
    return { title: origEv.title, place: origEv.place || '', desc: origEv.desc };
  }
  const tr = CONTENT_BY_LANG[currentLang]?.[destId]?.events?.[eventIndex];
  if (!tr) {
    return { title: origEv.title, place: origEv.place || '', desc: origEv.desc };
  }
  return tr;
}

export function getFactText(
  destId: string,
  svFact: { badge?: string; tag?: string; fact: string }
): { badge: string; tag: string; fact: string } {
  if (currentLang === 'sv') {
    return {
      badge: svFact.badge || t('simPostcardDefaultBadge'),
      tag: svFact.tag || '',
      fact: svFact.fact,
    };
  }
  const tr = CONTENT_BY_LANG[currentLang]?.[destId];
  if (!tr) {
    return {
      badge: svFact.badge || t('simPostcardDefaultBadge'),
      tag: svFact.tag || '',
      fact: svFact.fact,
    };
  }
  return {
    badge: tr.factBadge || t('simPostcardDefaultBadge'),
    tag: tr.factTag || svFact.tag || '',
    fact: tr.fact,
  };
}

export function getMoodLabel(mood: string): string {
  switch (mood) {
    case 'sun':
      return t('moodSun');
    case 'rain':
      return t('moodRain');
    case 'storm':
      return t('moodStorm');
    case 'snow':
      return t('moodSnow');
    case 'fire':
      return t('moodFire');
    case 'night':
      return t('moodNight');
    case 'sunset':
      return t('moodSunset');
    case 'winter':
      return t('moodWinter');
    case 'day':
      return t('moodDay');
    case 'desert':
      return t('moodDesert');
    default:
      return t('moodDefault');
  }
}

export function getEventWeatherLabel(mood: string): string {
  switch (mood) {
    case 'storm':
      return t('evMoodStorm');
    case 'rain':
      return t('evMoodRain');
    case 'snow':
      return t('evMoodSnow');
    case 'sun':
      return t('evMoodSun');
    case 'fire':
      return t('evMoodFire');
    case 'night':
      return t('evMoodNight');
    default:
      return t('evMoodDefault');
  }
}

export function getTileName(tileIndex: number): string {
  const dict = getStrings();
  return dict.tileNames?.[tileIndex] || UI_STRINGS.sv.tileNames[tileIndex] || '';
}

export function getUniverseApps(): Array<{
  id: string;
  icon: string;
  url: string;
  host: string;
  title: string;
  desc: string;
  badge: string;
}> {
  return UNIVERSE_APPS.map((app) => ({
    id: app.id,
    icon: app.icon,
    url: withLangParam(app.url, currentLang),
    host: app.host,
    title: app.title[currentLang] || app.title.sv,
    desc: app.desc[currentLang] || app.desc.sv,
    badge: app.badge[currentLang] || app.badge.sv,
  }));
}
