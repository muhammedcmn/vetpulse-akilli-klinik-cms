import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import PageHero from '../components/PageHero.jsx';
import { submitContactMessage } from '../services/cmsService.js';

export default function ContactPage({ cms, lang }) {
  const { settings, pages } = cms;
  const contact = pages.contact;

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus({
        type: 'error',
        text:
          lang === 'tr'
            ? 'Lütfen ad soyad, e-posta ve mesaj alanlarını doldurun.'
            : 'Please fill in your name, email address, and message.'
      });
      return;
    }
    setSubmitting(true);
    setStatus({ type: '', text: '' });
    try {
      await submitContactMessage({ ...form, lang });
      setStatus({
        type: 'success',
        text:
          lang === 'tr'
            ? 'Mesajınız başarıyla iletildi ve yönetim paneline kaydedildi. En kısa sürede dönüş yapacağız.'
            : 'Your message has been sent and logged in our management panel. Our team will respond shortly.'
      });
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      setStatus({
        type: 'error',
        text:
          lang === 'tr'
            ? 'Mesaj gönderilirken bir hata oluştu. Lütfen tekrar deneyin.'
            : 'An error occurred while sending your message. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHero title={contact.title?.[lang]} subtitle={contact.subtitle?.[lang]} lang={lang} />

      <section className="section">
        <div className="container">
          <div className="contact-grid">
            <div className="info-box">
              <h3>{contact.infoTitle?.[lang]}</h3>
              <p style={{ color: '#64748b', fontSize: '0.94rem' }}>{settings.slogan?.[lang]}</p>

              <div className="contact-item">
                <div className="contact-icon"><MapPin size={20} /></div>
                <div>
                  <strong>{lang === 'tr' ? 'Adres' : 'Address'}</strong>
                  <div style={{ color: '#475569', fontSize: '0.94rem' }}>
                    {settings.address?.[lang]}
                  </div>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon"><Phone size={20} /></div>
                <div>
                  <strong>{lang === 'tr' ? 'Telefon' : 'Phone'}</strong>
                  <div style={{ color: '#475569', fontSize: '0.94rem' }}>
                    <a href={`tel:${settings.phone}`}>{settings.phone}</a>
                  </div>
                  {settings.emergencyPhone && (
                    <div style={{ color: '#64748b', fontSize: '0.84rem' }}>
                      {lang === 'tr' ? 'Acil Destek:' : 'Support Line:'} {settings.emergencyPhone}
                    </div>
                  )}
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon"><Mail size={20} /></div>
                <div>
                  <strong>{lang === 'tr' ? 'E-posta' : 'Email'}</strong>
                  <div style={{ color: '#475569', fontSize: '0.94rem' }}>
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </div>
                </div>
              </div>

              <div className="contact-item">
                <div className="contact-icon"><Clock size={20} /></div>
                <div>
                  <strong>{lang === 'tr' ? 'Çalışma Saatleri' : 'Working Hours'}</strong>
                  <div style={{ color: '#475569', fontSize: '0.94rem' }}>
                    {settings.hours?.[lang]}
                  </div>
                </div>
              </div>
            </div>

            <div className="info-box">
              <h3>{contact.formTitle?.[lang]}</h3>
              <p style={{ color: '#64748b', fontSize: '0.94rem' }}>{contact.formSubtitle?.[lang]}</p>

              {status.text && (
                <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                  {status.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                  <span>{status.text}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="c-name">{lang === 'tr' ? 'Ad Soyad *' : 'Full Name *'}</label>
                    <input
                      id="c-name"
                      type="text"
                      className="form-control"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder={lang === 'tr' ? 'Örn. Dr. Ahmet Demir' : 'e.g. Dr. Alex Martin'}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="c-email">{lang === 'tr' ? 'E-posta *' : 'Email Address *'}</label>
                    <input
                      id="c-email"
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="klinik@ornek.com"
                      required
                    />
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="c-phone">{lang === 'tr' ? 'Telefon' : 'Phone'}</label>
                    <input
                      id="c-phone"
                      type="tel"
                      className="form-control"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+90 (5XX) XXX XX XX"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="c-subject">{lang === 'tr' ? 'Konu' : 'Subject'}</label>
                    <input
                      id="c-subject"
                      type="text"
                      className="form-control"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder={lang === 'tr' ? 'SmartICU Demo Talebi' : 'SmartICU Demo Request'}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="c-message">{lang === 'tr' ? 'Mesajınız *' : 'Message *'}</label>
                  <textarea
                    id="c-message"
                    className="form-control"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={
                      lang === 'tr'
                        ? 'Kliniğiniz hakkında kısa bilgi ve ihtiyacınız olan çözümleri yazabilirsiniz...'
                        : 'Tell us briefly about your clinic and the solutions you are interested in...'
                    }
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Send size={17} />
                  <span>
                    {submitting
                      ? lang === 'tr'
                        ? 'Gönderiliyor...'
                        : 'Sending...'
                      : lang === 'tr'
                      ? 'Mesajı Gönder'
                      : 'Send Message'}
                  </span>
                </button>
              </form>
            </div>
          </div>

          <div style={{ marginTop: '2.5rem' }}>
            <h3 style={{ marginBottom: '0.9rem' }}>{contact.mapTitle?.[lang]}</h3>
            <iframe
              className="map-frame"
              src={settings.mapsEmbedUrl}
              title={lang === 'tr' ? 'VetPulse Konum Haritası' : 'VetPulse Location Map'}
              loading="eager"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </>
  );
}
