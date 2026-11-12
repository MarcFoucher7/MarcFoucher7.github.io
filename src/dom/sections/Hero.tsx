import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { prefersReducedMotion } from '../../animation/lenis';
import { links } from '../../content/profile';
import { useT } from '../../i18n';
import { useApp } from '../../store/app';
import { GrooveButton } from '../ui/GrooveButton';
import { KeyPad } from '../ui/KeyPad';

const NAME = ['Marc', 'Foucher'];

/** Hero : le studio, la batterie jouable, et le nom en affiche de concert. */
export function Hero() {
  const t = useT();
  const lang = useApp((s) => s.lang);
  const loaded = useApp((s) => s.loaded);
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (!loaded) {
        gsap.set('.hero__char', { yPercent: 115 });
        gsap.set('.hero__fade', { autoAlpha: 0, y: 14 });
        return;
      }
      gsap
        .timeline({ defaults: { ease: 'expo.out' } })
        .to('.hero__char', { yPercent: 0, duration: 1.3, stagger: 0.04 }, 0.15)
        .to('.hero__fade', { autoAlpha: 1, y: 0, duration: 1, stagger: 0.07 }, 0.45);
    },
    { scope: ref, dependencies: [loaded] },
  );

  return (
    <section id="hero" className="hero" ref={ref} tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero__top" data-ui>
        <h1 className="hero__name" id="hero-title" aria-label="Marc Foucher">
          {NAME.map((word) => (
            <span className="hero__word" key={word} aria-hidden="true">
              {[...word].map((char, i) => (
                <span className="hero__char-mask" key={i}>
                  <span className="hero__char">{char}</span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className="hero__kicker hero__fade">{t.hero.kicker}</p>
        <p className="hero__intro hero__fade">{t.hero.intro}</p>
        <div className="hero__cta hero__fade">
          <a
            className="pill pill--accent"
            href={lang === 'fr' ? links.cvFr : links.cvEn}
            target="_blank"
            rel="noopener"
            data-cursor="PDF"
          >
            {t.hero.cv}
          </a>
          <a className="pill" href="#contact">
            {t.hero.contact}
          </a>
        </div>
        <div className="hero__play hero__fade">
          <p className="label">{t.hero.play}</p>
          <KeyPad />
          <div className="hero__play-row">
            <GrooveButton className="groove--pill" compact />
            <span className="label">{t.hero.hint}</span>
          </div>
        </div>
      </div>
      <p className="hero__scroll hero__fade label">({t.hero.scroll})</p>
    </section>
  );
}
