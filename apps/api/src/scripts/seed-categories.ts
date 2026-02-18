import { NestFactory } from '@nestjs/core';
import { AppModule } from '@/app.module';
import { UploadsService } from '@/uploads/uploads.service';
import { CreateCategoryUseCase } from '@/category/application/use-cases/create-category.use-case';
import { UpdateCategoryUseCase } from '@/category/application/use-cases/update-category.use-case';
import { CategoryRepositoryInterface } from '@/category/domain/interfaces/category.repository-interface';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

type SeedCategory = { name: string; filename: string };

const seedCategories: SeedCategory[] = [
  { name: 'Kite', filename: 'kyte.jpg' },
  { name: 'Ciclismo', filename: 'ciclismo.jpg' },
  { name: 'Social Running', filename: 'social running.jpg' },
  { name: 'Trekking', filename: 'trecking.png' },
  { name: 'Yoga', filename: 'yoga.png' },
  { name: 'Cabalgatas', filename: 'cabalgatas.png' },
  { name: 'Surf', filename: 'surf.png' },
  { name: 'Paracaidismo', filename: 'paracaidismo.jpg' },
  { name: 'Running', filename: 'running.jpg' },
  { name: 'Ski', filename: 'ski.png' },
];

function printHelp() {
  // eslint-disable-next-line no-console
  console.log(
    [
      'Seed landing page categories into the database.',
      '',
      'Usage:',
      '  npm run seed:categories',
      '  npm run seed:categories -- --dry-run',
      '  npm run seed:categories -- --force-update',
      '',
      'Options:',
      '  --dry-run        Print what would happen (no DB/upload)',
      '  --force-update   Update existing categories (re-uploads images)',
      '  --only <names>   Comma-separated list of category names',
      '  --help           Show help',
      '',
      'Notes:',
      '  - Reads images from apps/landing/public/activities',
      '  - Uploads to Supabase storage using SUPABASE_* env vars',
    ].join('\n'),
  );
}

function parseArgs(argv: string[]) {
  const dryRun = argv.includes('--dry-run');
  const forceUpdate = argv.includes('--force-update') || argv.includes('--force');
  const help = argv.includes('--help') || argv.includes('-h');

  const onlyIdx = argv.findIndex((a) => a === '--only');
  const onlyRaw = onlyIdx >= 0 ? argv[onlyIdx + 1] : undefined;
  const only =
    onlyRaw && onlyRaw.trim().length > 0
      ? new Set(
          onlyRaw
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        )
      : undefined;

  return { dryRun, forceUpdate, help, only };
}

function guessMime(filename: string) {
  const ext = path.extname(filename).toLowerCase().replace('.', '');
  switch (ext) {
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'webp':
      return 'image/webp';
    case 'gif':
      return 'image/gif';
    case 'avif':
      return 'image/avif';
    default:
      return 'application/octet-stream';
  }
}

async function exists(p: string) {
  try {
    await fs.stat(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const activitiesDir = path.resolve(
    __dirname,
    '../../../landing/public/activities',
  );
  if (!(await exists(activitiesDir))) {
    throw new Error(`Activities folder not found: ${activitiesDir}`);
  }

  const selected = args.only
    ? seedCategories.filter((c) => args.only!.has(c.name))
    : seedCategories;

  if (selected.length === 0) {
    throw new Error('No categories selected. Check --only <names>.');
  }

  for (const category of selected) {
    const filePath = path.join(activitiesDir, category.filename);
    if (!(await exists(filePath))) {
      throw new Error(
        `Image not found for "${category.name}": ${filePath} (filename: ${category.filename})`,
      );
    }
  }

  if (args.dryRun) {
    // eslint-disable-next-line no-console
    console.log(
      [
        '[dry-run] Would seed categories:',
        ...selected.map((c) => `  - ${c.name} (${c.filename})`),
        args.forceUpdate
          ? '[dry-run] Would update existing categories'
          : '[dry-run] Would skip existing categories',
      ].join('\n'),
    );
    return;
  }

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    const uploads = app.get(UploadsService);
    const createCategory = app.get(CreateCategoryUseCase);
    const updateCategory = app.get(UpdateCategoryUseCase);
    const repo = app.get(CategoryRepositoryInterface);

    let created = 0;
    let updated = 0;
    let skipped = 0;

    for (const category of selected) {
      const existing = await repo.findByName(category.name);
      if (existing && !args.forceUpdate) {
        skipped++;
        // eslint-disable-next-line no-console
        console.log(`[skip] ${category.name} (already exists)`);
        continue;
      }

      const filePath = path.join(activitiesDir, category.filename);
      const buffer = await fs.readFile(filePath);
      const mime = guessMime(category.filename);

      const uploaded = await uploads.uploadImage({
        buffer,
        mime,
        filename: category.filename,
        path: 'categories',
      });

      if (existing) {
        await updateCategory.execute(existing.id, {
          name: category.name,
          banner: uploaded.publicUrl,
        });
        updated++;
        // eslint-disable-next-line no-console
        console.log(`[update] ${category.name} -> ${uploaded.publicUrl}`);
      } else {
        await createCategory.execute({
          name: category.name,
          banner: uploaded.publicUrl,
        });
        created++;
        // eslint-disable-next-line no-console
        console.log(`[create] ${category.name} -> ${uploaded.publicUrl}`);
      }
    }

    // eslint-disable-next-line no-console
    console.log(
      `Done. created=${created} updated=${updated} skipped=${skipped}`,
    );
  } finally {
    await app.close();
  }
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});
