import { Logo } from '../shared/ui/logo.tsx';
import './guide-page.css';
import { ArmiesSection } from './sections/armies-section.tsx';
import { BrandSection } from './sections/brand-section.tsx';
import { ButtonsSection } from './sections/buttons-section.tsx';
import { CardsSection } from './sections/cards-section.tsx';
import { ProgressSection } from './sections/progress-section.tsx';
import { SurfacesSection } from './sections/surfaces-section.tsx';
import { TypographySection } from './sections/typography-section.tsx';

export function GuidePage() {
  return (
    <main class="guide">
      <header>
        <Logo />
        <p>
          The map is behind everything. On top of it there is glass, and the only color belongs to whoever is in focus.
        </p>
      </header>
      <SurfacesSection />
      <ButtonsSection />
      <ArmiesSection />
      <CardsSection />
      <TypographySection />
      <ProgressSection />
      <BrandSection />
    </main>
  );
}
