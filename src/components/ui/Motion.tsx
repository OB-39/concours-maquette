import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Lightweight IntersectionObserver hook for dignified scroll reveals */
export function useInView<T extends HTMLElement>(threshold = 0.2) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, inView };
}

/** Smooth scroll-reveal wrapper (no gimmicky bounce, respects reduced motion) */
export function Reveal({
  children,
  delayMs = 0,
  className = '',
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>(0.12);
  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      } ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

/** Mechanical odometer / roulette digit wheel for KPI numbers */
function DigitWheel({
  digit,
  active,
  delayMs,
}: {
  digit: number;
  active: boolean;
  delayMs: number;
}) {
  // Spin through one extra full 0..9 cycle before landing on the target digit
  const digits = Array.from({ length: 20 }, (_, i) => i % 10);
  const targetIndex = 10 + digit;

  return (
    <span
      className="inline-block overflow-hidden align-top"
      style={{ height: '1.12em', lineHeight: '1.12em' }}
      aria-hidden="true"
    >
      <span
        className="flex flex-col transition-transform motion-reduce:transition-none"
        style={{
          transform: active ? `translateY(-${targetIndex * 1.12}em)` : 'translateY(0em)',
          transitionDuration: '1400ms',
          transitionDelay: `${delayMs}ms`,
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {digits.map((d, idx) => (
          <span
            key={idx}
            className="block text-center"
            style={{ height: '1.12em', lineHeight: '1.12em' }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export function OdometerNumber({
  value,
  className = '',
}: {
  value: string;
  className?: string;
}) {
  const { ref, inView } = useInView<HTMLSpanElement>(0.2);
  const [started, setStarted] = useState(false);

  // Trigger on the next paint frame so even above-the-fold KPIs visibly spin from 0
  useEffect(() => {
    if (!inView) return;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setStarted(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [inView]);

  const chars = value.split('');
  let digitIdx = 0;

  return (
    <span
      ref={ref}
      className={`inline-flex items-baseline tabular-nums ${className}`}
      aria-label={value}
    >
      {chars.map((ch, i) => {
        if (ch >= '0' && ch <= '9') {
          const d = parseInt(ch, 10);
          const delay = digitIdx * 95;
          digitIdx += 1;
          return <DigitWheel key={i} digit={d} active={started} delayMs={delay} />;
        }
        return (
          <span key={i} aria-hidden="true" className="inline-block whitespace-pre">
            {ch}
          </span>
        );
      })}
    </span>
  );
}

export interface CampusSlide {
  src: string;
  alt: string;
  caption: string;
  location: string;
}

/** Smooth continuous horizontal marquee + manual Prev/Next slider for campus photography */
export function CampusHorizontalSlider({ slides }: { slides: CampusSlide[] }) {
  const [paused, setPaused] = useState(false);
  const [manualOffset, setManualOffset] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(
    () => (typeof window !== 'undefined' ? window.matchMedia('(min-width: 640px)').matches : true),
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 640px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // When auto-scrolling, use CSS marquee; when user clicks Prev/Next, switch smoothly to controlled slide
  const step = (dir: 1 | -1) => {
    const next = (activeIndex + dir + slides.length) % slides.length;
    setActiveIndex(next);
    setManualOffset(next);
  };

  useEffect(() => {
    if (manualOffset === null) return;
    const t = setTimeout(() => setManualOffset(null), 6500);
    return () => clearTimeout(t);
  }, [manualOffset]);

  // Duplicate slides solely for seamless infinite horizontal loop
  const track = [...slides, ...slides];
  const stepPct = isDesktop ? 50 : 100;

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="overflow-hidden w-full">
        {manualOffset !== null ? (
          <div
            className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(-${manualOffset * stepPct}%)` }}
          >
            {track.map((slide, idx) => (
              <div key={`${slide.src}-m-${idx}`} className="w-full sm:w-1/2 shrink-0 sm:pr-4">
                <figure className="border border-[#DDE3EA] bg-white">
                  <div className="aspect-[16/10] overflow-hidden bg-[#E2E8F0]">
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="px-4 py-3.5 flex items-center justify-between gap-4 border-t border-[#DDE3EA]">
                    <span className="text-sm font-semibold text-[#0B2545]">{slide.caption}</span>
                    <span className="text-xs text-[#506176] shrink-0">{slide.location}</span>
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`enp-marquee-track flex ${paused ? 'enp-marquee-paused' : ''}`}
          >
            {track.map((slide, idx) => (
              <div key={`${slide.src}-${idx}`} className="enp-marquee-item shrink-0 pr-4">
                <figure className="border border-[#DDE3EA] bg-white">
                  <div className="aspect-[16/10] overflow-hidden bg-[#E2E8F0]">
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="px-4 py-3.5 flex items-center justify-between gap-4 border-t border-[#DDE3EA]">
                    <span className="text-sm font-semibold text-[#0B2545]">{slide.caption}</span>
                    <span className="text-xs text-[#506176] shrink-0">{slide.location}</span>
                  </figcaption>
                </figure>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Subtle controls below right */}
      <div className="flex items-center justify-between gap-4 mt-4">
        <div className="flex items-center gap-2">
          {slides.map((s, idx) => (
            <button
              key={s.src}
              onClick={() => {
                setActiveIndex(idx);
                setManualOffset(idx);
              }}
              aria-label={`Afficher ${s.caption}`}
              className={`h-[3px] transition-all cursor-pointer ${
                activeIndex === idx ? 'w-8 bg-[#008080]' : 'w-4 bg-[#C5D0DC] hover:bg-[#506176]'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => step(-1)}
            aria-label="Image précédente"
            className="w-9 h-9 border border-[#C5D0DC] bg-white text-[#0B2545] hover:border-[#0B2545] hover:bg-[#F5F7FA] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => step(1)}
            aria-label="Image suivante"
            className="w-9 h-9 border border-[#C5D0DC] bg-white text-[#0B2545] hover:border-[#0B2545] hover:bg-[#F5F7FA] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
