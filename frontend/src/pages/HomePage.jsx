import { useEffect, useState } from 'react';
import './HomePage.css';

const FOTOS_MASCOTAS = [
  { src: '/mascotas/lilo.jpg', alt: 'Perrita en SafePaws' },
  { src: '/mascotas/chetto.jpg', alt: 'Gatito en SafePaws' },
  { src: '/mascotas/gato.jpg', alt: 'Gatito en adopción en SafePaws' },
  { src: '/mascotas/rocky.jpg', alt: 'Perrito en SafePaws' },
  { src: '/mascotas/bella.jpg', alt: 'Gatita en SafePaws' },  
  { src: '/mascotas/impostor.jpg', alt: 'Perrito impostor en SafePaws' },  
  { src: '/mascotas/odin.jpg', alt: 'Odin en SafePaws' }, 
];

const PREGUNTAS_FRECUENTES = [
  {
    id: 1,
    pregunta: '¿SafePaws vende perros y gatos?',
    respuesta:
      'No, SafePaws no vende perros ni gatos. Únicamente comparte el espacio con diferentes asociaciones civiles dedicadas al rescate, cuenta con amiguitos listos para ser adoptados.',
  },
  {
    id: 2,
    pregunta: '¿Puedo adoptar una mascota en SafePaws?',
    respuesta:
      '¡Sí! En SafePaws puedes extenderle los brazos a un nuevo compañero. Te acercamos con varios centros de adopción que te ayudarán cambiarle la vida a esas mascotas que más lo necesitan.',
  },
];

export default function HomePage({ onGoToLogin, onGoToOrganizations }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [openFaqId, setOpenFaqId] = useState(null);

  useEffect(() => {
    if (FOTOS_MASCOTAS.length <= 1 || paused) return;

    const timer = setInterval(() => {
      setSlideIndex((prev) =>
        prev === FOTOS_MASCOTAS.length - 1 ? 0 : prev + 1
      );
    }, 3800);

    return () => clearInterval(timer);
  }, [paused]);

  const handlePrev = () => {
    setSlideIndex((prev) =>
      prev === 0 ? FOTOS_MASCOTAS.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setSlideIndex((prev) =>
      prev === FOTOS_MASCOTAS.length - 1 ? 0 : prev + 1
    );
  };

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="sp-home">
      <header className="sp-header-wrap">
        <div className="sp-header">
          <a href="#inicio" className="sp-brand">
            <img src="/logo.jpeg" alt="SafePaws" className="sp-brand-logo" />
            <div className="sp-brand-meta">
              <strong>SafePaws</strong>
              <span>Santuario y adopción</span>
            </div>
          </a>

          <nav className="sp-nav" aria-label="Navegación principal">
            <a href="#inicio" className="sp-nav-link">
              Inicio
            </a>
            <a href="#nuestra-historia" className="sp-nav-link">
            ㅤ  Nuestra historia
            </a>
            <a href="#preguntas-frecuentes" className="sp-nav-link">
            ㅤ  Preguntas frecuentes
            </a>
            <a
              href="#organizaciones"
              className="sp-nav-link"
              onClick={(e) => {
                if (onGoToOrganizations) {
                  e.preventDefault();
                  onGoToOrganizations();
                }
              }}
            >
              ㅤ  Organizaciones
            </a>            
          </nav>

          {onGoToLogin && (
            <button
              type="button"
              className="sp-login-pill"
              onClick={onGoToLogin}
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </header>

      <main id="inicio" className="sp-main">
        <section className="sp-hero-grid" aria-labelledby="sanctuary-title">
          <div className="sp-hero-copy">
            <h1 id="sanctuary-title" className="sp-hero-title">
              Un refugio donde el miedo termina y empieza un{' '}
              <em>hogar para siempre.</em>
            </h1>

            <p className="sp-hero-text">
              Rescatamos gatitos y perritos de la calle, sanamos sus heridas
              físicas y emocionales con ternura, y los acompañamos hasta
              encontrar familias responsables que los amen toda la vida.
            </p>

            <div className="sp-hero-actions">
              {onGoToOrganizations ? (
                <button
                  type="button"
                  className="sp-btn-primary"
                  onClick={onGoToOrganizations}
                >
                  Consultar peluditos por organización <span aria-hidden="true">➛</span>
                </button>
              ) : (
                <a className="sp-btn-primary" href="#organizaciones">
                  Consultar peluditos por organización <span aria-hidden="true">➛</span>
                </a>
              )}

            </div>
          </div>

          {FOTOS_MASCOTAS.length > 0 && (
            <div
              className="sp-hero-carousel"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              aria-label="Carrusel de perritos y gatitos"
            >
              <div className="sp-carousel-frame">
                <button
                  type="button"
                  className="sp-carousel-nav prev"
                  onClick={handlePrev}
                  aria-label="Foto anterior"
                >
                  ‹
                </button>

                <img
                  src={FOTOS_MASCOTAS[slideIndex].src}
                  alt={FOTOS_MASCOTAS[slideIndex].alt}
                  className="sp-carousel-image"
                />

                <button
                  type="button"
                  className="sp-carousel-nav next"
                  onClick={handleNext}
                  aria-label="Siguiente foto"
                >
                  ›
                </button>
              </div>

              <div className="sp-carousel-indicators">
                {FOTOS_MASCOTAS.map((item, idx) => (
                  <button
                    key={item.src + idx}
                    type="button"
                    className={`sp-indicator ${idx === slideIndex ? 'active' : ''}`}
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Ver foto ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        <section
          className="sp-story-card"
          id="nuestra-historia"
          aria-labelledby="story-title"
        >
          <span className="sp-story-leaf-corner" aria-hidden="true" />

          <svg
            viewBox="0 0 110 220"
            fill="none"
            className="sp-story-side sp-story-side-left"
            aria-hidden="true"
          >
            <path
              d="M18 195C14 140 28 84 68 38"
              stroke="#6B8E78"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M22 152C4 142 -2 124 6 110C22 112 32 128 22 152Z"
              fill="#6B8E78"
              fillOpacity="0.28"
            />
            <path
              d="M32 112C16 98 16 78 28 66C42 74 46 94 32 112Z"
              fill="#6B8E78"
              fillOpacity="0.38"
            />
            <path
              d="M38 130C56 120 72 126 76 140C62 150 46 144 38 130Z"
              fill="#6B8E78"
              fillOpacity="0.22"
            />
            <path
              d="M78 26C74 22 67 22 63 26C59 30 59 37 63 41L78 55L93 41C97 37 97 30 93 26C89 22 82 22 78 26Z"
              fill="#D97D54"
              fillOpacity="0.72"
            />
          </svg>

          <svg
            viewBox="0 0 110 220"
            fill="none"
            className="sp-story-side sp-story-side-right"
            aria-hidden="true"
          >
            <path
              d="M92 195C96 140 82 84 42 38"
              stroke="#6B8E78"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M88 152C106 142 112 124 104 110C88 112 78 128 88 152Z"
              fill="#6B8E78"
              fillOpacity="0.28"
            />
            <path
              d="M78 112C94 98 94 78 82 66C68 74 64 94 78 112Z"
              fill="#6B8E78"
              fillOpacity="0.38"
            />
            <path
              d="M72 130C54 120 38 126 34 140C48 150 64 144 72 130Z"
              fill="#6B8E78"
              fillOpacity="0.22"
            />
            <circle cx="32" cy="34" r="7" fill="#D97D54" fillOpacity="0.45" />
            <circle cx="22" cy="48" r="3.5" fill="#D97D54" fillOpacity="0.45" />
            <circle cx="42" cy="48" r="3.5" fill="#D97D54" fillOpacity="0.45" />
          </svg>

          <div className="sp-story-content">
            <span className="sp-story-tag">NUESTRA HISTORIA</span>

            <h2 id="story-title" className="sp-story-heading">
              El milagro de volver a confiar
            </h2>

            <p className="sp-story-lead">
              Hay vidas que empiezan en silencio, aprendiendo a sobrevivir en la
              calle cuando lo único que necesitaban era sentirse a salvo.
            </p>

            <p className="sp-story-p">
              En SafePaws sanamos los miedos de cada gatito y cada perrito con
              paciencia y ternura, hasta que vuelven a mirar el mundo con
              esperanza. Pero el verdadero milagro ocurre cuando alguien decide
              abrirles la puerta y demostrarles que, esta vez, el amor sí es para
              siempre.
            </p>

            <p className="sp-story-p">
              Aquí les das la certeza de pertenecer, de dormir tranquilos sin
              miedo al mañana y de ser felices por el resto de sus vidas. Cuando
              les regalas un hogar seguro, sin darte cuenta, también estás
              completando el tuyo.
            </p>
          </div>
        </section>

        <section
          className="sp-faq-section"
          id="preguntas-frecuentes"
          aria-labelledby="faq-title"
        >
          <h2 id="faq-title" className="sp-faq-heading">
            Preguntas frecuentes sobre adopciones
          </h2>

          <div className="sp-faq-box">
            {PREGUNTAS_FRECUENTES.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="sp-faq-item">
                  <button
                    type="button"
                    className="sp-faq-btn"
                    onClick={() => toggleFaq(faq.id)}
                    aria-expanded={isOpen}
                  >
                    <span className="sp-faq-left">
                      <span className="sp-faq-num">{faq.id}</span>
                      <span className="sp-faq-q">{faq.pregunta}</span>
                    </span>
                    <span className="sp-faq-toggle">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="sp-faq-answer">
                      <p>{faq.respuesta}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="sp-footer-wrap">
        <div className="sp-footer">
          <div className="sp-footer-grid">
            <div className="sp-footer-brand-col">
              <div className="sp-brand">
                <img src="/logo.jpeg" alt="SafePaws" className="sp-brand-logo" />
                <div className="sp-brand-meta">
                  <strong>SafePaws</strong>
                  <span>Sanando patitas, completando hogares</span>
                </div>
              </div>
              <p className="sp-footer-desc">
                Un refugio dedicado al rescate, la calma y la conexión de
                gatitos y perritos con familias responsables y amorosas.
              </p>
            </div>

            <div className="sp-footer-links-col">
              <h3 className="sp-footer-title">Explorar</h3>
              <ul className="sp-footer-list">
                <li>
                  <a href="#inicio">Volver al inicio</a>
                </li>
                <li>
                  <a href="#nuestra-historia">Nuestra historia</a>
                </li>
                <li>
                  <a href="#preguntas-frecuentes">Preguntas frecuentes</a>
                </li>
                                <li>
                  <a
                    href="#organizaciones"
                    onClick={(e) => {
                      if (onGoToOrganizations) {
                        e.preventDefault();
                        onGoToOrganizations();
                      }
                    }}
                  >
                    Organizaciones y peluditos
                  </a>
                </li>
              </ul>
            </div>

            <div className="sp-footer-note-col">
              <span className="sp-footer-badge">
                La adopción es un acto de amor muy responsable
              </span>
              <p className="sp-footer-note">
                Adoptar es una promesa de por vida: dar tiempo, paciencia,
                cuidados veterinarios y un espacio seguro en cada etapa.
              </p>
            </div>
          </div>

          <div className="sp-footer-bottom">
            <span>© {new Date().getFullYear()} SafePaws · Santuario y adopción</span>
            <span>Hecho con ternura para quienes esperan un hogar</span>
          </div>
        </div>
      </footer>
    </div>
  );
}