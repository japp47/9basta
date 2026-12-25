import { PERIODS } from '../constants';

/** Every format on one timetable. Pointing at a row fills it with light. */
export function Timetable() {
  return (
    <section aria-labelledby="timetable-title" className="relative z-1 pb-28 lg:pb-40">
      <div className="wrap">
        <div className="mb-10 flex flex-col gap-4 lg:mb-16 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2 id="timetable-title" className="headline text-[clamp(2.25rem,1rem+5vw,5.5rem)]">
            The timetable
          </h2>
          <p className="max-w-[40ch] text-lg leading-normal text-dust lg:pb-2">PT Period is the weekly habit. The rest turn up in between, so no two weeks look the same.</p>
        </div>
        <ul>
          {PERIODS.map((period) => (
            <li
              key={period.id}
              className="group relative isolate grid gap-x-8 gap-y-2 border-t border-night-line py-7 transition-[color,padding] duration-300 ease-(--ease-soft) last:border-b lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.7fr)_minmax(0,1.25fr)] lg:items-center lg:py-8 lg:hover:px-7 lg:hover:text-night-deep"
            >
              <span aria-hidden="true" className="absolute inset-0 -z-1 origin-bottom scale-y-0 bg-lamp transition-transform duration-300 ease-(--ease-soft) max-lg:hidden lg:group-hover:scale-y-100 motion-reduce:transition-none" />
              <h3 className="headline text-[clamp(1.75rem,1.1rem+2.2vw,3rem)] tracking-[-0.03em]">{period.name}</h3>
              <p className="text-lg font-semibold">{period.when}</p>
              <div className="flex flex-col gap-1">
                <p className="max-w-[52ch] leading-normal">{period.body}</p>
                <p className="max-w-[52ch] text-dust transition-colors duration-300 lg:group-hover:text-night-deep">{period.crowd}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
