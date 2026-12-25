import { useReducer } from 'react';
import { Gathri } from '@/components/brand/Gathri';
import { cn } from '@/lib/cn';
import { callOut, isLuckyGuess, isOpen, openTable, play, PLAYER_IDS, PLAYER_NAMES, ROLES, shuffleRoles, type Chit, type PlayerId } from '../chits';
import { GAMES } from '../reasons';
import { nightButton } from './nightButton';
import { Photo } from './Photo';

const FACE = '@container absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-md backface-hidden';

interface PaperChitProps {
  chit: Chit;
  index: number;
  isFaceUp: boolean;
  canPress: boolean;
  onPress: () => void;
}

function PaperChit({ chit, index, isFaceUp, canPress, onPress }: PaperChitProps) {
  const role = ROLES[chit.role];
  const owner = chit.owner && PLAYER_NAMES[chit.owner];
  const label = isFaceUp ? `${owner ?? ''}: ${role.name}` : `Chit ${index + 1}, folded${owner ? `, held by ${owner}` : ''}`;
  return (
    <button type="button" aria-label={label} disabled={!canPress} onClick={onPress} className="group/chit flex flex-col items-center gap-3 rounded-md perspective-[900px] enabled:cursor-pointer">
      <span className={cn('relative block aspect-[4/5] w-full transition-transform duration-500 ease-(--ease-soft) transform-3d motion-reduce:duration-0', isFaceUp ? 'rotate-y-180' : 'group-enabled/chit:group-hover/chit:-translate-y-2')}>
        <span className={cn(FACE, 'border-[1.5px] border-night-line bg-night-raised transition-colors duration-200 group-enabled/chit:group-hover/chit:border-lamp')}>
          <Gathri size={44} color="var(--color-lamp)" bg="var(--color-night-raised)" className="h-[34%] w-auto" />
        </span>
        <span className={cn(FACE, 'rotate-y-180', role.look)}>
          <span className="headline text-[21cqw] leading-none">{role.name}</span>
          <span className="mt-1.5 text-[max(12px,10cqw)] font-semibold tabular-nums">{role.points}</span>
        </span>
      </span>
      <span className={cn('h-6 text-sm font-semibold', chit.owner === 'you' ? 'text-lamp' : 'text-dust')}>{owner}</span>
    </button>
  );
}

function Score({ id, points }: { id: PlayerId; points: number }) {
  return (
    <div className="flex items-center gap-2">
      <dt className="text-dust">{PLAYER_NAMES[id]}</dt>
      <dd className="font-semibold tabular-nums">{points}</dd>
    </div>
  );
}

/** Raja Mantri Chor Sipahi, playable, next to the games that need a ground. */
export function Games() {
  const [table, move] = useReducer(play, undefined, () => openTable(shuffleRoles()));

  function press(chit: number) {
    move(table.phase === 'guess' ? { type: 'guess', chit } : { type: 'pick', chit, isLucky: isLuckyGuess() });
  }

  return (
    <section aria-labelledby="games-title" className="relative z-1 py-28 lg:py-40">
      <div className="wrap flex flex-col gap-14 lg:gap-24">
        <h2 id="games-title" className="max-w-[15ch] headline text-[clamp(2.25rem,1rem+5vw,5.5rem)]">
          Games you still know the rules to
        </h2>

        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,.82fr)_minmax(0,1.18fr)]">
          <div className="overflow-hidden rounded-card max-lg:aspect-square">
            <Photo id="stapu" sizes="(min-width: 1024px) 40vw, 100vw" className="size-full object-cover" />
          </div>

          <div className="flex flex-col justify-between gap-14 lg:gap-20">
            <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
              {GAMES.map((game) => (
                <div key={game.id} className="flex flex-col gap-1">
                  <dt className="text-xl leading-tight font-bold [font-stretch:115%]">{game.title}</dt>
                  <dd className="max-w-[34ch] text-dust">{game.body}</dd>
                </div>
              ))}
            </dl>

            <div role="group" aria-label="Raja Mantri Chor Sipahi" className="flex flex-col gap-6 border-t border-night-line pt-9">
              <div className="flex flex-col gap-2">
                <p className="text-dust">Raja Mantri Chor Sipahi. Play a round now.</p>
                <p aria-live="polite" className="min-h-[2.2em] text-[clamp(1.375rem,1.1rem+1.1vw,2rem)] leading-[1.1] font-bold [font-stretch:115%]">
                  {callOut(table)}
                </p>
              </div>
              <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
                {table.chits.map((chit, index) => {
                  const isFaceUp = isOpen(table, chit);
                  return <PaperChit key={PLAYER_IDS[index]} chit={chit} index={index} isFaceUp={isFaceUp} canPress={table.phase !== 'done' && !isFaceUp} onPress={() => press(index)} />;
                })}
              </div>
              <div className="flex min-h-[52px] flex-wrap items-center justify-between gap-x-8 gap-y-4">
                <dl aria-label="Score" className="flex flex-wrap gap-x-6 gap-y-2">
                  {PLAYER_IDS.map((id) => (
                    <Score key={id} id={id} points={table.scores[id]} />
                  ))}
                </dl>
                <button type="button" disabled={table.phase !== 'done'} onClick={() => move({ type: 'deal', roles: shuffleRoles() })} className={nightButton('line')}>
                  Deal again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
