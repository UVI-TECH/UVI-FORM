"use client";

import { useState } from "react";

type Choice = { title: string; detail: string; icon: string };

const profiles: Choice[] = [
  { title: "Soy estudiante", detail: "Quiero proteger mi etapa universitaria", icon: "✦" },
  { title: "Soy independiente", detail: "Trabajo por mi cuenta", icon: "↗" },
  { title: "Soy empleado", detail: "Tengo un contrato laboral", icon: "▤" },
];
const coverages: Choice[] = [
  { title: "Salud", detail: "Atención médica cuando la necesites", icon: "+" },
  { title: "Vida", detail: "Tranquilidad para quienes más quieres", icon: "♡" },
  { title: "Accidentes", detail: "Respaldo ante cualquier imprevisto", icon: "✳" },
  { title: "Ahorro", detail: "Construye tus metas paso a paso", icon: "◷" },
];

function Brand() {
  return <a className="brand" href="#inicio" aria-label="UVI, inicio"><span className="brand-mark">UVI</span><span className="brand-caption">UNIVERSAL<br />VIDA INTEGRAL</span></a>;
}

export default function Home() {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);

  const toggle = (item: string) => setSelected((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);
  const next = () => setStep((current) => Math.min(current + 1, 3));
  const previous = () => setStep((current) => Math.max(current - 1, 0));

  return (
    <main className="uvi-shell" id="inicio">
      <header className="topbar"><Brand /><div className="topbar-right"><span className="secure"><span className="secure-dot" /> Tu información está protegida</span><button className="help-link" onClick={() => document.getElementById("ayuda")?.scrollIntoView({ behavior: "smooth" })}>¿Necesitas ayuda?</button></div></header>
      <div className="page-grid">
        <aside className="intro-panel">
          <div className="intro-orb orb-one" /><div className="intro-orb orb-two" />
          <div className="intro-content">
            <div className="eyebrow"><span className="eyebrow-line" /> PROTECCIÓN A TU MEDIDA</div>
            <h1>El futuro se siente mejor <em>cuando estás protegido.</em></h1>
            <p>Cuéntanos un poco de ti. En pocos pasos encontrarás la protección que acompaña tus planes.</p>
            <div className="promise-list"><div><span className="promise-icon">✓</span><span>Simple y rápido<span className="promise-sub">Solo te tomará unos minutos</span></span></div><div><span className="promise-icon">⌁</span><span>Hecho para ti<span className="promise-sub">Opciones según lo que necesitas</span></span></div></div>
            <div className="quote-card"><span className="quote-mark">“</span><p>Lo más importante es vivir con la tranquilidad de estar preparado.</p><span className="quote-by">UVI · UNIVERSAL VIDA INTEGRAL</span></div>
          </div>
          <div className="wave wave-back"/><div className="wave wave-front"/>
        </aside>
        <section className="form-area">
          <div className="form-topline"><span>EMPECEMOS</span><span className="step-count">{step === 0 ? "" : `0${step} / 03`}</span></div>
          {step > 0 && <div className="progress-track"><span style={{ width: `${step * 33.33}%` }} /></div>}
          {step === 0 && <div className="form-content welcome-content">
            <div className="mini-logo">UVI<span>✳</span></div><div className="welcome-kicker">HOLA, QUÉ BUENO TENERTE AQUÍ</div>
            <h2>¿Qué te trae por aquí <span>hoy?</span></h2><p className="form-description">Elige la opción que mejor te describe para comenzar.</p>
            <div className="choice-list profile-list">{profiles.map((item) => <button className="choice-card" key={item.title} onClick={() => { setProfile(item.title); next(); }}><span className="choice-icon">{item.icon}</span><span className="choice-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><span className="choice-arrow">↗</span></button>)}</div>
            <div className="card-footnote"><span>◷</span> Te tomará menos de 3 minutos</div>
          </div>}
          {step === 1 && <div className="form-content">
            <div className="welcome-kicker">PASO 1 · TU PERFIL</div><h2>Cuéntanos sobre <span>ti.</span></h2><p className="form-description">Así podemos encontrar alternativas que encajen contigo.</p>
            <div className="selected-profile"><span className="selected-check">✓</span><span><small>MI PERFIL</small><strong>{profile}</strong></span><button onClick={previous}>Cambiar</button></div>
            <div className="section-label">¿QUÉ TE GUSTARÍA PROTEGER?</div><p className="field-hint">Puedes elegir más de una opción.</p>
            <div className="coverage-grid">{coverages.map((item) => <button className={`coverage-card ${selected.includes(item.title) ? "is-selected" : ""}`} key={item.title} onClick={() => toggle(item.title)}><span className="coverage-icon">{item.icon}</span><span className="coverage-check">{selected.includes(item.title) ? "✓" : "+"}</span><strong>{item.title}</strong><small>{item.detail}</small></button>)}</div>
            <div className="button-row"><button className="back-button" onClick={previous}>← Atrás</button><button className="primary-button" disabled={!selected.length} onClick={next}>Continuar <span>→</span></button></div>
          </div>}
          {step === 2 && <div className="form-content">
            <div className="welcome-kicker">PASO 2 · TUS DATOS</div><h2>Un gusto conocerte<span>.</span></h2><p className="form-description">Déjanos tus datos y un asesor UVI te acompañará personalmente.</p>
            <div className="field-group"><label htmlFor="full-name">Nombre completo</label><input id="full-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Como te gusta que te llamen" autoComplete="name" /></div>
            <div className="field-group"><label htmlFor="email">Correo electrónico</label><input id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tunombre@correo.com" type="email" autoComplete="email" /></div>
            <div className="field-group"><label htmlFor="phone">Número de celular</label><div className="phone-input"><span>🇨🇴 +57</span><input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="300 000 0000" type="tel" autoComplete="tel" /></div></div>
            <label className="consent"><input type="checkbox" defaultChecked /><span>Autorizo el tratamiento de mis datos personales de acuerdo con la <a href="#privacidad">política de privacidad</a>.</span></label>
            <div className="button-row"><button className="back-button" onClick={previous}>← Atrás</button><button className="primary-button" disabled={!name.trim() || !email.includes("@") || phone.trim().length < 7} onClick={next}>Revisar solicitud <span>→</span></button></div>
          </div>}
          {step === 3 && <div className="form-content">
            {!sent ? <><div className="welcome-kicker">PASO 3 · RESUMEN</div><h2>Ya casi lo <span>tenemos.</span></h2><p className="form-description">Revisa que todo esté correcto antes de enviar tu solicitud.</p>
              <div className="summary-card"><div className="summary-row"><span>Tu perfil</span><strong>{profile}</strong></div><div className="summary-row"><span>Te interesa proteger</span><strong>{selected.join(", ")}</strong></div><div className="summary-row"><span>Nombre</span><strong>{name}</strong></div><div className="summary-row"><span>Correo</span><strong>{email}</strong></div><div className="summary-row"><span>Celular</span><strong>+57 {phone}</strong></div></div>
              <div className="button-row"><button className="back-button" onClick={previous}>← Editar datos</button><button className="primary-button" onClick={() => setSent(true)}>Enviar solicitud <span>→</span></button></div>
            </> : <div className="success-state"><span className="success-icon">✓</span><div className="welcome-kicker">SOLICITUD RECIBIDA</div><h2>Gracias por confiar <span>en UVI.</span></h2><p>Un asesor se comunicará contigo muy pronto para ayudarte a encontrar la protección ideal.</p><button className="text-button" onClick={() => { setStep(0); setSent(false); }}>Volver al inicio <span>→</span></button></div>}
          </div>}
          <footer className="form-footer"><span>© 2025 UVI · Universal Vida Integral</span><a href="#privacidad">Privacidad y datos</a></footer>
        </section>
      </div>
      <div className="help-popover" id="ayuda"><span className="help-avatar">U</span><span><strong>¿Hablamos?</strong><small>Estamos aquí para ayudarte</small></span><button aria-label="Contactar" onClick={() => window.location.href = "mailto:hola@uvi.com.co"}>↗</button></div>
    </main>
  );
}
