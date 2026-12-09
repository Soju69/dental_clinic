import { useState } from 'react';
import { clinicPhone } from '../services';
import GlassSelect from './GlassSelect';

const endpoint = import.meta.env.VITE_BOOKING_ENDPOINT?.trim();

export default function BookingForm({ selection = {}, services, doctors, onClose, headingId = 'booking-title' }) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [serviceName, setServiceName] = useState(selection.service ?? 'Консультация');
  const [optionName, setOptionName] = useState(selection.option ?? '');
  const [doctorName, setDoctorName] = useState(selection.doctor ?? '');
  const [time, setTime] = useState('');
  const service = services.find(item => item.title === serviceName);

  async function submit(event) {
    event.preventDefault();
    if (!endpoint || status === 'sending') return;

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const name = values.name.trim();
    const phone = values.phone.trim();
    const length = phone.replace(/\D/g, '').length;
    if (!name || !/^\+?[\d\s().-]+$/.test(phone) || length < 7 || length > 15) {
      setMessage(!name ? 'Укажите ваше имя.' : 'Проверьте номер телефона.');
      form.elements.namedItem(!name ? 'name' : 'phone').focus();
      return;
    }
    setStatus('sending');
    setMessage('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, name, phone }),
      });
      if (!response.ok) throw new Error('Booking request failed');
      setStatus('sent');
    } catch {
      setStatus('idle');
      setMessage('Заявку не удалось отправить. Попробуйте ещё раз.');
    }
  }

  return (
    <div className="booking-body">
      {onClose && <button type="button" className="dialog-close" aria-label="Закрыть" onClick={onClose}>×</button>}
      <h2 id={headingId} tabIndex={-1}>Запись на приём</h2>
      {status === 'sent' ? (
        <div className="booking-success" role="status">
          <p>Заявка отправлена. Администратор свяжется с вами, чтобы подтвердить время приёма.</p>
          {onClose && <button type="button" className="primary" onClick={onClose}>Готово</button>}
        </div>
      ) : (
        <>
          <p className="booking-intro">Консультация на первом приёме бесплатна.</p>
          <form onSubmit={submit}>
            <fieldset disabled={status === 'sending'}>
              <label>Ваше имя<input name="name" autoComplete="name" maxLength={100} required /></label>
              <label>Телефон<input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={28} required placeholder="+7 900 000-00-00" /></label>
              <GlassSelect label="Услуга" name="service" value={serviceName}
                options={services.map(item => item.title)} onChange={value => {
                  setServiceName(value);
                  setOptionName('');
                }} />
              {service?.options && (
                <GlassSelect key={serviceName} label={service.optionLabel} name="option" value={optionName}
                  emptyLabel="Подобрать на приёме" options={service.options.map(item => item.title)} onChange={setOptionName} />
              )}
              <GlassSelect label="Врач" name="doctor" value={doctorName} emptyLabel="Любой специалист"
                options={doctors.map(doctor => doctor.name)} onChange={setDoctorName} />
              <GlassSelect className="booking-time" label="Удобное время" name="time" value={time}
                emptyLabel="Любое время" options={['Утром', 'Днём', 'Вечером']} onChange={setTime} />
            </fieldset>
            {message && <p className="booking-message" role="status">{message}</p>}
            {endpoint ? (
              <button type="submit" className="primary" disabled={status === 'sending'}>
                {status === 'sending' ? 'Отправляем…' : 'Отправить заявку'}
              </button>
            ) : (
              <a className="primary" href={clinicPhone.href}>Позвонить в клинику</a>
            )}
          </form>
        </>
      )}
    </div>
  );
}
