import { useEffect, useRef } from 'react';
import { scrollToTarget } from '../../animation/lenis';
import {
  butCompetences,
  butYear,
  type AcLevel,
  type ButCompetence,
  type CriticalLearning,
} from '../../content/but';
import { links } from '../../content/profile';
import { useReveal } from '../../hooks/useReveal';
import { useL, useT } from '../../i18n';
import { useApp } from '../../store/app';

const LEVELS: readonly AcLevel[] = ['NA', 'EC', 'A'];

/** Nombre d'AC acquis à la fin de l'année (niveau S4). */
function acquired(acs: readonly CriticalLearning[]): number {
  return acs.filter((ac) => ac.s4.level === 'A').length;
}

/** Une compétence : en-tête, tableau d'auto-évaluation, justification, traces. */
function Competence({ comp, n }: { comp: ButCompetence; n: number }) {
  const t = useT();
  const l = useL();
  const done = acquired(comp.acs);
  return (
    <article
      className="but-comp"
      id={`but-c${n}`}
      data-index={n - 1}
      aria-labelledby={`but-c${n}-t`}
    >
      <header className="but-comp__head">
        <p className="label but-comp__num">{t.but.competence(n)}</p>
        <h3 className="but-comp__name" id={`but-c${n}-t`}>
          {l(comp.name)}
        </h3>
        <p className="but-comp__domain">{l(comp.domain)}</p>
        <p className="but-comp__meta">
          <span className="but-count" data-full={done === comp.acs.length}>
            {t.but.count(done, comp.acs.length)}
          </span>
          {comp.mainTrace ? (
            <span>
              <span className="label">{t.but.mainTrace}</span> {l(comp.mainTrace)}
            </span>
          ) : null}
        </p>
        <p className="but-comp__intro">{l(comp.intro)}</p>
      </header>

      <h4 className="but-comp__sub label">{t.but.selfEval}</h4>
      <div className="but-table" role="table" aria-label={`${t.but.selfEval}, ${l(comp.name)}`}>
        <div className="but-table__row but-table__row--head" role="row">
          <span role="columnheader">{t.but.ac}</span>
          {LEVELS.map((lv) => (
            <span role="columnheader" key={lv} data-level={lv}>
              {t.but.levels[lv]}
            </span>
          ))}
        </div>
        {comp.acs.map((ac) => (
          <div className="but-table__row" role="row" key={ac.code}>
            <span role="rowheader" className="but-table__ac">
              <span className="label">{ac.code}</span>
              <strong>{l(ac.title)}</strong>
              <span className="but-table__detail">{l(ac.detail)}</span>
            </span>
            {LEVELS.map((lv) => {
              const mine = ac.s4.level === lv;
              const before = ac.s3.level === lv && !mine;
              return (
                <span
                  role="cell"
                  key={lv}
                  className="but-table__cell"
                  data-level={lv}
                  data-mine={mine}
                  data-label={t.but.levels[lv]}
                >
                  {mine ? <span className="but-mark">{t.but.myLevel}</span> : null}
                  {before ? (
                    <span className="but-mark but-mark--before">{t.but.before}</span>
                  ) : null}
                </span>
              );
            })}
          </div>
        ))}
      </div>

      <h4 className="but-comp__sub label">
        {comp.justification ? t.but.justification : t.but.proofs}
      </h4>
      {comp.justification ? (
        <div className="but-comp__text">
          {comp.justification.map((p) => (
            <p key={p.fr}>{l(p)}</p>
          ))}
        </div>
      ) : (
        <dl className="but-proofs">
          {comp.acs.map((ac) => (
            <div key={ac.code}>
              <dt>
                <span className="label">{ac.code}</span> {l(ac.title)}
              </dt>
              <dd>
                <span className="label">{butYear.semesters[0]}</span> {l(ac.s3.proof)}
              </dd>
              <dd>
                <span className="label">{butYear.semesters[1]}</span> {l(ac.s4.proof)}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {comp.traces?.length ? (
        <>
          <h4 className="but-comp__sub label">{t.but.traces}</h4>
          <ul className="but-traces">
            {comp.traces.map((tr) => (
              <li key={tr.href}>
                <a href={tr.href} target="_blank" rel="noreferrer">
                  <strong>{l(tr.title)}</strong>
                  <span>{l(tr.kind)}</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </article>
  );
}

/**
 * Compétences du référentiel BUT (variante /veillard/ seulement), au format « dossier de
 * compétences » : pour chaque compétence, auto-évaluation des AC sur trois niveaux, puis
 * justification et traces. La compétence au centre de l'écran oriente le mortier 3D.
 */
export function ButSection() {
  const t = useT();
  const l = useL();
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const live = useApp((s) => s.scene === 'live');
  useReveal(title);

  const all = butCompetences.flatMap((c) => c.acs);
  const done = acquired(all);

  // La compétence qui traverse le milieu de l'écran pilote le mortier.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.index);
          if (Number.isFinite(i)) useApp.getState().setButIndex(i);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    el.querySelectorAll('.but-comp').forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  // Un clic sur le mortier demande la compétence suivante : on y fait défiler la page.
  useEffect(
    () =>
      useApp.subscribe((s, prev) => {
        if (s.butRequest === prev.butRequest) return;
        const target = document.getElementById(`but-c${s.butIndex + 1}`);
        if (target) scrollToTarget(target);
      }),
    [],
  );

  return (
    <section id="but" className="but" ref={root} tabIndex={-1} aria-labelledby="but-title">
      <div className="but__inner" data-ui>
        <p className="label">{t.but.label}</p>
        <h2 className="sec-head__title" id="but-title" ref={title}>
          {t.but.title}
        </h2>
        <p className="but__lead">{t.but.lead}</p>

        <div className="but__years" role="group" aria-label={t.but.years}>
          <span className="but__year" aria-current="true">
            {l(butYear.label)} <span className="label">{butYear.period}</span>
          </span>
          <span className="but__total">{t.but.total(done, all.length)}</span>
        </div>

        <ul className="but__legend" aria-label={t.but.legend}>
          {LEVELS.map((lv) => (
            <li key={lv} data-level={lv}>
              {t.but.levels[lv]}
            </li>
          ))}
        </ul>

        <nav className="but__index" aria-label={t.but.index}>
          {butCompetences.map((c, i) => (
            <a key={c.name.fr} href={`#but-c${i + 1}`}>
              <span className="label">{String(i + 1).padStart(2, '0')}</span> {l(c.name)}
            </a>
          ))}
        </nav>

        {butCompetences.map((c, i) => (
          <Competence comp={c} n={i + 1} key={c.name.fr} />
        ))}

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
