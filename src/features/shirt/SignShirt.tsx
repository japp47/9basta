import { useCallback, useId, useRef, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { CreditList } from '@/features/belongings/CreditList';
import { PROPS } from '@/features/belongings/props';
import { SchoolWall } from '@/features/belongings/SchoolWall';
import { cn } from '@/lib/cn';
import { logger } from '@/lib/logger';
import { moveRadio } from '@/lib/moveRadio';
import { NOTE_MAX, PEN_IDS, PENS, writeNote, type Line, type Mark, type PenId } from './ink';
import { savePicture } from './savePicture';
import { useInk } from './useInk';

const PHOTOS = ['wall', 'shirt'] as const;
const CLOTH = { maskImage: `url("${PROPS.shirt.src}")`, maskSize: '100% 100%' } as const;

/** The last day of school: one white shirt, everyone's pens. Write on it by hand, or type and it is written for you. */
export function SignShirt() {
  const titleId = useId();
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<readonly Mark[]>([]);
  const [pen, setPen] = useState<PenId>('blue');
  const [text, setText] = useState('');
  const [news, setNews] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isSigning, setIsSigning] = useState(false);

  const addLine = useCallback((line: Line) => setMarks((now) => [...now, line]), []);
  const ink = useInk(canvas, marks, pen, isSigning, addLine);

  function handleWrite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const words = text.trim();
    if (!words) return;
    setMarks([...marks, writeNote(words, pen, marks.filter((mark) => mark.kind === 'note').length)]);
    setText('');
    setNews(`“${words}” is on the shirt.`);
  }

  function handleUndo() {
    setMarks(marks.slice(0, -1));
    setNews('The last one is gone.');
  }

  async function handleSave() {
    setIsSaving(true);
    try {
      const isCropped = canvas.current !== null && stage.current !== null && canvas.current.clientWidth > stage.current.clientWidth;
      await savePicture(marks, isCropped ? 'tall' : 'wide');
    } catch (error) {
      logger.error('Saving the shirt picture failed', error);
      toast.error('The picture could not be saved. Try again, or take a screenshot.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section data-ground="night" aria-labelledby={titleId} className="relative isolate overflow-hidden bg-night pt-14 pb-10 lg:pt-16">
      <SchoolWall />
      <div className="wrap relative flex flex-col gap-4">
        <h2 id={titleId} className="headline text-[clamp(2.375rem,0.6rem+5.2vw,5.5rem)] leading-[.9]">
          Last day of school. <br />
          Sign the shirt.
        </h2>
        <p className="max-w-[34ch] text-base leading-snug font-semibold lg:absolute lg:right-12 lg:bottom-1 lg:max-w-[30ch] lg:text-right">Blue pens, everybody&apos;s back, and one white shirt nobody ever washed again. This one still has room.</p>
      </div>

      <div ref={stage} className="relative mt-1 flex justify-center">
        <div className="relative aspect-[1842/1083] w-[186vw] max-w-none shrink-0 sm:w-[min(94vw,1180px,112svh)]">
          <img src={PROPS.shirt.src} width={PROPS.shirt.width} height={PROPS.shirt.height} alt="" loading="lazy" decoding="async" draggable={false} className="size-full max-w-none drop-shadow-[0_26px_26px_rgb(0_0_0/.6)]" />
          <canvas
            ref={canvas}
            role="img"
            aria-label="A white school shirt on a hanger, already signed by a few friends. Write on it with your finger or mouse, or type below."
            className={cn('absolute inset-0 size-full cursor-crosshair mix-blend-multiply select-none', isSigning && 'touch-none')}
            style={CLOTH}
            {...ink}
            onPointerCancel={ink.onPointerUp}
          />
        </div>
      </div>

      <div className="wrap mt-6 flex flex-col gap-5">
        {/* The shirt fills half a phone. Until this is pressed a finger on it scrolls the page, like everywhere else. */}
        <Button variant={isSigning ? 'ink' : 'outline'} onClick={() => setIsSigning(!isSigning)} className="hidden self-start any-pointer-coarse:inline-flex max-sm:self-stretch">
          {isSigning ? 'Done signing' : 'Sign with your finger'}
        </Button>
        <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
          <div role="radiogroup" aria-label="Pen" className="flex h-[52px] items-center gap-3">
            {PEN_IDS.map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={pen === id}
                aria-label={PENS[id].label}
                tabIndex={pen === id ? 0 : -1}
                onClick={() => setPen(id)}
                onKeyDown={moveRadio}
                className={cn('size-11 rounded-full border-[3px] border-chalk-fixed transition-shadow', pen === id && 'shadow-[0_0_0_3px_var(--color-night),0_0_0_6px_var(--color-lamp)]')}
                style={{ background: PENS[id].ink }}
              />
            ))}
          </div>
          <form onSubmit={handleWrite} className="flex min-w-0 flex-1 basis-[320px] items-end gap-3 lg:max-w-[520px]">
            <Field label="Or type it" value={text} maxLength={NOTE_MAX} placeholder="Still your bench partner" autoComplete="off" onChange={(event) => setText(event.target.value)} className="min-w-0 flex-1" inputClassName="w-full" />
            <Button type="submit" variant="outline">
              Write it
            </Button>
          </form>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="ink" isLoading={isSaving} onClick={() => void handleSave()}>
              Save the picture
            </Button>
            <button type="button" onClick={handleUndo} disabled={marks.length === 0} className="min-h-11 px-2 font-semibold underline underline-offset-4 disabled:opacity-45">
              Undo
            </button>
          </div>
        </div>
        <p className="max-w-[60ch] text-sm">It stays on your screen. Nobody else sees it unless you save the picture and send it yourself.</p>
        <p className="sr-only" role="status">
          {news}
        </p>
        <CreditList photos={PHOTOS} className="text-muted" />
      </div>
    </section>
  );
}
