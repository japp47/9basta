import { ChhuttiTeaser } from '@/features/chhutti/components/ChhuttiTeaser';
import { CommunitySection } from './home/CommunitySection';
import { DropProducts } from './home/DropProducts';
import { HeroSection } from './home/HeroSection';
import { KlubSection } from './home/KlubSection';
import { MakeItYoursTeaser } from './home/MakeItYoursTeaser';
import { ScenesSection } from './home/ScenesSection';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export function HomePage() {
  useDocumentTitle('9Basta: your school bag grew up');
  return (
    <>
      <HeroSection />
      <ScenesSection />
      <DropProducts />
      <ChhuttiTeaser />
      <MakeItYoursTeaser />
      <KlubSection />
      <CommunitySection />
    </>
  );
}
