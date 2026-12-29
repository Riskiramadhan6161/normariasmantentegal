import { useEffect } from 'react';

// Animasi scroll reveal berbasis IntersectionObserver (ringan & mulus di HP, tanpa lag scroll)
export function useReveal(deps = []) {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll('.reveal:not(.visible)'));
    if (elements.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    // Pastikan elemen yang sudah terlihat di viewport langsung tampil
    const safetyTimer = setTimeout(() => {
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 60) {
          el.classList.add('visible');
          observer.unobserve(el);
        }
      });
    }, 150);

    return () => {
      clearTimeout(safetyTimer);
      observer.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export function useStaggerReveal(deps = []) {
  useReveal(deps);
}

export default useReveal;
