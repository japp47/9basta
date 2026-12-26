import { useState } from 'react';
import { useLocation } from 'react-router';
import { Benches } from '@/features/chhutti/components/Benches';
import { Cities } from '@/features/chhutti/components/Cities';
import { DeskRave } from '@/features/chhutti/components/DeskRave';
import { Games } from '@/features/chhutti/components/Games';
import { Glow } from '@/features/chhutti/components/Glow';
import { Gully } from '@/features/chhutti/components/Gully';
import { Hero } from '@/features/chhutti/components/Hero';
import { LastPeriod } from '@/features/chhutti/components/LastPeriod';
import { PhotoCredits } from '@/features/chhutti/components/PhotoCredits';
import { Proxy } from '@/features/chhutti/components/Proxy';
import { RollCall } from '@/features/chhutti/components/RollCall';
import { Sunday } from '@/features/chhutti/components/Sunday';
import { Timetable } from '@/features/chhutti/components/Timetable';
import { WhyUs } from '@/features/chhutti/components/WhyUs';
import type { RunCityId } from '@/features/chhutti/constants';
import { readProxy } from '@/features/chhutti/proxy';
import { DEFAULT_STAGE_OF_LIFE, type StageOfLifeId } from '@/features/chhutti/reasons';
import { PAGE_META } from '@/constants/meta';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Chhutti, the Klub's run club. The one page on the site that is dark from top to bottom. */
export function ChhuttiPage() {
  usePageMeta(PAGE_META.chhutti);
  const { hash } = useLocation();
  // Read once: following a link further down the page changes the hash, and the friend is still the friend.
  const [invitee] = useState(() => readProxy(hash));
  const [city, setCity] = useState<RunCityId>('ncr');
  const [stage, setStage] = useState<StageOfLifeId>(DEFAULT_STAGE_OF_LIFE);
  return (
    <div data-ground="night" className="relative isolate overflow-x-clip bg-night [color-scheme:dark]">
      <Glow />
      <Hero invitee={invitee} />
      <LastPeriod />
      <WhyUs stage={stage} onStageChange={setStage} />
      <Sunday />
      <DeskRave />
      <Gully />
      <Games />
      <Benches />
      <Timetable />
      <Cities onPick={setCity} />
      <RollCall city={city} onCityChange={setCity} stage={stage} onStageChange={setStage} invitee={invitee} />
      <Proxy />
      <PhotoCredits />
    </div>
  );
}
