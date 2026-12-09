import { useRef, useState } from 'react';

const brands = [
  ['planmeca', 'Planmeca'], ['3shape', '3Shape'],
  ['euronda', 'Euronda'], ['itero', 'iTero'],
  ['wh', 'W&H'], ['cj-optik', 'CJ-Optik'],
  ['ems', 'EMS'], ['invisalign', 'Invisalign'],
  ['gc', 'GC'], ['straumann', 'Straumann'],
];

export const doctors = [
  { name: 'Анна Волкова', specialty: 'Стоматолог-терапевт', description: 'Лечение кариеса и восстановление зубов', photo: 'anna', service: 'Лечение зубов' },
  { name: 'Дмитрий Орлов', specialty: 'Стоматолог-хирург', description: 'Хирургическое лечение и имплантация', photo: 'dmitry', service: 'Установка импланта' },
  { name: 'Мария Белова', specialty: 'Стоматолог-гигиенист', description: 'Профессиональная чистка и профилактика', photo: 'maria', service: 'Удаление зубных отложений' },
  { name: 'Алексей Соколов', specialty: 'Стоматолог-ортодонт', description: 'Диагностика и коррекция прикуса', photo: 'alexey', service: 'Керамические брекеты' },
  { name: 'Елена Миронова', specialty: 'Стоматолог-терапевт', description: 'Первичный осмотр и планирование лечения', photo: 'elena', service: 'Консультация' },
];

const base = import.meta.env.BASE_URL;

export function About() {
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <div className="frame about-intro">
        <h2 id="about-title">О клинике</h2>
        <p>В «А пломб» первый приём начинается с бесплатной консультации. Врач осмотрит зубы и дёсны, ответит на ваши вопросы и обсудит возможные варианты лечения.</p>
      </div>
      <div id="equipment" className="equipment" aria-labelledby="equipment-title">
        <div className="frame equipment-content"><h3 id="equipment-title">Новейшее оборудование</h3></div>
        <div className="brand-marquee" tabIndex={0} role="region" aria-label="Бренды стоматологического оборудования">
          <div className="brand-track">
            {[false, true].map(duplicate => (
              <ul className="brand-group" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                {brands.map(([file, label]) => (
                  <li key={file}><img src={`${base}images/brands/${file}.webp`} alt={duplicate ? '' : label} width="220" height="82" /></li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Specialists({ onBooking }) {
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
          <p>Демонстрационные профили врачей.</p>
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
      <ul id="specialist-list" className="specialist-rail" ref={rail} onScroll={updateEdges} tabIndex={0} aria-label="Профили специалистов">
        {doctors.map(doctor => (
          <li className="specialist-card" key={doctor.name}>
            <img className="specialist-art" src={`${base}images/doctors/${doctor.photo}.webp`} alt="" loading="lazy" width="300" height="480" />
            <div className="specialist-copy">
              <h3>{doctor.name}</h3>
              <p className="doctor-specialty">{doctor.specialty}</p>
              <p>{doctor.description}</p>
              <button type="button" className="secondary" onClick={event => onBooking(event, { service: doctor.service, doctor: doctor.name })}>Записаться <span className="arrow" aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
