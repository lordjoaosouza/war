export interface RulebookSection {
  readonly heading: string | null;
  readonly paragraphs: readonly string[];
}

export interface Rulebook {
  readonly title: string;
  readonly sections: readonly RulebookSection[];
}
