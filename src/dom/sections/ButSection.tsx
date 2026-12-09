import { useRef, type KeyboardEvent } from 'react';
import { butCompetences, type AcLevel, type AcSemester } from '../../content/but';
import { links } from '../../content/profile';
import { useReveal } from '../../hooks/useReveal';
import { useL, useT } from '../../i18n';
import { useApp } from '../../store/app';

const SEMESTERS = [
  ['s3', 3],
  ['s4', 4],
] as const;

/** Nombre d'AC acquis sur un semestre, toutes compétences confondues. */
function acquired(key: 's3' | 's4'): { done: number; total: number } {
  const all = butCompetences.flatMap((c) => c.acs);
  return { done: all.filter((ac) => ac[key].level === 'A').length, total: all.length };
}

/** Pastille de niveau (texte complet pour les lecteurs d'écran). */
function Level({ level, label }: { level: AcLevel; label: string }) {
  return (
    <span className="but-level" data-level={level} title={label}>
      <span aria-hidden="true">{level}</span>
      <span className="visually-hidden">{label}</span>
    </span>
  );
}

/**
 * Compétences du référentiel BUT et leurs AC (variante /veillard/ seulement).
 * Onglets accessibles ; la compétence active fait tourner le mortier posé sur le guéridon.
 */
export function ButSection() {
  const t = useT();
  const l = useL();
  const index = useApp((s) => s.butIndex);
  const setIndex = useApp((s) => s.setButIndex);
  const live = useApp((s) => s.scene === 'live');
  const title = useRef<HTMLHeadingElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useReveal(title);

  const current = butCompetences[index] ?? butCompetences[0];
  const n = butCompetences.length;

  const onKey = (e: KeyboardEvent<HTMLDivElement>): void => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: n - 1,
    };
    const next = moves[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + n) % n;
    setIndex(i);
    tabs.current[i]?.focus();
  };

  return (
    <section id="but" className="but" tabIndex={-1} aria-labelledby="but-title">
      <div className="but__inner" data-ui>
        <p className="label">{t.but.label}</p>
        <h2 className="sec-head__title" id="but-title" ref={title}>
          {t.but.title}
        </h2>
        <p className="but__lead">{t.but.lead}</p>
        <ul className="but__summary">
          {SEMESTERS.map(([key, num]) => {
            const { done, total } = acquired(key);
            return (
              <li key={key}>
                <span className="but__meter" style={{ ['--ratio' as string]: done / total }} />
                {t.but.summary(num, done, total)}
              </li>
            );
          })}
        </ul>

        <div className="but__tabs" role="tablist" aria-label={t.but.tabs} onKeyDown={onKey}>
          {butCompetences.map((c, i) => (
            <button
              key={c.name.fr}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`but-tab-${i}`}
              aria-controls="but-panel"
              aria-selected={i === index}
              tabIndex={i === index ? 0 : -1}
              className="but__tab"
              onClick={() => setIndex(i)}
            >
              <span className="but__tab-num">{String(i + 1).padStart(2, '0')}</span>
              {l(c.name)}
            </button>
          ))}
        </div>

        {current ? (
          <div
            className="but__panel"
            role="tabpanel"
            id="but-panel"
            aria-labelledby={`but-tab-${index}`}
            key={current.name.fr}
          >
            <h3 className="but__name">
              {l(current.name)} <span className="but__domain">{l(current.domain)}</span>
            </h3>
            <p className="but__intro">{l(current.intro)}</p>
            <ol className="but__acs">
              {current.acs.map((ac) => (
                <li className="but-ac" key={ac.code}>
                  <div className="but-ac__head">
                    <span className="but-ac__code label">{ac.code}</span>
                    <h4 className="but-ac__title">{l(ac.title)}</h4>
                    <p className="but-ac__detail">{l(ac.detail)}</p>
                  </div>
                  <dl className="but-ac__sems">
                    {SEMESTERS.map(([key, num]) => {
                      const sem: AcSemester = ac[key];
                      return (
                        <div className="but-ac__sem" key={key}>
                          <dt>
                            <span className="label">{t.but.semester(num)}</span>
                            <Level level={sem.level} label={t.but.levels[sem.level]} />
                          </dt>
                          <dd>{l(sem.proof)}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </li>
              ))}
            </ol>
          </div>
        ) : null}

        <p className="but__foot">
          {live ? <span className="but__hint label">{t.but.hint}</span> : null}
          <a className="pill" href={links.dossier}>
            {t.but.dossier}
          </a>
        </p>
      </div>
    </section>
  );
}
