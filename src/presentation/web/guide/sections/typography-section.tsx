import './typography-section.css';

interface WeightSample {
  readonly use: string;
  readonly weight: string;
  readonly size: string;
  readonly text: string;
}

const WEIGHTS: readonly WeightSample[] = [
  { use: 'Display', weight: '--weight-display', size: '3.6rem', text: 'Beto’s turn' },
  { use: 'Title', weight: '--weight-title', size: '2.1rem', text: 'Your cards' },
  { use: 'Strong', weight: '--weight-strong', size: '1.45rem', text: 'Middle East' },
  { use: 'Support', weight: '--weight-support', size: '1.45rem', text: 'attacks from Brazil' },
  { use: 'Text', weight: '--weight-text', size: '1.45rem', text: 'Tap a lit territory.' },
];

const SIZE_COUNT = 7;

const SIZES = Array.from({ length: SIZE_COUNT }, (_, index) => `--size-${index + 1}`);

const currentValue = (property: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(property).trim();

const sizeInRem = (property: string): string => String(Number.parseFloat(currentValue(property)));

export function TypographySection() {
  return (
    <section class="glass typography">
      <h2>A single typeface, at its normal width</h2>
      <dl>
        {WEIGHTS.map(({ use, weight, size, text }) => (
          <div key={use}>
            <dt style={{ fontWeight: `var(${weight})`, fontSize: size }}>{text}</dt>
            <dd>
              {use}, {currentValue(weight)}
            </dd>
          </div>
        ))}
      </dl>
      <ol>
        {SIZES.map((size) => (
          <li key={size}>
            <span style={{ fontSize: `var(${size})` }}>War</span>
            {sizeInRem(size)}
          </li>
        ))}
      </ol>
    </section>
  );
}
