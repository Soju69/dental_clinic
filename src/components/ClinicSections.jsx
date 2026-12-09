import { useRef, useState } from 'react';

const brands = [
  ['planmeca', 'Planmeca'], ['3shape', '3Shape'],
  ['euronda', 'Euronda'], ['itero', 'iTero'],
  ['wh', 'W&H'], ['cj-optik', 'CJ-Optik'],
  ['ems', 'EMS'], ['invisalign', 'Invisalign'],
  ['gc', 'GC'], ['straumann', 'Straumann'],
];

const specialties = [
  ['Стоматолог-терапевт', 'Лечение кариеса и восстановление зубов'],
  ['Стоматолог-гигиенист', 'Профессиональная чистка и профилактика'],
  ['Стоматолог-хирург', 'Хирургическое лечение и имплантация'],
  ['Стоматолог-ортодонт', 'Диагностика и коррекция прикуса'],
];

const base = import.meta.env.BASE_URL;

export function Equipment() {
  const [paused, setPaused] = useState(false);

  return (
    <section id="equipment" className="equipment" aria-labelledby="equipment-title">
      <div className="frame equipment-content">
        <h2 id="equipment-title">Новейшее оборудование</h2>
        <button type="button" className="marquee-toggle" onClick={() => setPaused(value => !value)}>
          {paused ? 'Запустить ленту' : 'Пауза'}
        </button>
      </div>
      <div className="brand-marquee">
        <div className={`brand-track ${paused ? 'is-paused' : ''}`}>
          {[false, true].map(duplicate => (
            <ul className="brand-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
              {brands.map(([file, label]) => (
                <li key={file}><img src={`${base}images/brands/${file}.webp`} alt={duplicate ? '' : label} width="220" height="82" /></li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Specialists() {
  const rail = useRef(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  function updateEdges() {
    const { scrollLeft, scrollWidth, clientWidth } = rail.current;
    setEdges({ start: scrollLeft < 2, end: scrollLeft + clientWidth >= scrollWidth - 2 });
  }

  function move(direction) {
    const first = rail.current.firstElementChild;
    const second = first.nextElementSibling;
    rail.current.scrollBy({ left: direction * (second.offsetLeft - first.offsetLeft) });
  }

  return (
    <section id="specialists" className="specialists frame" aria-labelledby="specialists-title">
      <div className="section-heading specialists-heading">
        <div>
          <h2 id="specialists-title">Специалисты</h2>
          <p>Профили врачей скоро появятся здесь.</p>
        </div>
        <div className="rail-controls">
          <button type="button" aria-label="Предыдущий специалист" aria-controls="specialist-list" disabled={edges.start} onClick={() => move(-1)}>
            <span className="arrow arrow-left" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Следующий специалист" aria-controls="specialist-list" disabled={edges.end} onClick={() => move(1)}>
            <span className="arrow" aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul id="specialist-list" className="specialist-rail" ref={rail} onScroll={updateEdges} tabIndex={0} aria-label="Направления работы специалистов">
        {specialties.map(([title, description]) => (
          <li className="specialist-card" key={title}>
            <div className="specialist-art" aria-hidden="true"><div className="specialist-avatar" /></div>
            <div className="specialist-copy">
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
