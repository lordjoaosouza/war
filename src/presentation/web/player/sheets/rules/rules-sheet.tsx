import { messages } from '../../../shared/i18n/i18n.ts';
import { Sheet } from '../sheet.tsx';
import './rules-sheet.css';

export function RulesSheet() {
  const { title, sections } = messages.value.rulebook;
  return (
    <Sheet title={title}>
      <div class="rules">
        {sections.map(({ heading, paragraphs }, section) => (
          <section key={section}>
            {heading && <h3>{heading}</h3>}
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
    </Sheet>
  );
}
