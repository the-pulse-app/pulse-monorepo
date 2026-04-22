export const emailTemplateSources: Record<string, string> = {
  'customer-invitation': `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>Te invitaron a Pulse</title>
    <link rel="preconnect" href="https://fonts.googleapis.com/" />
    <link rel="preconnect" href="https://fonts.gstatic.com/" crossorigin="" />
    <link
      href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400&display=swap"
      rel="stylesheet"
    />
    <!--[if mso]>
      <style>
        * {
          font-family: Arial, sans-serif !important;
        }
      </style>
    <![endif]-->
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #0c0c0c;
      color: #ffffff;
      font-family: 'Inter', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    "
  >
    <!-- Wrapper -->
    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      style="background-color: #0c0c0c"
    >
      <tr>
        <td align="center" style="padding: 24px 16px">
          <!-- Email Container -->
          <table
            role="presentation"
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="max-width: 600px; width: 100%"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 24px 0 32px 0">
                <img
                  src="https://landing.thepulseapp.com.ar/logo.svg"
                  alt="Pulse"
                  width="116"
                  style="display: block; width: 116px; height: auto"
                />
              </td>
            </tr>

            <!-- Welcome Hero Section -->
            <tr>
              <td align="center" style="padding: 0 0 40px 0">
                <!-- Celeste glow accent -->
                <div
                  style="
                    width: 120px;
                    height: 4px;
                    background: linear-gradient(
                      90deg,
                      transparent,
                      #8fdaff,
                      transparent
                    );
                    border-radius: 4px;
                    margin: 0 auto 32px auto;
                  "
                ></div>

                <p
                  style="
                    margin: 0 0 12px 0;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 36px;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: -0.02em;
                    color: #ffffff;
                    line-height: 1.05;
                  "
                >
                  TE INVITARON<br />
                  <span style="color: #8fdaff">A PULSE</span>
                </p>
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 16px;
                    color: rgba(255, 255, 255, 0.85);
                    line-height: 1.6;
                  "
                >
                  <strong style="color: #ffffff">{{company.name}}</strong> te
                  sumó a su programa de bienestar
                </p>
              </td>
            </tr>

            <!-- What This Means Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 28px 24px">
                      <p
                        style="
                          margin: 0 0 24px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        ¿QUÉ SIGNIFICA ESTO?
                      </p>

                      <!-- Benefit 1: Access -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                              "
                            >
                              <span style="font-size: 16px">&#128179;</span>
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 4px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 600;
                                color: #ffffff;
                              "
                            >
                              Tenés acceso a Pulse
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Para activar tu cuenta y empezar cuando quieras
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Benefit 2: Activities -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                              "
                            >
                              <span style="font-size: 16px">&#9968;</span>
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 4px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 600;
                                color: #ffffff;
                              "
                            >
                              +200 actividades disponibles
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Trekking, surf, escalada, running y más
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Benefit 3: Company program -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                              "
                            >
                              <span style="font-size: 16px">&#128171;</span>
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 4px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 600;
                                color: #ffffff;
                              "
                            >
                              Formás parte de su programa
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Recibirás novedades y beneficios desde Pulse
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Your Account Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="
                    background-color: #141414;
                    border-radius: 14px;
                    border-left: 3px solid #cddc2a;
                  "
                >
                  <tr>
                    <td style="padding: 28px 24px">
                      <p
                        style="
                          margin: 0 0 4px 0;
                          font-family: 'Inter', Arial, sans-serif;
                          font-size: 12px;
                          font-weight: 600;
                          text-transform: uppercase;
                          letter-spacing: 0.1em;
                          color: #888888;
                        "
                      >
                        Tu cuenta
                      </p>
                      <p
                        style="
                          margin: 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 48px;
                          font-weight: 800;
                          color: #cddc2a;
                          line-height: 1;
                        "
                      >
                        Acceso listo
                      </p>
                      <p
                        style="
                          margin: 6px 0 0 0;
                          font-family: 'Inter', Arial, sans-serif;
                          font-size: 14px;
                          color: #c4c4c4;
                        "
                      >
                        para crear tu cuenta con este email
                      </p>
                      <p
                        style="
                          margin: 16px 0 0 0;
                          font-family: 'Inter', Arial, sans-serif;
                          font-size: 12px;
                          color: #888888;
                          line-height: 1.5;
                        "
                      >
                        Una vez dentro, podrás completar tu perfil y explorar
                        las experiencias disponibles.
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- How to Start -->
            <tr>
              <td style="padding: 8px 0 24px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 28px 24px">
                      <p
                        style="
                          margin: 0 0 24px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        CÓMO EMPEZAR
                      </p>

                      <!-- Step 1 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 36px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #0c0c0c;
                              "
                            >
                              01
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Creá tu cuenta
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Usá este email para registrarte en Pulse
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Step 2 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.15);
                                border: 2px solid #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 32px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #cddc2a;
                              "
                            >
                              02
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Explorá actividades
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Navegá el catálogo y elegí tu próxima aventura
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Step 3 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.15);
                                border: 2px solid #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 32px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #cddc2a;
                              "
                            >
                              03
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Completá tu perfil
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Dejá tu cuenta lista para empezar a usar Pulse
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA Button -->
            <tr>
              <td align="center" style="padding: 0 0 32px 0">
                <a
                  href="{{signupUrl}}"
                  target="_blank"
                  style="
                    display: inline-block;
                    width: 100%;
                    max-width: 400px;
                    background-color: #cddc2a;
                    color: #0c0c0c;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 16px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    text-decoration: none;
                    text-align: center;
                    padding: 16px 32px;
                    border-radius: 48px;
                  "
                >
                  ACTIVAR MI CUENTA
                </a>
              </td>
            </tr>

            <!-- Trust / Security Note -->
            <tr>
              <td style="padding: 0 0 32px 0">
                <table
                  role="presentation"
                  cellpadding="0"
                  cellspacing="0"
                  style="width: 100%"
                >
                  <tr>
                    <td
                      style="
                        vertical-align: top;
                        width: 20px;
                        padding-right: 10px;
                      "
                    >
                      <span style="font-size: 14px; color: #555555"
                        >&#128274;</span
                      >
                    </td>
                    <td
                      style="
                        font-family: 'Inter', Arial, sans-serif;
                        font-size: 11px;
                        color: #555555;
                        line-height: 1.6;
                      "
                    >
                      Este email fue enviado por Pulse en nombre de
                      <strong>{{company.name}}</strong>. Si no esperabas esta
                      invitación, podés ignorar este mensaje de forma segura.
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  padding: 32px 0 0 0;
                  border-top: 1px solid rgba(255, 255, 255, 0.06);
                "
              >
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 12px;
                    color: #888888;
                    line-height: 1.6;
                  "
                >
                  ¿Necesitás ayuda? Respondé este email o contactanos desde la
                  app.
                </p>
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  <a
                    href="{{unsubscribeUrl}}"
                    style="color: #555555; text-decoration: underline"
                    >Desuscribirme</a
                  >
                </p>
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  &copy; 2026 Pulse. Todos los derechos reservados.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
  'onboarding-customer': `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>Tu aventura empieza acá — Pulse</title>
    <link rel="preconnect" href="https://fonts.googleapis.com/" />
    <link rel="preconnect" href="https://fonts.gstatic.com/" crossorigin="" />
    <link
      href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400&display=swap"
      rel="stylesheet"
    />
    <!--[if mso]>
      <style>
        * {
          font-family: Arial, sans-serif !important;
        }
      </style>
    <![endif]-->
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #0c0c0c;
      color: #ffffff;
      font-family: 'Inter', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    "
  >
    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      style="background-color: #0c0c0c"
    >
      <tr>
        <td align="center" style="padding: 24px 16px">
          <table
            role="presentation"
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="max-width: 600px; width: 100%"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 24px 0 32px 0">
                <img
                  src="https://landing.thepulseapp.com.ar/logo.svg"
                  alt="Pulse"
                  width="116"
                  style="display: block; width: 116px; height: auto"
                />
              </td>
            </tr>

            <!-- Hero -->
            <tr>
              <td align="center" style="padding: 0 0 32px 0">
                <div
                  style="
                    width: 80px;
                    height: 4px;
                    background: linear-gradient(90deg, #cddc2a, #8fdaff);
                    border-radius: 4px;
                    margin: 0 auto 28px auto;
                  "
                ></div>
                <p
                  style="
                    margin: 0 0 12px 0;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 36px;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: -0.02em;
                    line-height: 1.05;
                  "
                >
                  <span
                    style="
                      background: linear-gradient(90deg, #cddc2a, #8fdaff);
                      -webkit-background-clip: text;
                      -webkit-text-fill-color: transparent;
                      background-clip: text;
                    "
                    >TU AVENTURA</span
                  ><br />
                  <span style="color: #ffffff">EMPIEZA ACÁ</span>
                </p>
              </td>
            </tr>

            <!-- Greeting -->
            <tr>
              <td style="padding: 0 0 24px 0">
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 15px;
                    color: #c4c4c4;
                    line-height: 1.7;
                  "
                >
                  Hola
                  <strong style="color: #ffffff">{{customer.name}}</strong>, ya
                  sos parte de Pulse. Descubrí actividades al aire libre,
                  reservá tu lugar y viví experiencias únicas.
                </p>
              </td>
            </tr>

            <!-- What You Can Do Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 28px 24px">
                      <p
                        style="
                          margin: 0 0 24px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        QUÉ PODÉS HACER
                      </p>

                      <!-- Discover -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                                font-size: 18px;
                              "
                            >
                              &#9968;
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Descubrí actividades
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Trekking, surf, escalada, running, mountain bike y
                              más
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Reserve -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                                font-size: 18px;
                              "
                            >
                              &#128197;
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Reservá tu lugar
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Elegí fecha, horario y pagá online en segundos
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Check-in -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                                font-size: 18px;
                              "
                            >
                              &#9989;
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Llegá y disfrutá
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Check-in con QR, sin papeles ni complicaciones
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Credits Card (conditional — only if user has a ledger) -->
            {{#if ledger}}
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="
                    background-color: #141414;
                    border-radius: 14px;
                    border-left: 3px solid #cddc2a;
                  "
                >
                  <tr>
                    <td style="padding: 24px">
                      <p
                        style="
                          margin: 0 0 4px 0;
                          font-family: 'Inter', Arial, sans-serif;
                          font-size: 12px;
                          font-weight: 600;
                          text-transform: uppercase;
                          letter-spacing: 0.1em;
                          color: #888888;
                        "
                      >
                        Créditos disponibles
                      </p>
                      <p
                        style="
                          margin: 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 40px;
                          font-weight: 800;
                          color: #cddc2a;
                          line-height: 1;
                        "
                      >
                        {{ledger.credits}} créditos
                      </p>
                      <p
                        style="
                          margin: 8px 0 0 0;
                          font-family: 'Inter', Arial, sans-serif;
                          font-size: 13px;
                          color: #c4c4c4;
                        "
                      >
                        de
                        <strong style="color: #ffffff">{{company.name}}</strong>
                        para usar en experiencias
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            {{/if}}

            <!-- CTA -->
            <tr>
              <td align="center" style="padding: 8px 0 40px 0">
                <a
                  href="{{exploreUrl}}"
                  target="_blank"
                  style="
                    display: inline-block;
                    width: 100%;
                    max-width: 400px;
                    background-color: #cddc2a;
                    color: #0c0c0c;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 16px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    text-decoration: none;
                    text-align: center;
                    padding: 16px 32px;
                    border-radius: 48px;
                  "
                >
                  EXPLORAR ACTIVIDADES
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  padding: 32px 0 0 0;
                  border-top: 1px solid rgba(255, 255, 255, 0.06);
                "
              >
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 12px;
                    color: #888888;
                    line-height: 1.6;
                  "
                >
                  ¿Necesitás ayuda? Respondé este email o contactanos desde la
                  app.
                </p>
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  <a
                    href="{{unsubscribeUrl}}"
                    style="color: #555555; text-decoration: underline"
                    >Desuscribirme</a
                  >
                </p>
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  &copy; 2026 Pulse. Todos los derechos reservados.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
  'onboarding-employer': `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>Bienvenido a Pulse MOVE</title>
    <link rel="preconnect" href="https://fonts.googleapis.com/" />
    <link rel="preconnect" href="https://fonts.gstatic.com/" crossorigin="" />
    <link
      href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400&display=swap"
      rel="stylesheet"
    />
    <!--[if mso]>
      <style>
        * {
          font-family: Arial, sans-serif !important;
        }
      </style>
    <![endif]-->
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #0c0c0c;
      color: #ffffff;
      font-family: 'Inter', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    "
  >
    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      style="background-color: #0c0c0c"
    >
      <tr>
        <td align="center" style="padding: 24px 16px">
          <table
            role="presentation"
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="max-width: 600px; width: 100%"
          >
            <!-- Header with MOVE badge -->
            <tr>
              <td style="padding: 24px 0 32px 0">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="vertical-align: middle; padding-right: 10px">
                      <img
                        src="https://landing.thepulseapp.com.ar/logo.svg"
                        alt="Pulse"
                        width="116"
                        style="display: block; width: 116px; height: auto"
                      />
                    </td>
                    <td style="vertical-align: middle">
                      <span
                        style="
                          display: inline-block;
                          background-color: rgba(143, 218, 255, 0.12);
                          border-radius: 6px;
                          padding: 3px 10px;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 13px;
                          font-weight: 700;
                          color: #8fdaff;
                          text-transform: uppercase;
                          letter-spacing: 0.08em;
                        "
                        >MOVE</span
                      >
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Hero -->
            <tr>
              <td align="center" style="padding: 0 0 32px 0">
                <div
                  style="
                    width: 120px;
                    height: 4px;
                    background: linear-gradient(
                      90deg,
                      transparent,
                      #8fdaff,
                      transparent
                    );
                    border-radius: 4px;
                    margin: 0 auto 28px auto;
                  "
                ></div>
                <p
                  style="
                    margin: 0 0 12px 0;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 34px;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: -0.02em;
                    color: #ffffff;
                    line-height: 1.05;
                  "
                >
                  TU EMPRESA YA ESTÁ<br />
                  <span style="color: #8fdaff">EN PULSE MOVE</span>
                </p>
              </td>
            </tr>

            <!-- Greeting -->
            <tr>
              <td style="padding: 0 0 24px 0">
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 15px;
                    color: #c4c4c4;
                    line-height: 1.7;
                  "
                >
                  Hola
                  <strong style="color: #ffffff"
                    >{{employer.contactName}}</strong
                  >, la cuenta de
                  <strong style="color: #ffffff">{{company.name}}</strong> fue
                  activada exitosamente en Pulse MOVE.
                </p>
              </td>
            </tr>

            <!-- Benefits Recap Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 28px 24px">
                      <p
                        style="
                          margin: 0 0 24px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        LO QUE TU EMPRESA OBTIENE
                      </p>

                      <!-- Benefit 1 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 18px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                                font-size: 18px;
                              "
                            >
                              &#9878;
                            </div>
                          </td>
                          <td
                            style="vertical-align: middle; padding-left: 12px"
                          >
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                color: #ffffff;
                                line-height: 1.5;
                              "
                            >
                              <strong>Beneficio no remunerativo</strong>
                              <span style="color: #c4c4c4">
                                — Art. 103 bis LCT</span
                              >
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Benefit 2 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 18px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                                font-size: 18px;
                              "
                            >
                              &#128200;
                            </div>
                          </td>
                          <td
                            style="vertical-align: middle; padding-left: 12px"
                          >
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                color: #ffffff;
                                line-height: 1.5;
                              "
                            >
                              <strong>0% cargas sociales</strong>
                              <span style="color: #c4c4c4">
                                — 100% deducible de Ganancias</span
                              >
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Benefit 3 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 40px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 10px;
                                text-align: center;
                                line-height: 36px;
                                font-size: 18px;
                              "
                            >
                              &#128260;
                            </div>
                          </td>
                          <td
                            style="vertical-align: middle; padding-left: 12px"
                          >
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                color: #ffffff;
                                line-height: 1.5;
                              "
                            >
                              <strong>Créditos recuperables</strong>
                              <span style="color: #c4c4c4">
                                — lo que no se usa, vuelve</span
                              >
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Next Steps Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 28px 24px">
                      <p
                        style="
                          margin: 0 0 24px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        PRÓXIMOS PASOS
                      </p>

                      <!-- Step 1 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 36px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #0c0c0c;
                              "
                            >
                              01
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Cargá créditos
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Definí el presupuesto mensual por colaborador
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Step 2 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.15);
                                border: 2px solid #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 32px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #cddc2a;
                              "
                            >
                              02
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Invitá a tu equipo
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Sumá empleados con su email corporativo
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Step 3 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.15);
                                border: 2px solid #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 32px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #cddc2a;
                              "
                            >
                              03
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Monitoreá el uso
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Seguí la actividad desde el dashboard de RRHH
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA -->
            <tr>
              <td align="center" style="padding: 8px 0 40px 0">
                <a
                  href="{{moveDashboardUrl}}"
                  target="_blank"
                  style="
                    display: inline-block;
                    width: 100%;
                    max-width: 400px;
                    background-color: #cddc2a;
                    color: #0c0c0c;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 16px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    text-decoration: none;
                    text-align: center;
                    padding: 16px 32px;
                    border-radius: 48px;
                  "
                >
                  ACCEDER AL DASHBOARD MOVE
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  padding: 32px 0 0 0;
                  border-top: 1px solid rgba(255, 255, 255, 0.06);
                "
              >
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 12px;
                    color: #888888;
                    line-height: 1.6;
                  "
                >
                  ¿Necesitás ayuda con la implementación? Respondé este email o
                  agendá una llamada con nuestro equipo.
                </p>
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  <a
                    href="{{unsubscribeUrl}}"
                    style="color: #555555; text-decoration: underline"
                    >Desuscribirme</a
                  >
                </p>
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  &copy; 2026 Pulse. Todos los derechos reservados.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
  'onboarding-organizer': `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>Bienvenido a Pulse — Organizador</title>
    <link rel="preconnect" href="https://fonts.googleapis.com/" />
    <link rel="preconnect" href="https://fonts.gstatic.com/" crossorigin="" />
    <link
      href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400&display=swap"
      rel="stylesheet"
    />
    <!--[if mso]>
      <style>
        * {
          font-family: Arial, sans-serif !important;
        }
      </style>
    <![endif]-->
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #0c0c0c;
      color: #ffffff;
      font-family: 'Inter', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    "
  >
    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      style="background-color: #0c0c0c"
    >
      <tr>
        <td align="center" style="padding: 24px 16px">
          <table
            role="presentation"
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="max-width: 600px; width: 100%"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 24px 0 32px 0">
                <img
                  src="https://landing.thepulseapp.com.ar/logo.svg"
                  alt="Pulse"
                  width="116"
                  style="display: block; width: 116px; height: auto"
                />
              </td>
            </tr>

            <!-- Hero -->
            <tr>
              <td align="center" style="padding: 0 0 32px 0">
                <div
                  style="
                    width: 80px;
                    height: 4px;
                    background: linear-gradient(
                      90deg,
                      transparent,
                      #cddc2a,
                      transparent
                    );
                    border-radius: 4px;
                    margin: 0 auto 28px auto;
                  "
                ></div>
                <p
                  style="
                    margin: 0 0 12px 0;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 36px;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: -0.02em;
                    color: #ffffff;
                    line-height: 1.05;
                  "
                >
                  BIENVENIDO<br />
                  <span style="color: #cddc2a">A PULSE</span>
                </p>
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 15px;
                    color: #c4c4c4;
                    line-height: 1.6;
                  "
                >
                  Tu plataforma para organizar aventuras está lista
                </p>
              </td>
            </tr>

            <!-- Greeting -->
            <tr>
              <td style="padding: 0 0 24px 0">
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 15px;
                    color: #c4c4c4;
                    line-height: 1.7;
                  "
                >
                  Hola
                  <strong style="color: #ffffff">{{organizer.name}}</strong>, tu
                  cuenta de organizador fue creada exitosamente. Ya podés
                  empezar a publicar actividades y recibir reservas.
                </p>
              </td>
            </tr>

            <!-- 3 Steps Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 28px 24px">
                      <p
                        style="
                          margin: 0 0 24px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        TUS PRÓXIMOS PASOS
                      </p>

                      <!-- Step 1 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 36px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #0c0c0c;
                              "
                            >
                              01
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Completá tu perfil
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Agregá tu logo, datos de contacto y métodos de
                              pago
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Step 2 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 20px; width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.15);
                                border: 2px solid #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 32px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #cddc2a;
                              "
                            >
                              02
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Creá tu primera actividad
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Título, fotos, horarios, precios y cupos — todo en
                              minutos
                            </p>
                          </td>
                        </tr>
                      </table>

                      <!-- Step 3 -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: top; width: 44px">
                            <div
                              style="
                                width: 36px;
                                height: 36px;
                                background-color: rgba(205, 220, 42, 0.15);
                                border: 2px solid #cddc2a;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 32px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 16px;
                                font-weight: 800;
                                color: #cddc2a;
                              "
                            >
                              03
                            </div>
                          </td>
                          <td style="vertical-align: top; padding-left: 12px">
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 14px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              Compartí y vendé
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #c4c4c4;
                                line-height: 1.5;
                              "
                            >
                              Publicá el link y empezá a recibir reservas
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Stats Teaser Card -->
            <tr>
              <td style="padding: 0 0 24px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 24px">
                      <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                      >
                        <tr>
                          <td align="center" style="width: 33%">
                            <p
                              style="
                                margin: 0;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 28px;
                                font-weight: 800;
                                color: #ffffff;
                              "
                            >
                              0
                            </p>
                            <p
                              style="
                                margin: 4px 0 0 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 11px;
                                color: #888888;
                                text-transform: uppercase;
                                letter-spacing: 0.08em;
                              "
                            >
                              Actividades
                            </p>
                          </td>
                          <td align="center" style="width: 33%">
                            <p
                              style="
                                margin: 0;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 28px;
                                font-weight: 800;
                                color: #ffffff;
                              "
                            >
                              0
                            </p>
                            <p
                              style="
                                margin: 4px 0 0 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 11px;
                                color: #888888;
                                text-transform: uppercase;
                                letter-spacing: 0.08em;
                              "
                            >
                              Órdenes
                            </p>
                          </td>
                          <td align="center" style="width: 33%">
                            <p
                              style="
                                margin: 0;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 28px;
                                font-weight: 800;
                                color: #ffffff;
                              "
                            >
                              $0
                            </p>
                            <p
                              style="
                                margin: 4px 0 0 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 11px;
                                color: #888888;
                                text-transform: uppercase;
                                letter-spacing: 0.08em;
                              "
                            >
                              Revenue
                            </p>
                          </td>
                        </tr>
                      </table>
                      <p
                        style="
                          margin: 16px 0 0 0;
                          text-align: center;
                          font-family: 'Inter', Arial, sans-serif;
                          font-size: 13px;
                          color: #cddc2a;
                          font-weight: 600;
                        "
                      >
                        Empezá a llenar estos números &#8594;
                      </p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA -->
            <tr>
              <td align="center" style="padding: 0 0 40px 0">
                <a
                  href="{{dashboardUrl}}"
                  target="_blank"
                  style="
                    display: inline-block;
                    width: 100%;
                    max-width: 400px;
                    background-color: #cddc2a;
                    color: #0c0c0c;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 16px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    text-decoration: none;
                    text-align: center;
                    padding: 16px 32px;
                    border-radius: 48px;
                  "
                >
                  IR A MI DASHBOARD
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  padding: 32px 0 0 0;
                  border-top: 1px solid rgba(255, 255, 255, 0.06);
                "
              >
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 12px;
                    color: #888888;
                    line-height: 1.6;
                  "
                >
                  ¿Necesitás ayuda? Respondé este email o contactanos desde la
                  app.
                </p>
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  <a
                    href="{{unsubscribeUrl}}"
                    style="color: #555555; text-decoration: underline"
                    >Desuscribirme</a
                  >
                </p>
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  &copy; 2026 Pulse. Todos los derechos reservados.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
  'organizer-sale-notification': `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>Nueva venta — Pulse</title>
    <link rel="preconnect" href="https://fonts.googleapis.com/" />
    <link rel="preconnect" href="https://fonts.gstatic.com/" crossorigin="" />
    <link
      href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400&display=swap"
      rel="stylesheet"
    />
    <!--[if mso]>
      <style>
        * {
          font-family: Arial, sans-serif !important;
        }
      </style>
    <![endif]-->
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #0c0c0c;
      color: #ffffff;
      font-family: 'Inter', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    "
  >
    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      style="background-color: #0c0c0c"
    >
      <tr>
        <td align="center" style="padding: 24px 16px">
          <table
            role="presentation"
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="max-width: 600px; width: 100%"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 24px 0 32px 0">
                <img
                  src="https://landing.thepulseapp.com.ar/logo.svg"
                  alt="Pulse"
                  width="116"
                  style="display: block; width: 116px; height: auto"
                />
              </td>
            </tr>

            <!-- Alert Badge — Orange (this is an alert/urgency use case) -->
            <tr>
              <td align="center" style="padding: 0 0 16px 0">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td
                      style="
                        background-color: rgba(242, 105, 34, 0.12);
                        border-radius: 48px;
                        padding: 10px 24px;
                      "
                    >
                      <span
                        style="
                          font-family: 'Inter', Arial, sans-serif;
                          font-size: 13px;
                          font-weight: 700;
                          color: #f26922;
                          text-transform: uppercase;
                          letter-spacing: 0.08em;
                        "
                      >
                        &#128176; NUEVA VENTA
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Heading -->
            <tr>
              <td align="center" style="padding: 0 0 32px 0">
                <p
                  style="
                    margin: 0;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 28px;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: -0.02em;
                    color: #ffffff;
                    line-height: 1.1;
                  "
                >
                  TENÉS UNA NUEVA RESERVA EN<br />
                  <span style="color: #cddc2a">{{activity.title}}</span>
                </p>
              </td>
            </tr>

            <!-- Buyer Info -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 20px 24px">
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="width: 100%"
                      >
                        <tr>
                          <td style="vertical-align: middle; width: 44px">
                            <!-- Avatar placeholder -->
                            <div
                              style="
                                width: 40px;
                                height: 40px;
                                background-color: #201f1f;
                                border-radius: 50%;
                                text-align: center;
                                line-height: 40px;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 18px;
                                font-weight: 700;
                                color: #cddc2a;
                              "
                            >
                              {{buyer.initial}}
                            </div>
                          </td>
                          <td
                            style="vertical-align: middle; padding-left: 14px"
                          >
                            <p
                              style="
                                margin: 0 0 2px 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 15px;
                                font-weight: 700;
                                color: #ffffff;
                              "
                            >
                              {{buyer.name}}
                            </p>
                            <p
                              style="
                                margin: 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 13px;
                                color: #888888;
                              "
                            >
                              {{buyer.email}}
                            </p>
                          </td>
                          <td align="right" style="vertical-align: middle">
                            <!-- Status Badge -->
                            {{#if order.isApproved}}
                            <span
                              style="
                                display: inline-block;
                                background-color: rgba(205, 220, 42, 0.12);
                                border-radius: 8px;
                                padding: 5px 12px;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 11px;
                                font-weight: 700;
                                color: #cddc2a;
                                text-transform: uppercase;
                                letter-spacing: 0.06em;
                              "
                            >
                              Aprobado
                            </span>
                            {{else}}
                            <span
                              style="
                                display: inline-block;
                                background-color: rgba(242, 105, 34, 0.12);
                                border-radius: 8px;
                                padding: 5px 12px;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 11px;
                                font-weight: 700;
                                color: #f26922;
                                text-transform: uppercase;
                                letter-spacing: 0.06em;
                              "
                            >
                              Pendiente
                            </span>
                            {{/if}}
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Sale Summary Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 24px">
                      <p
                        style="
                          margin: 0 0 20px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        DETALLE DE LA VENTA
                      </p>

                      <!-- Line Items -->
                      {{#each order.items}}
                      <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 6px"
                      >
                        <tr>
                          <td
                            style="
                              font-family: 'Inter', Arial, sans-serif;
                              font-size: 14px;
                              color: #c4c4c4;
                              padding: 5px 0;
                            "
                          >
                            {{this.sellable.name}} x{{this.quantity}}
                          </td>
                          <td
                            align="right"
                            style="
                              font-family: 'DM Mono', monospace;
                              font-size: 14px;
                              color: #ffffff;
                              padding: 5px 0;
                            "
                          >
                            \${{this.totalPrice}}
                          </td>
                        </tr>
                      </table>
                      {{/each}}

                      <!-- Divider -->
                      <div
                        style="
                          height: 1px;
                          background-color: rgba(255, 255, 255, 0.08);
                          margin: 14px 0;
                        "
                      ></div>

                      <!-- Total -->
                      <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                      >
                        <tr>
                          <td
                            style="
                              font-family:
                                'Barlow Condensed', Impact, sans-serif;
                              font-size: 18px;
                              font-weight: 700;
                              text-transform: uppercase;
                              color: #ffffff;
                              padding: 4px 0;
                            "
                          >
                            TOTAL
                          </td>
                          <td
                            align="right"
                            style="
                              font-family:
                                'Barlow Condensed', Impact, sans-serif;
                              font-size: 24px;
                              font-weight: 800;
                              color: #cddc2a;
                              padding: 4px 0;
                            "
                          >
                            \${{order.total}}
                          </td>
                        </tr>
                      </table>

                      <!-- Payment Method -->
                      <div style="margin-top: 14px">
                        <span
                          style="
                            display: inline-block;
                            background-color: #201f1f;
                            border-radius: 8px;
                            padding: 6px 14px;
                            font-family: 'Inter', Arial, sans-serif;
                            font-size: 12px;
                            font-weight: 600;
                            color: #c4c4c4;
                          "
                        >
                          {{order.paymentMethod}}
                        </span>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Activity Stats Row -->
            <tr>
              <td style="padding: 0 0 24px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 20px 24px">
                      <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                      >
                        <tr>
                          <td align="center" style="width: 33%">
                            <p
                              style="
                                margin: 0;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 24px;
                                font-weight: 800;
                                color: #8fdaff;
                              "
                            >
                              {{activity.soldCount}}
                            </p>
                            <p
                              style="
                                margin: 4px 0 0 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 10px;
                                color: #888888;
                                text-transform: uppercase;
                                letter-spacing: 0.08em;
                              "
                            >
                              Vendidos
                            </p>
                          </td>
                          <td align="center" style="width: 33%">
                            <p
                              style="
                                margin: 0;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 24px;
                                font-weight: 800;
                                color: #8fdaff;
                              "
                            >
                              {{activity.remainingSlots}}
                            </p>
                            <p
                              style="
                                margin: 4px 0 0 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 10px;
                                color: #888888;
                                text-transform: uppercase;
                                letter-spacing: 0.08em;
                              "
                            >
                              Cupos restantes
                            </p>
                          </td>
                          <td align="center" style="width: 33%">
                            <p
                              style="
                                margin: 0;
                                font-family:
                                  'Barlow Condensed', Impact, sans-serif;
                                font-size: 24px;
                                font-weight: 800;
                                color: #8fdaff;
                              "
                            >
                              \${{activity.totalRevenue}}
                            </p>
                            <p
                              style="
                                margin: 4px 0 0 0;
                                font-family: 'Inter', Arial, sans-serif;
                                font-size: 10px;
                                color: #888888;
                                text-transform: uppercase;
                                letter-spacing: 0.08em;
                              "
                            >
                              Recaudado
                            </p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA -->
            <tr>
              <td align="center" style="padding: 0 0 40px 0">
                <a
                  href="{{orderDetailUrl}}"
                  target="_blank"
                  style="
                    display: inline-block;
                    width: 100%;
                    max-width: 400px;
                    background-color: #cddc2a;
                    color: #0c0c0c;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 16px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    text-decoration: none;
                    text-align: center;
                    padding: 16px 32px;
                    border-radius: 48px;
                  "
                >
                  VER ORDEN EN DETALLE
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  padding: 32px 0 0 0;
                  border-top: 1px solid rgba(255, 255, 255, 0.06);
                "
              >
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 12px;
                    color: #888888;
                    line-height: 1.6;
                  "
                >
                  ¿Necesitás ayuda? Respondé este email o contactanos desde la
                  app.
                </p>
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  <a
                    href="{{unsubscribeUrl}}"
                    style="color: #555555; text-decoration: underline"
                    >Configurar notificaciones</a
                  >
                </p>
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  &copy; 2026 Pulse. Todos los derechos reservados.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
  'purchase-confirmation': `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="X-UA-Compatible" content="IE=edge" />
    <title>Compra Confirmada — Pulse</title>
    <link rel="preconnect" href="https://fonts.googleapis.com/" />
    <link rel="preconnect" href="https://fonts.gstatic.com/" crossorigin="" />
    <link
      href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=Inter:wght@400;500;600;700&family=DM+Mono:wght@400&display=swap"
      rel="stylesheet"
    />
    <!--[if mso]>
      <style>
        * {
          font-family: Arial, sans-serif !important;
        }
      </style>
    <![endif]-->
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #0c0c0c;
      color: #ffffff;
      font-family: 'Inter', Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
    "
  >
    <!-- Wrapper -->
    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      style="background-color: #0c0c0c"
    >
      <tr>
        <td align="center" style="padding: 24px 16px">
          <!-- Email Container -->
          <table
            role="presentation"
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="max-width: 600px; width: 100%"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 24px 0 32px 0">
                <img
                  src="https://landing.thepulseapp.com.ar/logo.svg"
                  alt="Pulse"
                  width="116"
                  style="display: block; width: 116px; height: auto"
                />
              </td>
            </tr>

            <!-- Hero Banner -->
            <tr>
              <td style="padding: 0 0 24px 0">
                <div
                  style="
                    position: relative;
                    border-radius: 14px;
                    overflow: hidden;
                    background-color: #141414;
                  "
                >
                  <!-- Activity Banner Placeholder -->
                  <div
                    style="
                      width: 100%;
                      height: 260px;
                      background: linear-gradient(
                        135deg,
                        #1c1b1b 0%,
                        #201f1f 100%
                      );
                      display: flex;
                      align-items: center;
                      justify-content: center;
                    "
                  >
                    <img
                      src="{{activity.bannerUrl}}"
                      alt="{{activity.title}}"
                      width="600"
                      style="
                        width: 100%;
                        height: 260px;
                        object-fit: cover;
                        display: block;
                      "
                    />
                  </div>
                  <!-- Activity name overlay -->
                  <div
                    style="
                      padding: 20px 24px;
                      background: linear-gradient(
                        0deg,
                        #141414 60%,
                        transparent 100%
                      );
                    "
                  >
                    <p
                      style="
                        margin: 0;
                        font-family: 'Barlow Condensed', Impact, sans-serif;
                        font-size: 28px;
                        font-weight: 800;
                        text-transform: uppercase;
                        letter-spacing: -0.02em;
                        color: #ffffff;
                        line-height: 1.1;
                      "
                    >
                      {{activity.title}}
                    </p>
                    <p
                      style="
                        margin: 6px 0 0 0;
                        font-family: 'Inter', Arial, sans-serif;
                        font-size: 13px;
                        color: #c4c4c4;
                      "
                    >
                      {{activity.date}} · {{activity.locationName}}
                    </p>
                  </div>
                </div>
              </td>
            </tr>

            <!-- Confirmation Badge -->
            <tr>
              <td align="center" style="padding: 0 0 8px 0">
                <table role="presentation" cellpadding="0" cellspacing="0">
                  <tr>
                    <td
                      style="
                        background-color: rgba(205, 220, 42, 0.12);
                        border-radius: 48px;
                        padding: 10px 24px;
                      "
                    >
                      <span
                        style="
                          font-family: 'Inter', Arial, sans-serif;
                          font-size: 13px;
                          font-weight: 700;
                          color: #cddc2a;
                          text-transform: uppercase;
                          letter-spacing: 0.08em;
                        "
                      >
                        &#10003; COMPRA CONFIRMADA
                      </span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding: 0 0 32px 0">
                <p
                  style="
                    margin: 0;
                    font-family: 'DM Mono', monospace;
                    font-size: 12px;
                    color: #888888;
                    letter-spacing: 0.05em;
                  "
                >
                  Ref: #{{order.externalReference}}
                </p>
              </td>
            </tr>

            <!-- Order Summary Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 24px">
                      <p
                        style="
                          margin: 0 0 20px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        RESUMEN DE TU COMPRA
                      </p>

                      <!-- Line Items -->
                      {{#each order.items}}
                      <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 8px"
                      >
                        <tr>
                          <td
                            style="
                              font-family: 'Inter', Arial, sans-serif;
                              font-size: 14px;
                              color: #c4c4c4;
                              padding: 6px 0;
                            "
                          >
                            {{this.sellable.name}} x{{this.quantity}}
                          </td>
                          <td
                            align="right"
                            style="
                              font-family: 'DM Mono', monospace;
                              font-size: 14px;
                              color: #ffffff;
                              padding: 6px 0;
                            "
                          >
                            \${{this.totalPrice}}
                          </td>
                        </tr>
                      </table>
                      {{/each}}

                      <!-- Divider -->
                      <div
                        style="
                          height: 1px;
                          background-color: rgba(255, 255, 255, 0.08);
                          margin: 16px 0;
                        "
                      ></div>

                      <!-- Subtotal -->
                      <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                      >
                        <tr>
                          <td
                            style="
                              font-family: 'Inter', Arial, sans-serif;
                              font-size: 13px;
                              color: #888888;
                              padding: 4px 0;
                            "
                          >
                            Subtotal
                          </td>
                          <td
                            align="right"
                            style="
                              font-family: 'DM Mono', monospace;
                              font-size: 13px;
                              color: #c4c4c4;
                              padding: 4px 0;
                            "
                          >
                            \${{order.subtotal}}
                          </td>
                        </tr>
                        <tr>
                          <td
                            style="
                              font-family: 'Inter', Arial, sans-serif;
                              font-size: 13px;
                              color: #888888;
                              padding: 4px 0;
                            "
                          >
                            Servicio
                          </td>
                          <td
                            align="right"
                            style="
                              font-family: 'DM Mono', monospace;
                              font-size: 13px;
                              color: #c4c4c4;
                              padding: 4px 0;
                            "
                          >
                            \${{order.service}}
                          </td>
                        </tr>
                      </table>

                      <!-- Divider -->
                      <div
                        style="
                          height: 1px;
                          background-color: rgba(255, 255, 255, 0.08);
                          margin: 12px 0;
                        "
                      ></div>

                      <!-- Total -->
                      <table
                        role="presentation"
                        width="100%"
                        cellpadding="0"
                        cellspacing="0"
                      >
                        <tr>
                          <td
                            style="
                              font-family:
                                'Barlow Condensed', Impact, sans-serif;
                              font-size: 18px;
                              font-weight: 700;
                              text-transform: uppercase;
                              color: #ffffff;
                              padding: 4px 0;
                            "
                          >
                            TOTAL
                          </td>
                          <td
                            align="right"
                            style="
                              font-family:
                                'Barlow Condensed', Impact, sans-serif;
                              font-size: 24px;
                              font-weight: 800;
                              color: #cddc2a;
                              padding: 4px 0;
                            "
                          >
                            \${{order.total}}
                          </td>
                        </tr>
                      </table>

                      <!-- Payment Method -->
                      <div style="margin-top: 16px">
                        <span
                          style="
                            display: inline-block;
                            background-color: #201f1f;
                            border-radius: 8px;
                            padding: 6px 14px;
                            font-family: 'Inter', Arial, sans-serif;
                            font-size: 12px;
                            font-weight: 600;
                            color: #c4c4c4;
                          "
                        >
                          {{order.paymentMethod}}
                        </span>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Activity Details Card -->
            <tr>
              <td style="padding: 0 0 16px 0">
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  style="background-color: #141414; border-radius: 14px"
                >
                  <tr>
                    <td style="padding: 24px">
                      <p
                        style="
                          margin: 0 0 20px 0;
                          font-family: 'Barlow Condensed', Impact, sans-serif;
                          font-size: 18px;
                          font-weight: 700;
                          text-transform: uppercase;
                          letter-spacing: 0.05em;
                          color: #ffffff;
                        "
                      >
                        DETALLES DE LA ACTIVIDAD
                      </p>

                      <!-- Date -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 14px"
                      >
                        <tr>
                          <td style="vertical-align: top; padding-right: 12px">
                            <span style="font-size: 16px; color: #8fdaff"
                              >&#128197;</span
                            >
                          </td>
                          <td
                            style="
                              font-family: 'Inter', Arial, sans-serif;
                              font-size: 14px;
                              color: #c4c4c4;
                              line-height: 1.5;
                            "
                          >
                            {{activity.formattedDate}} · {{activity.timeRange}}
                          </td>
                        </tr>
                      </table>

                      <!-- Location -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 14px"
                      >
                        <tr>
                          <td style="vertical-align: top; padding-right: 12px">
                            <span style="font-size: 16px; color: #8fdaff"
                              >&#128205;</span
                            >
                          </td>
                          <td
                            style="
                              font-family: 'Inter', Arial, sans-serif;
                              font-size: 14px;
                              color: #c4c4c4;
                              line-height: 1.5;
                            "
                          >
                            {{activity.locationName}}
                          </td>
                        </tr>
                      </table>

                      <!-- Participants -->
                      <table
                        role="presentation"
                        cellpadding="0"
                        cellspacing="0"
                        style="margin-bottom: 14px"
                      >
                        <tr>
                          <td style="vertical-align: top; padding-right: 12px">
                            <span style="font-size: 16px; color: #8fdaff"
                              >&#128101;</span
                            >
                          </td>
                          <td
                            style="
                              font-family: 'Inter', Arial, sans-serif;
                              font-size: 14px;
                              color: #c4c4c4;
                              line-height: 1.5;
                            "
                          >
                            {{order.totalParticipants}}
                            participante{{order.pluralSuffix}}
                          </td>
                        </tr>
                      </table>

                      <!-- Check-in note -->
                      <div
                        style="
                          margin-top: 8px;
                          padding: 12px 16px;
                          background-color: #201f1f;
                          border-radius: 10px;
                        "
                      >
                        <p
                          style="
                            margin: 0;
                            font-family: 'Inter', Arial, sans-serif;
                            font-size: 12px;
                            color: #888888;
                            line-height: 1.6;
                          "
                        >
                          Mostrá tu orden desde Pulse en el punto de encuentro
                          para el check-in. Llegá 15 minutos antes del horario
                          de inicio.
                        </p>
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- CTA Button -->
            <tr>
              <td align="center" style="padding: 0 0 40px 0">
                <a
                  href="{{dashboardOrderUrl}}"
                  target="_blank"
                  style="
                    display: inline-block;
                    width: 100%;
                    max-width: 400px;
                    background-color: #cddc2a;
                    color: #0c0c0c;
                    font-family: 'Barlow Condensed', Impact, sans-serif;
                    font-size: 16px;
                    font-weight: 700;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    text-decoration: none;
                    text-align: center;
                    padding: 16px 32px;
                    border-radius: 48px;
                  "
                >
                  VER MI ORDEN EN PULSE
                </a>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  padding: 32px 0 0 0;
                  border-top: 1px solid rgba(255, 255, 255, 0.06);
                "
              >
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 12px;
                    color: #888888;
                    line-height: 1.6;
                  "
                >
                  ¿Necesitás ayuda? Respondé este email o contactanos desde la
                  app.
                </p>
                <p
                  style="
                    margin: 0 0 8px 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  <a
                    href="{{unsubscribeUrl}}"
                    style="color: #555555; text-decoration: underline"
                    >Desuscribirme</a
                  >
                </p>
                <p
                  style="
                    margin: 0;
                    font-family: 'Inter', Arial, sans-serif;
                    font-size: 11px;
                    color: #555555;
                  "
                >
                  &copy; 2026 Pulse. Todos los derechos reservados.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`,
};

export function getEmailTemplateSource(templateId: string): string | undefined {
  return emailTemplateSources[templateId];
}
