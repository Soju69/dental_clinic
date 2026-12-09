import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/manrope';
import Plasma from './components/Plasma';
import OptionWheel from './components/OptionWheel';
import { About, doctors, Specialists } from './components/ClinicSections';
import BookingForm from './components/BookingForm';
import { clinicPhone, services } from './services';
import './style.css';

const labels = services.map(service => service.label ?? service.title);
const base = import.meta.env.BASE_URL;
const destinations = [
  ['home', 'Главная'],
  ['services', 'Услуги'],
  ['about', 'О клинике'],
  ['specialists', 'Специалисты'],
];

function Arrow() {
  return <span aria-hidden="true" className="arrow" />;
}

function Mark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /><i /></span>;
}

function App() {
  const hero = useRef(null);
  const dialog = useRef(null);
  const lastTrigger = useRef(null);
  const serviceShell = useRef(null);
  const serviceCard = useRef(null);
  const [selected, setSelected] = useState(0);
  const [optionName, setOptionName] = useState(null);
  const [booking, setBooking] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [section, setSection] = useState('home');
  const service = services[selected];
  const option = service.options?.find(item => item.title === optionName) ?? service.options?.[0];
  const quote = option ?? service;

  useEffect(() => {
    let frame = 0;
    const sections = destinations.map(([id]) => document.getElementById(id));
    function update() {
      frame = 0;
      const offset = window.scrollY;
      const distance = Math.min(1, offset / (hero.current.offsetHeight * 0.62));
      hero.current.style.setProperty('--scroll', distance);
      setScrolled(offset > 36);
      const threshold = window.innerHeight * 0.48;
      const current = sections.findLast(item => item.getBoundingClientRect().top <= threshold);
      setSection(current?.id ?? 'home');
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  useLayoutEffect(() => {
    const shell = serviceShell.current;
    const card = serviceCard.current;
    function resize() {
      shell.style.height = `${card.offsetHeight}px`;
    }
    const observer = new ResizeObserver(resize);
    resize();
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!booking || dialog.current.open) return;
    dialog.current.showModal();
    dialog.current.querySelector('input[name="name"]').focus({ preventScroll: true });
  }, [booking]);

  function openBooking(event, selection = {}) {
    lastTrigger.current = event.currentTarget;
    setBooking(selection);
  }

  function closeBooking() {
    setBooking(null);
    lastTrigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <header className="header frame">
        <a className="brand" href="#home" aria-label="А пломб, главная"><Mark />А пломб</a>
      </header>

      <nav className={`island ${scrolled ? 'is-visible' : ''}`} aria-label="Навигация по сайту" inert={!scrolled}>
        {destinations.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={section === id ? 'location' : undefined}>{label}</a>
        ))}
        <button type="button" onClick={event => openBooking(event)}>Записаться</button>
      </nav>

      <main>
        <section id="home" className="hero" ref={hero} aria-labelledby="hero-title">
          <div className="hero-glow" aria-hidden="true">
            <Plasma lightMode color="#60bef3" speed={0.55} direction="reverse" scale={0.83}
              softness={0.76} grain={0.012} quality={0.42} mouseInteractive={false}
              fade={0.85} opacity={0.54} />
          </div>
          <div className="instrument instrument-left" aria-hidden="true"><img src={`${base}images/mirror.webp`} alt="" fetchPriority="high" /></div>
          <div className="instrument instrument-right" aria-hidden="true"><img src={`${base}images/probe.webp`} alt="" fetchPriority="high" /></div>
          <p className="category"><span />Стоматологическая клиника</p>
          <div className="hero-content">
            <h1 id="hero-title">А пломб</h1>
            <p className="hero-subtitle">С заботой о вашей улыбке</p>
            <button type="button" className="primary" onClick={event => openBooking(event)}>Записаться на приём <Arrow /></button>
          </div>
        </section>

        <section id="services" className="services" aria-labelledby="services-title">
          <div className="frame service-frame">
            <div className="section-heading">
              <h2 id="services-title">Услуги</h2>
              <p>Выберите услугу, чтобы узнать подробнее.</p>
            </div>
            <div className="service-grid">
              <div className="wheel-panel">
                <OptionWheel items={labels} defaultSelected={0} onChange={index => {
                  setSelected(index);
                  setOptionName(null);
                }} ariaLabel="Стоматологические услуги"
                  fontSize={2.25} spacing={1.32} curve={0.55} tilt={4} blur={0.35} fade={0.18}
                  minOpacity={0.30} inset={32} smoothing={120} textColor="#53697c" activeColor="#142634" />
                <p className="wheel-hint"><span aria-hidden="true">↕</span> Прокрутите или выберите услугу</p>
              </div>

              <div className="service-shell" ref={serviceShell}>
                <article className="service-card" ref={serviceCard}>
                  <div className="service-copy" aria-live="polite">
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <p className="consultation-note">Консультация на первом приёме бесплатна.</p>
                    {option && (
                      <label className="service-option">
                        {service.optionLabel}
                        <select value={option.title} onChange={event => setOptionName(event.target.value)}>
                          {service.options.map(item => <option key={item.title}>{item.title}</option>)}
                        </select>
                      </label>
                    )}
                    {quote.price && (
                      <div className="price">
                        <span>{quote.priceLabel ?? 'Стоимость'}</span>
                        <strong>{quote.price}</strong>
                      </div>
                    )}
                  </div>
                  <button className="secondary" type="button" onClick={event => openBooking(event, { service: service.title, option: option?.title })}>Записаться <Arrow /></button>
                </article>
              </div>
            </div>
          </div>
        </section>
        <About />
        <Specialists onBooking={openBooking} />
        <section id="booking" className="inline-booking frame" aria-labelledby="inline-booking-title">
          <BookingForm headingId="inline-booking-title" services={services} doctors={doctors} />
        </section>
      </main>

      <footer className="footer frame">
        <div className="footer-copy">
          <a className="brand footer-brand" href="#home"><Mark />А пломб</a>
          <p>Стоматологическая клиника</p>
          <nav className="footer-links" aria-label="Разделы сайта">
            {destinations.slice(1).map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <div className="footer-contacts">
            <h2>Контакты</h2>
            <address>
              <p>Воронеж, Московский проспект, 120</p>
              <a href={clinicPhone.href}>{clinicPhone.display}</a>
            </address>
          </div>
          <button type="button" className="primary" onClick={event => openBooking(event)}>Записаться на приём <Arrow /></button>
        </div>
        <div className="footer-visual">
          <img src={`${base}images/implant.webp`} alt="Зубной имплант в челюсти в разрезе" width="1060" height="669" loading="lazy" />
        </div>
      </footer>

      <dialog ref={dialog} onClose={closeBooking} aria-labelledby="booking-title">
        {booking && <BookingForm selection={booking} services={services} doctors={doctors} onClose={() => dialog.current.close()} />}
      </dialog>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
