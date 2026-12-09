import { useRef, useState } from 'react';
import annaPortrait from '../assets/doctors/anna.webp';
import dmitryPortrait from '../assets/doctors/dmitry.webp';
import mariaPortrait from '../assets/doctors/maria.webp';
import alexeyPortrait from '../assets/doctors/alexey.webp';
import elenaPortrait from '../assets/doctors/elena.webp';

const brands = [
  ['planmeca', 'Planmeca'], ['3shape', '3Shape'],
  ['euronda', 'Euronda'], ['itero', 'iTero'],
  ['wh', 'W&H'], ['cj-optik', 'CJ-Optik'],
  ['ems', 'EMS'], ['invisalign', 'Invisalign'],
  ['gc', 'GC'], ['straumann', 'Straumann'],
];

export const doctors = [
  { name: 'Анна Волкова', specialty: 'Стоматолог-терапевт', experience: '12 лет', description: 'Лечит кариес и восстанавливает форму зубов с помощью эстетических реставраций.', photo: annaPortrait, service: 'Лечение зубов' },
  { name: 'Дмитрий Орлов', specialty: 'Стоматолог-хирург', experience: '16 лет', description: 'Специализируется на имплантации и подготовке костной ткани к установке имплантов.', photo: dmitryPortrait, service: 'Установка импланта' },
  { name: 'Мария Белова', specialty: 'Стоматолог-гигиенист', experience: '7 лет', description: 'Проводит профессиональную гигиену, удаляет налёт и помогает подобрать домашний уход.', photo: mariaPortrait, service: 'Удаление зубных отложений' },
  { name: 'Алексей Соколов', specialty: 'Стоматолог-ортодонт', experience: '11 лет', description: 'Исправляет прикус с помощью брекетов и элайнеров и сопровождает пациентов в ходе лечения.', photo: alexeyPortrait, service: 'Керамические брекеты' },
  { name: 'Елена Миронова', specialty: 'Стоматолог-терапевт', experience: '9 лет', description: 'Лечит корневые каналы, проводит первичную диагностику и составляет план лечения.', photo: elenaPortrait, service: 'Консультация' },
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
            <img className="specialist-art" src={doctor.photo} alt="" loading="lazy" width="420" height="630" />
            <div className="specialist-copy">
              <h3>{doctor.name}</h3>
              <p className="doctor-specialty">{doctor.specialty}</p>
              <p className="doctor-experience">Стаж {doctor.experience}</p>
              <p>{doctor.description}</p>
              <button type="button" className="secondary" onClick={event => onBooking(event, { service: doctor.service, doctor: doctor.name })}>Записаться <span className="arrow" aria-hidden="true" /></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
