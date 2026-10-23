import { useEffect } from 'react';

// Hook bawaan untuk animasi scroll reveal
export function useReveal() {
  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal');

    const revealOnScroll = () => {
      const windowHeight = window.innerHeight;
      reveals.forEach((element) => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < windowHeight - elementVisible) {
          element.classList.add('visible');
        }
      });
    };

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll();

    return () => window.removeEventListener('scroll', revealOnScroll);
  }, []);
}

// Stagger Reveal (digunakan di ReviewsSection)
export function useStaggerReveal() {
  useReveal();
}

export default useReveal;