const fs = require('node:fs');
const path = require('node:path');

const templatesDir = path.resolve(
  __dirname,
  '..',
  'src',
  'infrastructure',
  'email',
  'templates',
);
const outputPath = path.resolve(
  __dirname,
  '..',
  'src',
  'infrastructure',
  'email',
  'email-template-sources.generated.ts',
);

const templateFiles = fs
  .readdirSync(templatesDir)
  .filter((file) => file.endsWith('.html'))
  .sort();

const entries = templateFiles.map((file) => {
  const templateId = file.replace(/\.html$/, '');
  const templateSource = fs
    .readFileSync(path.join(templatesDir, file), 'utf8')
    .replaceAll('`', '\\`')
    .replaceAll('${', '\\${');

  return `  '${templateId}': \`${templateSource}\`,`;
});

const fileContents = `export const emailTemplateSources: Record<string, string> = {\n${entries.join(
  '\n',
)}\n};\n\nexport function getEmailTemplateSource(templateId: string): string | undefined {\n  return emailTemplateSources[templateId];\n}\n`;

fs.writeFileSync(outputPath, fileContents);
