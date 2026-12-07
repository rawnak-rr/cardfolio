'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/app/components/card';
import { cardReturn } from '@/lib/card-return';
import { links } from '@/lib/data';

const TARGET_ENTER_PAD = 6;
const TARGET_EXIT_PAD = 14;

type Phase = 'away' | 'returning' | 'leaving';
type TiltMode = 'follow' | 'settle';

function transitionEnd(el: Element, property: string): Promise<boolean> {
  const transition = el
    .getAnimations()
    .find(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition && animation.transitionProperty === property,
    );
  return transition ? transition.finished.then(() => true, () => false) : Promise.resolve(true);
}

export function CardFolio() {
  const router = useRouter();
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardStable, setCardStable] = useState(true);
  const [showHint, setShowHint] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const cardContainerRef = useRef<HTMLDivElement>(null);
  const rotationState = useRef({ base: 0, tiltX: 0, tiltY: 0 });
  const levelTarget = useRef<Element | null>(null);
  const isRoutingClick = useRef(false);
  const isMousePointer = useRef(false);
  const isFlipping = useRef(false);
  const phaseRun = useRef(0);

  const setPhase = (phase: Phase | null) => {
    const container = cardContainerRef.current;
    if (!container) return;
    phaseRun.current += 1;
    if (phase) container.dataset.phase = phase;
    else delete container.dataset.phase;
  };

  const setTilt = (tiltX: number, tiltY: number, mode: TiltMode) => {
    const el = cardRef.current;
    if (!el) return;
    rotationState.current.tiltX = tiltX;
    rotationState.current.tiltY = tiltY;
    el.dataset.tilt = mode;
    el.style.transform = `rotateY(${tiltY}deg) rotateX(${tiltX}deg)`;
  };

  const setFlip = (base: number) => {
    rotationState.current.base = base;
    if (flipRef.current) flipRef.current.style.transform = `rotateY(${base}deg)`;
  };

  const jumpTo = (phase: Phase | null) => {
    const container = cardContainerRef.current;
    if (!container) return;
    container.dataset.instant = '';
    setPhase(phase);
    setTilt(0, 0, 'follow');
    void container.offsetHeight;
    delete container.dataset.instant;
  };

  useEffect(() => {
    if (!localStorage.getItem('hasFlipped')) {
      setShowHint(true);
    }
  }, []);

  useEffect(() => {
    router.prefetch(links.summary);
  }, [router]);

  useLayoutEffect(() => {
    const spin = spinRef.current;
    if (!spin || !cardReturn.pending) return;

    isFlipping.current = true;
    setCardStable(false);
    jumpTo('away');
    setPhase('returning');
    const run = phaseRun.current;
    transitionEnd(spin, 'transform').then((finished) => {
      if (!finished || run !== phaseRun.current) return;
      setPhase(null);
      cardReturn.pending = false;
      isFlipping.current = false;
      setCardStable(true);
    });

    return () => {
      jumpTo(null);
      isFlipping.current = false;
    };
  }, []);

  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      jumpTo(null);
      isFlipping.current = false;
      setCardStable(true);
    };

    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  const animateFlip = (base: number) => {
    const flip = flipRef.current;
    if (!flip) return;
    isFlipping.current = true;
    setCardStable(false);
    setFlip(base);
    const run = phaseRun.current;
    transitionEnd(flip, 'transform').then((finished) => {
      if (!finished || run !== phaseRun.current) return;
      isFlipping.current = false;
      setCardStable(true);
    });
  };

  const handlePointerEnter = (e: React.PointerEvent) => {
    isMousePointer.current = e.pointerType === 'mouse';
  };

  const visibleFaceTargets = () => {
    const face = cardRef.current?.querySelector(
      isFlipped ? '.card-back' : '.card-front',
    );
    return face ? Array.from(face.querySelectorAll('a, button')) : [];
  };

  const isWithin = (
    target: Element,
    clientX: number,
    clientY: number,
    pad: number,
  ) => {
    const r = target.getBoundingClientRect();
    return (
      clientX >= r.left - pad &&
      clientX <= r.right + pad &&
      clientY >= r.top - pad &&
      clientY <= r.bottom + pad
    );
  };

  const targetUnder = (clientX: number, clientY: number, pad = 0) =>
    visibleFaceTargets().find((target) => isWithin(target, clientX, clientY, pad)) ??
    null;

  const levelTargetAt = (clientX: number, clientY: number) => {
    const held = levelTarget.current;
    if (held && isWithin(held, clientX, clientY, TARGET_EXIT_PAD)) return held;
    return targetUnder(clientX, clientY, TARGET_ENTER_PAD);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isMousePointer.current || !cardRef.current || isFlipping.current) return;

    levelTarget.current = levelTargetAt(e.clientX, e.clientY);

    if (levelTarget.current) {
      if (rotationState.current.tiltX || rotationState.current.tiltY) setTilt(0, 0, 'follow');
      return;
    }

    const bounds = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - bounds.left) / bounds.width;
    const y = (e.clientY - bounds.top) / bounds.height;
    setTilt((0.5 - y) * 6, (x - 0.5) * 10, 'follow');
  };

  const handlePointerLeave = () => {
    const wasMouse = isMousePointer.current;
    isMousePointer.current = false;
    levelTarget.current = null;
    if (!wasMouse || !cardRef.current || isFlipping.current) return;
    setTilt(0, 0, 'settle');
  };

  const animateCardExit = (onComplete: () => void) => {
    const container = cardContainerRef.current;
    if (!container) return;
    isFlipping.current = true;
    levelTarget.current = null;
    setCardStable(false);
    setTilt(0, 0, 'follow');
    setPhase('leaving');
    const run = phaseRun.current;
    transitionEnd(container, 'transform').then((finished) => {
      if (finished && run === phaseRun.current) onComplete();
    });
  };

  const handleLeaveClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();

    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();

    const destination = e.currentTarget.getAttribute('href') ?? '/';
    animateCardExit(() => router.push(destination));
  };

  const flipCard = (direction: 1 | -1) => {
    if (isFlipping.current) return;
    levelTarget.current = null;
    setIsFlipped((f) => !f);
    if (showHint) {
      setShowHint(false);
      localStorage.setItem('hasFlipped', '1');
    }
    animateFlip(rotationState.current.base + 180 * direction);
  };

  const handleCardToggle = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = targetUnder(e.clientX, e.clientY);
    if (target && !isRoutingClick.current) {
      isRoutingClick.current = true;
      target.dispatchEvent(
        new MouseEvent('click', {
          bubbles: true,
          cancelable: true,
          view: window,
          clientX: e.clientX,
          clientY: e.clientY,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          shiftKey: e.shiftKey,
          altKey: e.altKey,
        }),
      );
      isRoutingClick.current = false;
      return;
    }
    if (target) return;

    const bounds = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - bounds.left) / bounds.width;
    flipCard(x < 0.5 ? -1 : 1);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-6 px-6 py-12 overflow-hidden">
      <Card
        cardRef={cardRef}
        flipRef={flipRef}
        spinRef={spinRef}
        cardContainerRef={cardContainerRef}
        isFlipped={isFlipped}
        onCardToggle={handleCardToggle}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onLeaveClick={handleLeaveClick}
      />
      <p className={`text-xs uppercase text-neutral-100 transition-opacity duration-300 ${
        showHint && cardStable ? 'opacity-100' : 'opacity-0'
      }`}>
        tap to flip
      </p>
    </main>
  );
}
