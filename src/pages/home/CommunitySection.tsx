import { TextLink } from '@/components/ui/TextLink';
import { klubSection, SECTION_IDS } from '@/constants/routes';
import { BuildGallery } from '@/features/community/components/BuildGallery';
import { useBuilds } from '@/features/community/hooks';

/** Shows up once members have posted builds. Until then the Klub page carries the invitation. */
export function CommunitySection() {
  const builds = useBuilds('top');
  if (!builds.data?.length) return null;
  return (
    <section aria-labelledby="community-title" className="wrap py-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 id="community-title" className="font-display text-display-md font-bold">
            Designed by the Klub.
          </h2>
          <p className="text-body">Members post builds, the Klub upvotes, and the top one goes to a vote for the next drop.</p>
        </div>
        <TextLink to={klubSection(SECTION_IDS.KLUB_BUILDS)}>See every build</TextLink>
      </div>
      <BuildGallery limit={3} showSort={false} />
    </section>
  );
}
