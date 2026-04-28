import { Award, CalendarDays, CheckCircle2, Dumbbell, Mail, MapPin, ShieldCheck, Trophy } from "lucide-react";
import { RegistrationForm } from "@/components/RegistrationForm";
import { getActivePlans } from "@/lib/plans";

export const dynamic = "force-dynamic";

export default async function Home() {
  const plans = await getActivePlans();

  return (
    <main>
      <section className="hero-section">
        <nav className="topbar" aria-label="Principal">
          <a className="brand" href="#inicio" aria-label="Club Gimnasia Andina">
            <Dumbbell aria-hidden="true" size={22} />
            <span>Club Gimnasia Andina</span>
          </a>
          <div className="nav-links">
            <a href="#club">Club</a>
            <a href="#planes">Planes</a>
            <a href="#inscripcion">Inscripcion</a>
          </div>
        </nav>

        <div id="inicio" className="hero-content">
          <p className="eyebrow">Gimnasia formativa y competitiva</p>
          <h1>Club Gimnasia Andina</h1>
          <p className="hero-copy">
            Entrenamientos por nivel, profesores certificados y un proceso de inscripcion online conectado a Flow.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#inscripcion">
              <CalendarDays aria-hidden="true" size={18} />
              Inscribirme
            </a>
            <a className="button secondary" href="#club">
              Ver informacion
            </a>
          </div>
        </div>
      </section>

      <section id="club" className="section club-section">
        <div className="section-heading">
          <p className="eyebrow">Informacion del club</p>
          <h2>Un espacio tecnico, seguro y cercano</h2>
        </div>
        <div className="info-grid">
          <article className="info-item">
            <Trophy aria-hidden="true" />
            <h3>Programas por etapa</h3>
            <p>Clases para nivel inicial, progresion tecnica y equipo competitivo con seguimiento mensual.</p>
          </article>
          <article className="info-item">
            <ShieldCheck aria-hidden="true" />
            <h3>Entrenamiento seguro</h3>
            <p>Supervision permanente, calentamiento guiado y progresiones antes de elementos avanzados.</p>
          </article>
          <article className="info-item">
            <Award aria-hidden="true" />
            <h3>Equipo profesional</h3>
            <p>Entrenadores con experiencia en gimnasia artistica, preparacion fisica y trabajo infantil.</p>
          </article>
        </div>
        <div className="club-details">
          <div>
            <MapPin aria-hidden="true" />
            <span>Av. Los Deportistas 1420, Santiago</span>
          </div>
          <div>
            <CalendarDays aria-hidden="true" />
            <span>Lunes a sabado, 09:00 a 20:30</span>
          </div>
          <div>
            <Mail aria-hidden="true" />
            <span>inscripciones@gimnasiaandina.cl</span>
          </div>
        </div>
      </section>

      <section id="planes" className="section plans-section">
        <div className="section-heading">
          <p className="eyebrow">Planes disponibles</p>
          <h2>Elige una carga de entrenamiento</h2>
        </div>
        <RegistrationForm plans={plans} />
      </section>

      <footer className="footer">
        <span>Club Gimnasia Andina</span>
        <a href="/admin/inscripciones">Panel de inscripciones</a>
        <a href="https://developers.flow.cl/docs/intro" target="_blank" rel="noreferrer">
          Integracion Flow
        </a>
        <CheckCircle2 aria-hidden="true" size={18} />
      </footer>
    </main>
  );
}
