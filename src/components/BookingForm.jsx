import { useState } from 'react';

const endpoint = import.meta.env.VITE_BOOKING_ENDPOINT?.trim();

export default function BookingForm({ selection, services, doctors, onClose }) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (status === 'sending') return;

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
    if (!endpoint) {
      setMessage('Поля заполнены верно. Онлайн-запись ещё не подключена, заявка не отправлена.');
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
      <button type="button" className="dialog-close" aria-label="Закрыть" onClick={onClose}>×</button>
      <h2 id="booking-title">Запись на приём</h2>
      {status === 'sent' ? (
        <div className="booking-success" role="status">
          <p>Заявка отправлена. Администратор свяжется с вами, чтобы подтвердить время приёма.</p>
          <button type="button" className="primary" onClick={onClose}>Готово</button>
        </div>
      ) : (
        <>
          <p className="booking-intro">Консультация на первом приёме бесплатна.</p>
          {!endpoint && <p className="booking-demo">Демонстрационная форма. Введённые данные не отправляются.</p>}
          <form onSubmit={submit}>
            <fieldset disabled={status === 'sending'}>
              <label>Ваше имя<input name="name" autoComplete="name" maxLength={100} required /></label>
              <label>Телефон<input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={28} required placeholder="+7 900 000-00-00" /></label>
              <label>Услуга
                <select name="service" defaultValue={selection.service ?? 'Консультация'}>
                  {services.map(service => <option key={service.title}>{service.title}</option>)}
                </select>
              </label>
              <label>Врач
                <select name="doctor" defaultValue={selection.doctor ?? ''}>
                  <option value="">Любой специалист</option>
                  {doctors.map(doctor => <option key={doctor.name}>{doctor.name}</option>)}
                </select>
              </label>
              <label className="booking-time">Удобное время
                <select name="time" defaultValue="">
                  <option value="">Любое время</option>
                  <option>Утром</option><option>Днём</option><option>Вечером</option>
                </select>
              </label>
            </fieldset>
            {message && <p className="booking-message" role="status">{message}</p>}
            <button type="submit" className="primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Отправляем…' : endpoint ? 'Отправить заявку' : 'Проверить заявку'}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
