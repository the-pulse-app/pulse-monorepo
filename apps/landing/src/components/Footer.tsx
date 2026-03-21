import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-gray-800 bg-black py-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-6 md:grid-cols-[1.35fr_1fr_1fr]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <img
              src="/logo2.png"
              alt="Pulse logo"
              className="h-5 w-auto sm:h-8"
            />
            <span className="text-sm font-semibold text-white">Pulse MOVE</span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-gray-400">
            Beneficios corporativos de bienestar laboral para empresas en
            Argentina. Plataforma de créditos no remunerativos bajo Art. 103 bis
            LCT.
          </p>
          <p className="mt-3 text-xs uppercase tracking-[0.16em] text-gray-500">
            Buenos Aires, Argentina
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
            Secciones
          </p>
          <nav className="mt-4 flex flex-col gap-2">
            <a
              href="#workflows"
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              Cómo funciona
            </a>
            <a
              href="#beneficios"
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              Beneficios
            </a>
            <a
              href="#faq"
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              FAQ
            </a>
            <a
              href="#contacto"
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              Contacto
            </a>
          </nav>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-500">
            Legal
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Link
              to="/tyc"
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              Términos y Condiciones
            </Link>
            <a
              href="https://landing.thepulseapp.com.ar/tyc"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-gray-400 transition-colors hover:text-white"
            >
              Políticas y privacidad
            </a>
          </div>
          <p className="mt-6 text-xs text-gray-500">
            © {new Date().getFullYear()} Pulse. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
