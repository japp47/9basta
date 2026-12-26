import { useRef, type CSSProperties } from 'react';
import { BagIllustration } from '@/components/brand/BagIllustration';
import type { BagColourId, PatchId } from '@/constants/catalog';
import { Bag3D } from '@/features/bag3d/Bag3D';
import { useHasBeenNear } from '@/hooks/useInView';
import { useThemeStore } from '@/hooks/useTheme';
import { cn } from '@/lib/cn';
import { letterSize } from './letterSize';
import { EMPTY_STAGE_WORD, SAMPLE_NAME, stageLook } from './stageLook';

const LOAD_MARGIN = '500px';
const FALLBACK_SIZE = 380;

interface NameStageProps {
  colour: BagColourId;
  patch: PatchId;
  name: string;
  className?: string;
}

/** Your name, as wide as the wall, with your bag standing in front of it. The 3D bag loads only when it is about to be seen. */
export function NameStage({ colour, patch, name, className }: NameStageProps) {
  const stage = useRef<HTMLDivElement>(null);
  const isNear = useHasBeenNear(stage, LOAD_MARGIN);
  const word = name.trim() || EMPTY_STAGE_WORD;
  const sewnName = name || SAMPLE_NAME;
  const theme = useThemeStore((state) => state.theme);
  const look = stageLook(colour, theme);
  return (
    <div
      ref={stage}
      className={cn('@container relative isolate overflow-hidden rounded-stage transition-colors duration-500 motion-reduce:transition-none', className)}
      style={{ '--ground': look.ground, backgroundColor: look.ground, color: look.letters } as CSSProperties}
    >
      {/* A spotlight on the wall, and the floor falling away. */}
      <span aria-hidden="true" className="absolute inset-0 -z-2 bg-[radial-gradient(70%_46%_at_50%_52%,rgb(255_255_255/.5),transparent),linear-gradient(to_top,color-mix(in_oklab,var(--ground)_82%,black),transparent_30%)] dark:bg-[radial-gradient(64%_44%_at_50%_54%,rgb(255_190_40/.66),rgb(226_132_14/.18)_62%,transparent),linear-gradient(to_top,color-mix(in_oklab,var(--ground)_82%,black),transparent_30%)]" />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-[calc(74%-.12em)] -z-1 text-center headline leading-[.76] whitespace-nowrap transition-colors duration-500 motion-reduce:transition-none" style={{ fontSize: letterSize(word) }}>
        {word}
      </span>
      {isNear ? (
        <Bag3D className="absolute inset-x-0 top-[18%] bottom-[1%]" model={{ kind: 'core', colour, patch, name: sewnName, showTag: patch !== 'none' }} mode="hero" fallbackSize={FALLBACK_SIZE} />
      ) : (
        <div className="absolute inset-x-0 top-[18%] bottom-[1%] flex items-center justify-center">
          <BagIllustration size={FALLBACK_SIZE} colour={colour} patch={patch} name={sewnName} />
        </div>
      )}
    </div>
  );
}
