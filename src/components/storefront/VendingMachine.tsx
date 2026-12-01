'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

const clip = '/hero/fhd-cooler-v3.mp4';
const smallScreen = '(max-width: 760px)';

/** The responsive poster is requested with the HTML. The film loads when it can play. */
export function VendingMachine() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const toggleRef = useRef<() => void>(() => {});
  const [playing, setPlaying] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const small = window.matchMedia(smallScreen);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedData = window.matchMedia('(prefers-reduced-data: reduce)');
    const { connection } = navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } };
    let choice: 'auto' | 'play' | 'pause' = 'auto';
    let inView = !('IntersectionObserver' in window);

    function update() {
      if (!video) return;
      const posterOnly = choice === 'auto' && (small.matches || motion.matches || reducedData.matches || connection?.saveData);
      if (posterOnly && video.hasAttribute('src')) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      if (posterOnly || choice === 'pause' || !inView || document.hidden) {
        video.pause();
        return;
      }
      if (!video.hasAttribute('src')) video.src = clip;
      if (video.paused) void video.play().catch(() => { /* The play button remains available. */ });
    }

    function resetPreference() {
      if (choice !== 'pause') choice = 'auto';
      update();
    }

    toggleRef.current = () => {
      choice = video.paused ? 'play' : 'pause';
      update();
    };
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }) : null;
    observer?.observe(video);
    [small, motion, reducedData].forEach(query => query.addEventListener('change', resetPreference));
    connection?.addEventListener('change', resetPreference);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      observer?.disconnect();
      [small, motion, reducedData].forEach(query => query.removeEventListener('change', resetPreference));
      connection?.removeEventListener('change', resetPreference);
      document.removeEventListener('visibilitychange', update);
      video.pause();
      toggleRef.current = () => {};
    };
  }, []);

  return (
    <div className="hero__machine" data-playing={playing} data-has-frame={hasFrame}>
      <picture>
        <source media={smallScreen} srcSet="/hero/fhd-cooler-phone-v3.webp" />
        <Image src="/hero/fhd-cooler-desktop-v3.webp" alt="Fit Health Distributing refrigerated vending machine stocked with protein shakes and electrolyte drinks" width={1920} height={1080} unoptimized loading="eager" fetchPriority="high" />
      </picture>
      <video id="vending-film" ref={videoRef} width={1920} height={1080}
        muted playsInline loop preload="none" disablePictureInPicture aria-hidden="true"
        onPlaying={() => { setHasFrame(true); setPlaying(true); }}
        onPause={() => setPlaying(false)}
        onEmptied={() => { setHasFrame(false); setPlaying(false); }}
        onError={() => { setHasFrame(false); setPlaying(false); }}
      />
      <button className="hero__playback" type="button" aria-controls="vending-film"
        aria-label={playing ? 'Pause vending machine animation' : 'Play vending machine animation'}
        title={playing ? 'Pause animation' : 'Play animation'}
        onClick={() => toggleRef.current()}>
        <span aria-hidden="true" className="hero__playback-symbol" />
      </button>
    </div>
  );
}
