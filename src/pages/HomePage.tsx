import { ChhuttiTeaser } from '@/features/chhutti/components/ChhuttiTeaser';
import { CommunitySection } from './home/CommunitySection';
import { DropProducts } from './home/DropProducts';
import { HeroSection } from './home/HeroSection';
import { KlubSection } from './home/KlubSection';
import { MakeItYoursTeaser } from './home/MakeItYoursTeaser';
import { ScenesSection } from './home/ScenesSection';
import { PAGE_META } from '@/constants/meta';
import { usePageMeta } from '@/hooks/usePageMeta';

export function HomePage() {
  usePageMeta(PAGE_META.home);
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
