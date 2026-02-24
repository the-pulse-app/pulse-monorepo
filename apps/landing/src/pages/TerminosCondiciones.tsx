import { Link } from 'react-router-dom';

export default function TerminosCondiciones() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-black border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <img src="/logo2.png" alt="Pulse logo" className="h-8 w-auto" />
              <span className="text-white font-bold text-xl">Pulse</span>
            </Link>
            <Link
              to="/"
              className="text-gray-400 hover:text-white transition-colors text-sm flex items-center gap-2"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Volver al inicio
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <div className="prose prose-lg max-w-none">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Términos, Condiciones y Política de Privacidad de Pulse
          </h1>
          <p className="text-sm text-gray-600 mb-8">
            Última actualización: 24 de febrero de 2026
          </p>

          <p className="text-gray-700 mb-6">
            Bienvenido a Pulse. Estos Términos y Condiciones ("TyC") rigen el
            uso de la plataforma Pulse (la "Plataforma") por parte de creadores
            de eventos ("El Organizador", "usted"). Al crear una cuenta,
            publicar, gestionar o vender eventos ("Experiencias") en nuestra
            Plataforma, usted celebra un contrato legalmente vinculante con
            Pulse y acepta en su totalidad estos TyC.
          </p>

          <p className="text-gray-700 mb-6">
            La Sección 11 de este documento constituye la Política de Privacidad
            aplicable al uso de datos personales y, en particular, de datos de
            usuarios de Google cuando un usuario inicia sesión con Google en
            Pulse.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            1. Definiciones Clave
          </h2>

          <p className="text-gray-700 mb-2">
            <strong>Plataforma:</strong> Se refiere al sitio web, aplicaciones
            móviles y cualquier otro servicio propiedad de Pulse.
          </p>

          <p className="text-gray-700 mb-2">
            <strong>Pulse:</strong> El intermediario tecnológico.
          </p>

          <p className="text-gray-700 mb-2">
            <strong>Organizador:</strong> La persona física o jurídica que crea,
            publica y ofrece Experiencias a través de la Plataforma.
          </p>

          <p className="text-gray-700 mb-2">
            <strong>Usuario:</strong> La persona que navega por la Plataforma
            y/o compra entradas o inscripciones para una Experiencia.
          </p>

          <p className="text-gray-700 mb-2">
            <strong>Experiencia:</strong> El evento, clase, taller, carrera,
            viaje, retiro o cualquier actividad ofrecida por el Organizador en
            la Plataforma.
          </p>

          <p className="text-gray-700 mb-2">
            <strong>Contenido del Organizador:</strong> Todo material (imágenes,
            textos, logotipos, videos, datos) que el Organizador sube o publica
            en la Plataforma.
          </p>

          <p className="text-gray-700 mb-2">
            <strong>Precio Neto:</strong> El precio de la Experiencia fijado por
            el Organizador (sin incluir el Costo por Servicio).
          </p>

          <p className="text-gray-700 mb-4">
            <strong>Costo por Servicio (Service Fee):</strong> La comisión de
            Pulse cobrada al Usuario por el uso de la Plataforma.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            2. La Relación entre Pulse y el Organizador
          </h2>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            2.1. Pulse como Intermediario:
          </h3>
          <p className="text-gray-700 mb-4">
            Pulse actúa únicamente como un intermediario tecnológico que provee
            la Plataforma para que los Organizadores y Usuarios conecten. Pulse
            actúa también como agente de cobro limitado en nombre del
            Organizador, con el único fin de recibir los pagos de los Usuarios.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            2.2. Independencia de las Partes:
          </h3>
          <p className="text-gray-700 mb-4">
            Estos TyC no crean ninguna relación de sociedad, joint venture,
            agencia, franquicia o empleo entre Pulse y el Organizador.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            2.3. Responsabilidad Exclusiva del Organizador:
          </h3>
          <p className="text-gray-700 mb-4">
            El Organizador es el único y exclusivo responsable por el diseño,
            producción, organización, calidad, seguridad, legalidad y ejecución
            de la Experiencia, de principio a fin. Pulse no forma parte de la
            organización ni producción de la Experiencia.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            3. Obligaciones y Declaraciones del Organizador
          </h2>

          <p className="text-gray-700 mb-4">
            Al utilizar la Plataforma, el Organizador declara, garantiza y se
            compromete a:
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            3.1. Información Veraz:
          </h3>
          <p className="text-gray-700 mb-4">
            Proporcionar información completa, precisa y no engañosa sobre la
            Experiencia (incluyendo fecha, lugar, costos, qué incluye, y de
            forma destacada, la política de cancelación y reembolso).
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            3.2. Calidad del Servicio:
          </h3>
          <p className="text-gray-700 mb-4">
            Ejecutar la Experiencia tal como fue descrita en la publicación,
            manteniendo un alto estándar de calidad y seguridad para los
            Usuarios.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            3.3. Política de Reembolso Obligatoria:
          </h3>
          <p className="text-gray-700 mb-4">
            Aceptar y adherirse obligatoriamente a la Política de Cancelación y
            Reembolso de Pulse (ver Sección 5), la cual será aplicada a todas
            sus Experiencias.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            3.4. Cumplimiento Legal y Permisos:
          </h3>
          <p className="text-gray-700 mb-4">
            Contar con todas las licencias, permisos, habilitaciones,
            autorizaciones y seguros de responsabilidad civil necesarios que
            exija la ley (local, provincial o nacional) para la realización de
            su Experiencia.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            3.5. Privacidad y Datos del Usuario:
          </h3>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              <strong>(a)</strong> Cumplir con todas las leyes de protección de
              datos aplicables (como la Ley 25.326 en Argentina, GDPR en Europa,
              etc.) respecto a cualquier dato personal de los Usuarios que
              obtenga a través de la Plataforma.
            </li>
            <li className="mb-2">
              <strong>(b)</strong> Utilizar los datos de los Usuarios únicamente
              para fines operativos relacionados con la Experiencia (gestión de
              inscripciones, comunicación de cambios) y no para fines de
              marketing no solicitados (spam) ni para venderlos a terceros.
            </li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            3.6. Conducta en la Plataforma:
          </h3>
          <p className="text-gray-700 mb-2">No utilizar la Plataforma para:</p>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              <strong>(a)</strong> Promover Experiencias ilegales, fraudulentas,
              obscenas o discriminatorias.
            </li>
            <li className="mb-2">
              <strong>(b)</strong> Infringir derechos de propiedad intelectual
              de terceros.
            </li>
            <li className="mb-2">
              <strong>(c)</strong> Publicar contenido que sea difamatorio,
              odioso o que incite a la violencia.
            </li>
            <li className="mb-2">
              <strong>(d)</strong> Distribuir virus, malware o intentar realizar
              scraping o ingeniería inversa de la Plataforma.
            </li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            3.7. Seguridad de la Cuenta:
          </h3>
          <p className="text-gray-700 mb-4">
            Mantener la confidencialidad de su contraseña y ser el único
            responsable de toda la actividad que ocurra bajo su cuenta.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            4. Pagos y Liquidación (Modelo de Liquidez Total)
          </h2>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            4.1. Costo por Servicio:
          </h3>
          <p className="text-gray-700 mb-4">
            Pulse cobrará un "Costo por Servicio" (Service Fee) al Usuario
            final, que se añadirá en el checkout al Precio Neto. Este Costo por
            Servicio es la única remuneración de Pulse y no es reembolsable.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            4.2. Liquidación Semanal del 100%:
          </h3>
          <p className="text-gray-700 mb-4">
            Pulse procesará los pagos de los Usuarios. Una vez por semana (en el
            día hábil estipulado por Pulse), Pulse liquidará y transferirá al
            Organizador el 100% (cien por ciento) del Precio Neto recaudado de
            las ventas de la semana calendario anterior.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            4.3. Agente de Cobro:
          </h3>
          <p className="text-gray-700 mb-4">
            El Organizador entiende y acepta que una vez que Pulse transfiere el
            Precio Neto (Cláusula 4.2), Pulse ha cumplido con su obligación como
            agente de cobro. La responsabilidad sobre dichos fondos pasa a ser
            enteramente del Organizador.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            4.4. Impuestos:
          </h3>
          <p className="text-gray-700 mb-4">
            El Organizador es el único responsable de determinar, recaudar y
            remitir todos los impuestos (como IVA, Ingresos Brutos, etc.)
            asociados a la venta de sus Experiencias. Pulse no es responsable de
            la facturación ni de la gestión fiscal del Organizador.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            5. Política de Cancelación y Reembolso (Doble Flujo)
          </h2>

          <p className="text-gray-700 mb-4">
            Esta política es obligatoria, prevalece sobre cualquier política
            propia del Organizador y define los dos escenarios de cancelación.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            5.1. Categorías de Cancelación (Obligatorias):
          </h3>
          <p className="text-gray-700 mb-2">
            Al crear una Experiencia, el Organizador deberá clasificarla en una
            de las siguientes categorías, las cuales definen el plazo de
            cancelación automática para el Usuario:
          </p>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              <strong>Categoría 1 (Actividades/Eventos):</strong> El Usuario
              puede solicitar el reembolso automático del Precio Neto hasta 7
              (siete) días corridos antes de la fecha de inicio.
            </li>
            <li className="mb-2">
              <strong>Categoría 2 (Carreras/Viajes/Retiros):</strong> El Usuario
              puede solicitar el reembolso automático del Precio Neto hasta 14
              (catorce) días corridos antes de la fecha de inicio.
            </li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            5.2. ESCENARIO 1: El USUARIO cancela (En tiempo y forma)
          </h3>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              <strong>(a)</strong> Si el Usuario solicita la cancelación dentro
              del plazo automático (según la Categoría en 5.1), Pulse gestionará
              la devolución del Precio Neto.
            </li>
            <li className="mb-2">
              <strong>(b)</strong> Mecanismo de Cuenta Corriente: Para ejecutar
              este reembolso, Pulse generará un saldo negativo (deudor) en la
              cuenta del Organizador por el monto del Precio Neto devuelto.
            </li>
            <li className="mb-2">
              <strong>(c)</strong> Dicho saldo negativo será descontado
              automáticamente de la próxima liquidación semanal de pagos del
              Organizador. Si el Organizador no tuviera ventas futuras, deberá
              reintegrar dichos fondos a Pulse en un plazo de 10 días.
            </li>
            <li className="mb-2">
              <strong>(d)</strong> El Costo por Servicio de Pulse no será
              reembolsado al Usuario en este escenario.
            </li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            5.3. ESCENARIO 2: El ORGANIZADOR cancela (Evento completo)
          </h3>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              <strong>(a)</strong> Si el Organizador cancela la totalidad de una
              Experiencia, deberá notificar a Pulse de inmediato.
            </li>
            <li className="mb-2">
              <strong>(b)</strong> Responsabilidad Directa del Organizador: Dado
              que Pulse ya ha liquidado el 100% del Precio Neto (Cláusula 4.2),
              el Organizador es el único y exclusivo responsable de gestionar y
              ejecutar la devolución del Precio Neto a todos los Usuarios
              afectados.
            </li>
            <li className="mb-2">
              <strong>(c)</strong> Deber de Pulse: Pulse notificará a los
              Usuarios sobre la cancelación e informará que el Organizador es el
              responsable de la devolución. Pulse facilitará a los Usuarios los
              datos de contacto del Organizador para la gestión de su reembolso.
            </li>
            <li className="mb-2">
              <strong>(d)</strong> En este escenario, el Costo por Servicio de
              Pulse tampoco será reembolsado al Usuario. Pulse no es responsable
              por la cancelación iniciada por el Organizador.
            </li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            5.4. Reprogramaciones:
          </h3>
          <p className="text-gray-700 mb-4">
            Si el Organizador reprograma una Experiencia, el ticket del Usuario
            será válido para la nueva fecha. La reprogramación no dará derecho a
            reembolso automático, salvo que el Organizador decida ofrecerlo
            voluntariamente.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            6. Transferencia y Reventa de Tickets
          </h2>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            6.1. Transferencia de Titularidad:
          </h3>
          <p className="text-gray-700 mb-4">
            Pulse ofrecerá una herramienta de autogestión que permitirá al
            Usuario transferir la titularidad de su ticket a otro Usuario
            (cambiando el nombre y QR) de forma autónoma y sin costo. Esta es la
            única vía oficial para transferir un ticket.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            6.2. Mercado de Reventa (Pulse Swap):
          </h3>
          <p className="text-gray-700 mb-4">
            El Organizador acepta que Pulse tiene el derecho exclusivo de
            implementar, en el futuro, un mercado oficial de reventa ("Pulse
            Swap"). De implementarse, esta será la única plataforma autorizada
            para la reventa de tickets, quedando prohibida la reventa por otros
            medios.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            7. Propiedad Intelectual y Licencia de Contenido
          </h2>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            7.1. Propiedad del Contenido:
          </h3>
          <p className="text-gray-700 mb-4">
            El Organizador declara y garantiza ser el dueño legítimo (o tener
            todas las licencias y derechos necesarios) sobre todo el Contenido
            del Organizador que publique en la Plataforma, y que dicho contenido
            no infringe los derechos de ningún tercero.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            7.2. Licencia a favor de Pulse:
          </h3>
          <p className="text-gray-700 mb-4">
            El Organizador otorga a Pulse una licencia no exclusiva, mundial,
            perpetua, irrevocable, libre de regalías y sublicenciable para usar,
            reproducir, modificar, adaptar, publicar, traducir, distribuir,
            ejecutar y mostrar públicamente dicho Contenido del Organizador, con
            el único fin de operar, promocionar, y mejorar la Plataforma y
            publicitar las Experiencias del Organizador en cualquier medio.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            7.3. Propiedad de Pulse:
          </h3>
          <p className="text-gray-700 mb-4">
            El Organizador reconoce que la Plataforma, la marca Pulse y todo el
            contenido generado por Pulse ("Contenido de Pulse") son propiedad
            exclusiva de Pulse.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            8. Limitación de Responsabilidad e Indemnización
          </h2>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            8.1. Limitación de Responsabilidad (de Pulse):
          </h3>
          <p className="text-gray-700 mb-4">
            Pulse no será responsable por ningún daño, perjuicio, lesión, muerte
            o pérdida sufrida por el Organizador o los Usuarios relacionados con
            la organización o ejecución de la Experiencia (incluyendo, pero no
            limitándose a, accidentes, lesiones, cancelaciones por mal tiempo,
            calidad del servicio, etc.). En la máxima medida permitida por la
            ley, Pulse tampoco será responsable por daños indirectos,
            consecuentes o por lucro cesante. La responsabilidad total máxima de
            Pulse ante el Organizador por cualquier reclamo se limitará al monto
            total de los Costos por Servicio asociados a la Experiencia en
            disputa.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            8.2. INDEMNIZACIÓN:
          </h3>
          <p className="text-gray-700 mb-2">
            El Organizador acuerda defender, indemnizar y mantener indemne a
            Pulse (incluyendo a sus directores, empleados y agentes) ante
            cualquier reclamo, demanda, acción legal, pérdida, costo (incluidos
            honorarios razonables de abogados) que surja o se relacione con:
          </p>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              <strong>(a)</strong> La organización, ejecución o cancelación de
              la Experiencia del Organizador.
            </li>
            <li className="mb-2">
              <strong>(b)</strong> Cualquier lesión, muerte o daño a la
              propiedad ocurrido en la Experiencia.
            </li>
            <li className="mb-2">
              <strong>(c)</strong> El incumplimiento de estos TyC por parte del
              Organizador.
            </li>
            <li className="mb-2">
              <strong>(d)</strong> El Contenido del Organizador (ej. una demanda
              por violación de derechos de autor).
            </li>
            <li className="mb-2">
              <strong>(e)</strong> La violación de cualquier ley aplicable
              (fiscal, permisos, etc.) o de los derechos de un tercero
              (incluidos los Usuarios).
            </li>
          </ul>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            9. Plazo y Rescisión
          </h2>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            9.1. Plazo:
          </h3>
          <p className="text-gray-700 mb-4">
            Estos TyC entran en vigor desde el momento en que el Organizador
            crea una cuenta y permanecen vigentes hasta que sean rescindidos por
            alguna de las partes.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            9.2. Rescisión por parte de Pulse:
          </h3>
          <p className="text-gray-700 mb-4">
            Pulse se reserva el derecho de suspender o rescindir la cuenta de un
            Organizador y su acceso a la Plataforma de forma inmediata y sin
            previo aviso si determina (a su sola discreción) que el Organizador
            ha incumplido estos TyC, ha incurrido en fraude, o su conducta daña
            la reputación de Pulse.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            9.3. Supervivencia:
          </h3>
          <p className="text-gray-700 mb-4">
            Tras la rescisión, el Organizador sigue siendo responsable de todas
            las Experiencias ya vendidas. Las cláusulas destinadas a sobrevivir
            (incluidas, entre otras, las secciones 4, 7, 8 y 10) permanecerán en
            vigor.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            10. Disposiciones Generales
          </h2>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            10.1. Modificación de Términos:
          </h3>
          <p className="text-gray-700 mb-4">
            Pulse se reserva el derecho de modificar estos TyC en cualquier
            momento. Se notificará al Organizador sobre cambios sustanciales
            (por email o mediante un aviso en la Plataforma). El uso continuado
            de la Plataforma después de la notificación constituirá la
            aceptación de los nuevos términos.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            10.2. Ley Aplicable y Jurisdicción:
          </h3>
          <p className="text-gray-700 mb-4">
            Estos TyC se regirán por las leyes de [TU PAÍS/JURISDICCIÓN, ej: la
            República Argentina]. Para cualquier disputa, ambas partes se
            someten a la jurisdicción exclusiva de los tribunales ordinarios de
            [TU CIUDAD, ej: la Ciudad Autónoma de Buenos Aires], renunciando a
            cualquier otro fuero que pudiera corresponder.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            10.3. Acuerdo Completo:
          </h3>
          <p className="text-gray-700 mb-4">
            Estos TyC (junto con cualquier otra política referenciada)
            constituyen el acuerdo completo entre Pulse y el Organizador,
            reemplazando cualquier acuerdo anterior.
          </p>

          <h2 className="text-2xl font-bold text-gray-900 mt-8 mb-4">
            11. Política de Privacidad y Datos de Google
          </h2>

          <p className="text-gray-700 mb-4">
            Esta sección describe cómo Pulse accede, usa, almacena y comparte
            datos personales, incluyendo datos obtenidos mediante Google OAuth.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            11.1. Datos de Google a los que accede Pulse
          </h3>
          <p className="text-gray-700 mb-2">
            Cuando un usuario elige "Continuar con Google", Pulse accede a datos
            básicos de la cuenta para autenticar la sesión:
          </p>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              Identificador de cuenta (subject ID) provisto por Google/Supabase.
            </li>
            <li className="mb-2">
              Nombre y apellido (si están disponibles en el perfil de Google).
            </li>
            <li className="mb-2">Dirección de correo electrónico.</li>
            <li className="mb-2">
              Foto de perfil (si está disponible y el usuario la tiene
              configurada).
            </li>
          </ul>
          <p className="text-gray-700 mb-4">
            Pulse no solicita en este flujo permisos de Gmail, Drive, Calendar
            u otros datos sensibles de Google.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            11.2. Cómo usa Pulse los datos de Google
          </h3>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              Crear o vincular la cuenta del usuario dentro de Pulse.
            </li>
            <li className="mb-2">
              Permitir autenticación segura, inicio/cierre de sesión y
              recuperación de acceso.
            </li>
            <li className="mb-2">
              Mostrar datos de perfil dentro de la aplicación (por ejemplo,
              nombre o avatar).
            </li>
            <li className="mb-2">
              Proteger la plataforma contra abuso, fraude o accesos no
              autorizados.
            </li>
          </ul>
          <p className="text-gray-700 mb-4">
            Pulse no vende datos de usuario de Google y no utiliza esos datos
            para publicidad basada en comportamiento.
          </p>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            11.3. Almacenamiento, seguridad y retención
          </h3>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              Los datos se almacenan en servicios de infraestructura y
              autenticación utilizados por Pulse para operar la plataforma.
            </li>
            <li className="mb-2">
              Pulse aplica controles razonables de seguridad técnicos y
              organizativos para proteger los datos contra acceso no autorizado,
              pérdida o alteración.
            </li>
            <li className="mb-2">
              Los datos se conservan mientras la cuenta permanezca activa o
              mientras sean necesarios para cumplir obligaciones legales,
              contractuales y de prevención de fraude.
            </li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            11.4. Compartición de datos
          </h3>
          <ul className="list-disc pl-6 mb-4 text-gray-700">
            <li className="mb-2">
              Pulse comparte datos solo con proveedores que actúan como
              encargados del tratamiento para prestar servicios de
              infraestructura, autenticación y operación técnica.
            </li>
            <li className="mb-2">
              Pulse puede divulgar datos cuando exista obligación legal, orden
              judicial o requerimiento válido de autoridad competente.
            </li>
            <li className="mb-2">
              Pulse no comercializa ni transfiere datos personales a terceros
              para fines independientes de marketing.
            </li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">
            11.5. Derechos del usuario y revocación
          </h3>
          <p className="text-gray-700 mb-4">
            El usuario puede dejar de usar "Continuar con Google" en cualquier
            momento, revocar acceso desde su cuenta de Google y solicitar la
            eliminación de su cuenta en Pulse. Pulse procesará estas solicitudes
            conforme a la normativa aplicable.
          </p>
        </div>
      </div>
    </div>
  );
}
