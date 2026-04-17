import { promises as fs } from 'node:fs';
import path from 'node:path';

import {
  emailTemplatePreviewDefinitions,
  getEmailTemplatePreviewScenario,
} from '@/infrastructure/email/email-template-preview.data';
import { renderEmailTemplate } from '@/infrastructure/email/email-template-renderer';

async function main() {
  const args = process.argv.slice(2);
  const templatesDir = path.resolve(
    __dirname,
    '..',
    'infrastructure',
    'email',
    'templates',
  );
  const outputDir = path.resolve(
    __dirname,
    '..',
    '..',
    'dist',
    'email-previews',
  );

  const availableTemplateIds = await loadAvailableTemplateIds(templatesDir);

  if (args.includes('--list')) {
    availableTemplateIds.forEach((templateId) => console.log(templateId));
    return;
  }

  const selectedTemplateIds =
    args.length > 0
      ? args.filter((arg) => !arg.startsWith('--'))
      : availableTemplateIds;

  validateSelectedTemplates(selectedTemplateIds, availableTemplateIds);

  await fs.mkdir(outputDir, { recursive: true });

  const renderedPreviews = await Promise.all(
    selectedTemplateIds.map(async (templateId) => {
      const templatePath = path.join(templatesDir, `${templateId}.html`);
      const definition = emailTemplatePreviewDefinitions.find(
        (item) => item.id === templateId,
      );

      if (!definition) {
        throw new Error(
          `No hay datos de ejemplo configurados para la plantilla "${templateId}".`,
        );
      }

      const rawTemplate = await fs.readFile(templatePath, 'utf8');
      const renderedScenarioPaths = await Promise.all(
        definition.scenarios.map(async (scenario) => {
          const previewData = getEmailTemplatePreviewScenario(
            templateId,
            scenario.id,
          );

          if (!previewData) {
            throw new Error(
              `No hay datos de ejemplo configurados para ${templateId}/${scenario.id}.`,
            );
          }

          const renderedTemplate = renderEmailTemplate(
            rawTemplate,
            previewData.data,
          );
          const previewFilename =
            definition.scenarios.length === 1
              ? `${templateId}.html`
              : `${templateId}--${scenario.id}.html`;
          const previewPath = path.join(outputDir, previewFilename);

          await fs.writeFile(previewPath, renderedTemplate, 'utf8');

          return {
            scenarioId: scenario.id,
            scenarioLabel: scenario.label,
            previewPath,
          };
        }),
      );

      return {
        templateId,
        title: extractTitle(rawTemplate) ?? definition.title,
        scenarios: renderedScenarioPaths,
      };
    }),
  );

  const indexPath = path.join(outputDir, 'index.html');
  await fs.writeFile(indexPath, buildIndexPage(renderedPreviews), 'utf8');

  console.log(`Generé ${renderedPreviews.length} preview(s) en: ${outputDir}`);
  console.log(`Abrí este archivo para verlas: ${indexPath}`);
}

async function loadAvailableTemplateIds(
  templatesDir: string,
): Promise<string[]> {
  const directoryEntries = await fs.readdir(templatesDir, {
    withFileTypes: true,
  });

  return directoryEntries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => entry.name.replace(/\.html$/, ''))
    .sort();
}

function validateSelectedTemplates(
  selectedTemplateIds: string[],
  availableTemplateIds: string[],
) {
  if (selectedTemplateIds.length === 0) {
    throw new Error(
      'Indicá al menos una plantilla o corré el comando sin argumentos.',
    );
  }

  const invalidTemplateIds = selectedTemplateIds.filter(
    (templateId) => !availableTemplateIds.includes(templateId),
  );

  if (invalidTemplateIds.length === 0) {
    return;
  }

  throw new Error(
    `Plantillas desconocidas: ${invalidTemplateIds.join(', ')}. Disponibles: ${availableTemplateIds.join(', ')}`,
  );
}

function extractTitle(template: string): string | null {
  const titleMatch = template.match(/<title>(.*?)<\/title>/i);
  return titleMatch?.[1]?.trim() ?? null;
}

function buildIndexPage(
  previews: Array<{
    templateId: string;
    title: string;
    scenarios: Array<{
      scenarioId: string;
      scenarioLabel: string;
      previewPath: string;
    }>;
  }>,
): string {
  const linksMarkup = previews
    .map((preview) => {
      const scenarioLinks = preview.scenarios
        .map((scenario) => {
          const filename = path.basename(scenario.previewPath);

          return `
            <a class="scenario-link" href="./${filename}" target="_blank" rel="noreferrer">
              <span>${escapeHtml(scenario.scenarioLabel)}</span>
              <span>Abrir</span>
            </a>
          `;
        })
        .join('');

      return `
        <article class="card">
          <span class="eyebrow">${preview.templateId}</span>
          <strong>${escapeHtml(preview.title)}</strong>
          <div class="scenario-list">${scenarioLinks}</div>
        </article>
      `;
    })
    .join('');

  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Previews de emails</title>
    <style>
      :root {
        color-scheme: dark;
        font-family: Inter, system-ui, sans-serif;
      }
      body {
        margin: 0;
        min-height: 100vh;
        background:
          radial-gradient(circle at top, rgba(143, 218, 255, 0.14), transparent 36%),
          linear-gradient(180deg, #0c0c0c 0%, #121212 100%);
        color: #ffffff;
      }
      main {
        max-width: 960px;
        margin: 0 auto;
        padding: 48px 24px 64px;
      }
      h1 {
        margin: 0 0 8px;
        font-size: 40px;
        line-height: 1;
      }
      p {
        margin: 0 0 32px;
        color: #bdbdbd;
        line-height: 1.6;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 16px;
      }
      .card {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding: 20px;
        border-radius: 18px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.04);
      }
      .eyebrow {
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #8fdaff;
      }
      .card strong {
        font-size: 18px;
      }
      .scenario-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .scenario-link {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.04);
        color: inherit;
        text-decoration: none;
      }
      .scenario-link:hover {
        border-color: rgba(205, 220, 42, 0.45);
        transform: translateY(-1px);
      }
      .scenario-link span:last-child {
        color: #cddc2a;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Previews de emails</h1>
      <p>Estos archivos se generaron con datos de ejemplo para revisar el diseño sin depender de datos reales.</p>
      <section class="grid">${linksMarkup}</section>
    </main>
  </body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Error desconocido';
  console.error(message);
  process.exitCode = 1;
});
