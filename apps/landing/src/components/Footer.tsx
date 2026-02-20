import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-black border-t border-gray-800 py-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <img src="/logo2.png" alt="Pulse logo" className="h-8 w-auto" />
            <span className="text-white text-sm">
              © {new Date().getFullYear()} Pulse. Todos los derechos
              reservados.
            </span>
          </div>
          <nav className="flex gap-6">
            <Link
              to="/tyc"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Términos y Condiciones
            </Link>
            <a
              href="https://landing.thepulseapp.com.ar/tyc"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-white transition-colors text-sm"
            >
              Políticas y privacidad
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-white transition-colors text-sm"
              onClick={(e) => e.preventDefault()}
            >
              Contacto
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
