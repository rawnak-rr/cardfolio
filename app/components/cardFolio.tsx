'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCopyEmail } from '@/app/components/use-copy-email';
import { cardReturn } from '@/lib/card-return';
import { links, profile } from '@/lib/data';

const TILT_RANGE_DEG = { x: 6, y: 10 };
const LEVEL_ENTER_MARGIN = 6;
const LEVEL_EXIT_MARGIN = 14;
const HINT_DISMISSED_KEY = 'hasFlipped';

const textClass = 'text-base text-black';
const linkClass = 'border-b-2 border-dotted border-black/50 px-1 py-0.5 text-base text-black';

type Phase = 'away' | 'returning' | 'leaving';

function forceStyleFlush(el: HTMLElement) {
  void el.offsetHeight;
}

function ignoreCancelledTransition() {}

function afterTransformTransition(el: Element, onFinish: () => void) {
  const transition = el
    .getAnimations()
    .find(
      (animation) =>
        animation instanceof CSSTransition && animation.transitionProperty === 'transform',
    );
  Promise.resolve(transition?.finished).then(onFinish, ignoreCancelledTransition);
}

function isNear(el: Element, clientX: number, clientY: number, margin: number) {
  const { left, right, top, bottom } = el.getBoundingClientRect();
  return (
    clientX >= left - margin &&
    clientX <= right + margin &&
    clientY >= top - margin &&
    clientY <= bottom + margin
  );
}

export function CardFolio() {
  const router = useRouter();
  const email = useCopyEmail();
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const flipDegrees = useRef(0);
  const leveledFor = useRef<Element | null>(null);
  const isLocked = useRef(false);

  const setPhase = (phase: Phase | null) => {
    const stage = stageRef.current;
    if (!stage) return;
    if (phase) stage.dataset.phase = phase;
    else delete stage.dataset.phase;
  };

  const setTilt = (tiltX: number, tiltY: number, mode: 'follow' | 'settle') => {
    const tilt = tiltRef.current;
    if (!tilt) return;
    tilt.dataset.tilt = mode;
    tilt.style.transform = `rotateY(${tiltY}deg) rotateX(${tiltX}deg)`;
  };

  const snapTo = (phase: Phase | null) => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.dataset.instant = '';
    setPhase(phase);
    setTilt(0, 0, 'follow');
    forceStyleFlush(stage);
    delete stage.dataset.instant;
  };

  useEffect(() => {
    setShowHint(!localStorage.getItem(HINT_DISMISSED_KEY));
  }, []);

  useEffect(() => {
    router.prefetch(links.summary);
  }, [router]);

  useLayoutEffect(() => {
    const spin = spinRef.current;
    if (!spin || !cardReturn.pending) return;

    isLocked.current = true;
    snapTo('away');
    setPhase('returning');
    afterTransformTransition(spin, () => {
      setPhase(null);
      cardReturn.pending = false;
      isLocked.current = false;
    });

    return () => {
      snapTo(null);
      isLocked.current = false;
    };
  }, []);

  useEffect(() => {
    const resetAfterBackForwardCache = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      snapTo(null);
      isLocked.current = false;
    };

    window.addEventListener('pageshow', resetAfterBackForwardCache);
    return () => window.removeEventListener('pageshow', resetAfterBackForwardCache);
  }, []);

  const visibleFaceTargets = () => {
    const face = isFlipped ? '.card-back' : '.card-front';
    return Array.from(tiltRef.current?.querySelectorAll(`${face} a, ${face} button`) ?? []);
  };

  const targetAt = (clientX: number, clientY: number, margin = 0) =>
    visibleFaceTargets().find((target) => isNear(target, clientX, clientY, margin)) ?? null;

  const targetToLevelFor = (clientX: number, clientY: number) => {
    const held = leveledFor.current;
    if (held && isNear(held, clientX, clientY, LEVEL_EXIT_MARGIN)) return held;
    return targetAt(clientX, clientY, LEVEL_ENTER_MARGIN);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || isLocked.current) return;

    leveledFor.current = targetToLevelFor(e.clientX, e.clientY);
    if (leveledFor.current) {
      setTilt(0, 0, 'follow');
      return;
    }

    const bounds = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - bounds.left) / bounds.width;
    const y = (e.clientY - bounds.top) / bounds.height;
    setTilt((0.5 - y) * TILT_RANGE_DEG.x, (x - 0.5) * TILT_RANGE_DEG.y, 'follow');
  };

  const handlePointerLeave = (e: React.PointerEvent) => {
    leveledFor.current = null;
    if (e.pointerType === 'mouse' && !isLocked.current) setTilt(0, 0, 'settle');
  };

  const flipCard = (direction: 1 | -1) => {
    const stage = stageRef.current;
    const flip = flipRef.current;
    if (!stage || !flip || isLocked.current) return;

    isLocked.current = true;
    leveledFor.current = null;
    setIsFlipped((flipped) => !flipped);
    if (showHint) {
      setShowHint(false);
      localStorage.setItem(HINT_DISMISSED_KEY, '1');
    }

    flipDegrees.current += 180 * direction;
    flip.style.transform = `rotateY(${flipDegrees.current}deg)`;
    afterTransformTransition(flip, () => {
      if (!stage.dataset.phase) isLocked.current = false;
    });
  };

  const leaveToSummary = () => {
    const stage = stageRef.current;
    if (!stage || stage.dataset.phase === 'leaving') return;

    isLocked.current = true;
    leveledFor.current = null;
    setTilt(0, 0, 'follow');
    setPhase('leaving');
    afterTransformTransition(stage, () => router.push(links.summary));
  };

  const handleOpenClick = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    leaveToSummary();
  };

  const handleCardClick = (e: React.MouseEvent) => {
    const target = targetAt(e.clientX, e.clientY);
    if (target) {
      if (!target.contains(e.target as Node)) {
        target.dispatchEvent(new MouseEvent('click', e.nativeEvent));
      }
      return;
    }

    const bounds = e.currentTarget.getBoundingClientRect();
    flipCard(e.clientX < bounds.left + bounds.width / 2 ? -1 : 1);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 py-12 overflow-hidden">
      <div ref={stageRef} className="card-stage peer relative z-10 w-[min(90vw,420px)]">
        <div
          role="button"
          className="aspect-3/2 cursor-pointer rounded-[1.75rem]"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleCardClick}
          aria-label={isFlipped ? 'Show front of card' : 'Show back of card'}
        >
          <div ref={spinRef} className="card-spin">
            <div ref={flipRef} className="card-flip">
              <div ref={tiltRef} className="card-tilt">
                <div className="card-face card-front">
                  <div className="grid h-full grid-cols-[1fr_auto] items-end gap-2">
                    <div className="space-y-0.5 text-left">
                      <h1 className={textClass}>{profile.name}</h1>
                      <p className={textClass}>{profile.role}</p>
                    </div>
                    <p className={`${textClass} max-w-36 text-right`}>
                      compsci <span className="font-sans">@</span>
                      {profile.study}
                    </p>
                  </div>
                </div>

                <div className="card-face card-back">
                  <div className="relative z-10 flex h-full items-end justify-between">
                    <div className="flex flex-col items-start gap-2">
                      <button
                        type="button"
                        tabIndex={-1}
                        className={`${linkClass} cursor-pointer`}
                        onClick={email.copy}
                      >
                        {email.copied ? 'copied!' : profile.email}
                      </button>
                      <a
                        href={links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={-1}
                        className={linkClass}
                      >
                        github.com/rawnak-rr
                      </a>
                    </div>
                    <a
                      href={links.summary}
                      tabIndex={-1}
                      className={linkClass}
                      onClick={handleOpenClick}
                    >
                      open →
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p
        className={`text-xs uppercase text-neutral-100 transition-opacity duration-300 peer-data-phase:opacity-0 ${
          showHint ? '' : 'opacity-0'
        }`}
      >
        tap to flip
      </p>
    </main>
  );
}
