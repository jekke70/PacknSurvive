export type LangCode = 'sv' | 'en' | 'de' | 'nl' | 'fr' | 'it' | 'es';

export interface LanguageOption {
  code: LangCode;
  flag: string;
  short: string;
  nativeName: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'sv', flag: '🇸🇪', short: 'SV', nativeName: 'Svenska' },
  { code: 'en', flag: '🇬🇧', short: 'EN', nativeName: 'English' },
  { code: 'de', flag: '🇩🇪', short: 'DE', nativeName: 'Deutsch' },
  { code: 'nl', flag: '🇳🇱', short: 'NL', nativeName: 'Nederlands' },
  { code: 'fr', flag: '🇫🇷', short: 'FR', nativeName: 'Français' },
  { code: 'it', flag: '🇮🇹', short: 'IT', nativeName: 'Italiano' },
  { code: 'es', flag: '🇪🇸', short: 'ES', nativeName: 'Español' },
];

export interface EquipmentTranslation {
  name: string;
  short: string;
  desc: string;
}

export interface EventTranslation {
  title: string;
  place: string;
  desc: string;
}

export interface DestinationTranslation {
  name: string;
  shortName: string;
  region: string;
  riskSummary: string;
  description: string;
  ruleLabel?: string;
  ruleDetail?: string;
  events: EventTranslation[];
  factBadge?: string;
  factTag?: string;
  fact: string;
}

export type DestinationContentMap = Record<string, DestinationTranslation>;

export interface UniverseAppItem {
  id: string;
  icon: string;
  url: string;
  host: string;
  title: Record<LangCode, string>;
  desc: Record<LangCode, string>;
  badge: Record<LangCode, string>;
}
