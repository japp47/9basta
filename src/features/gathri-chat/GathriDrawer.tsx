import { useEffect, useRef } from 'react';
import { Gathri } from '@/components/brand/Gathri';
import { Sheet, SheetClose } from '@/components/ui/Sheet';
import { BRAND } from '@/constants/colours';
import { ProductVisual } from '@/features/catalog/components/ProductVisual';
import { cn } from '@/lib/cn';
import { ANSWERS, PAGE_SCRIPTS, TOPICS } from './content';
import { useGathriChat } from './store';
import { useChatPage } from './useChatPage';

export function GathriDrawer() {
  const { isOpen, close, asked, ask } = useGathriChat();
  const page = useChatPage();
  const script = PAGE_SCRIPTS[page];
  const starters = script.starters.filter((id) => !asked.includes(id));
  const lastAsked = asked.at(-1);
  const mood = lastAsked ? ANSWERS[lastAsked].mood : 'calm';
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' });
  }, [asked.length]);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => (open ? undefined : close())} title="Ask Gathri" description="Scripted answers about bags, fit, repairs and the Klub.">
      <header data-ground="bright" className="flex items-center gap-3 border-b border-line bg-haldi px-5 py-4">
        <span className="flex size-12 items-center justify-center rounded-full bg-paper">
          <Gathri size={34} mood={mood} color={BRAND.INK} bg={BRAND.PAPER} />
        </span>
        <div className="flex flex-1 flex-col">
          <h2 className="font-display tracking-tight text-3xl leading-none font-semibold">Gathri</h2>
          <span className="text-xs">Knows every bag, size and drop</span>
        </div>
        <SheetClose className="flex size-11 items-center justify-center rounded-full hover:bg-paper/50" aria-label="Close chat">
          <span aria-hidden="true" className="text-2xl leading-none">×</span>
        </SheetClose>
      </header>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-chalk px-5 py-5" aria-live="polite">
        <p className="max-w-[85%] rounded-[4px_16px_16px_16px] bg-paper px-4 py-3 text-[15px] leading-relaxed">{script.greeting}</p>

        {asked.length === 0 && (
          <div className="grid grid-cols-2 gap-2.5">
            {TOPICS.map((topic) => (
              <button key={topic.id} data-ground="bright" type="button" onClick={() => ask(topic.id)} className={cn('flex flex-col items-start gap-0.5 rounded-md px-3.5 py-3 text-left transition-transform hover:-translate-y-0.5', topic.tone)}>
                <span className="text-sm font-semibold">{topic.title}</span>
                <span className="text-xs opacity-80">{topic.hint}</span>
              </button>
            ))}
          </div>
        )}

        {asked.map((id) => {
          const entry = ANSWERS[id];
          return (
            <div key={id} className="flex flex-col gap-3">
              <p className="max-w-[85%] self-end rounded-[16px_4px_16px_16px] bg-ink px-4 py-3 text-[15px] text-paper">{entry.question}</p>
              <div className="flex max-w-[90%] flex-col gap-3 rounded-[4px_16px_16px_16px] bg-paper px-4 py-3">
                <p className="text-[15px] leading-relaxed">{entry.answer}</p>
                {entry.card && (
                  <div className="flex items-center gap-3 rounded-md bg-chalk p-2.5">
                    <ProductVisual size={56} visual={entry.card.visual} />
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold">{entry.card.name}</span>
                      <span className="tabular-nums text-xs text-muted">{entry.card.meta}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>

      {starters.length > 0 && (
        <footer className="flex flex-col gap-2 border-t border-line px-5 py-4">
          <span className="text-xs font-semibold text-muted">People ask on this page</span>
          <div className="flex flex-col gap-2">
            {starters.map((id) => (
              <button key={id} type="button" onClick={() => ask(id)} className="rounded-full border-[1.5px] border-line-strong px-4 py-2.5 text-left text-sm transition-colors hover:border-ink">
                {ANSWERS[id].question}
              </button>
            ))}
          </div>
        </footer>
      )}
    </Sheet>
  );
}
