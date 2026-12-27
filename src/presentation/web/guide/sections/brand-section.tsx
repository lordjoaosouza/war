import { Logo } from '../../shared/ui/logo.tsx';
import './brand-section.css';

const ICON_WIDTHS_PX = [104, 56, 24];

export function BrandSection() {
  return (
    <section class="paper brand">
      <h2>The fighter jet is the A</h2>
      <Logo />
      <div>
        {ICON_WIDTHS_PX.map((width) => (
          <img key={width} src="/icon.svg" alt={`Icon, ${width} pixels wide`} width={width} />
        ))}
      </div>
    </section>
  );
}
