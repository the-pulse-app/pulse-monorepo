#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const apiRoot = path.resolve(__dirname, '..', '..');
const supabaseMigrationsDir = path.join(apiRoot, 'supabase', 'migrations');

const args = process.argv.slice(2);
const labelArgIndex = args.findIndex((arg) => arg === '--label');
const label = labelArgIndex !== -1 ? args[labelArgIndex + 1] : 'schema';
const safeLabel = (label || 'schema')
  .toLowerCase()
  .replace(/[^a-z0-9-_]+/g, '-')
  .replace(/^-+|-+$/g, '') || 'schema';

const tmpSchemaPath = path.join(
  os.tmpdir(),
  `pulse-main-schema-${Date.now()}.prisma`
);

try {
  const mainSchema = execFileSync(
    'git',
    ['show', 'origin/main:apps/api/prisma/schema.prisma'],
    { cwd: apiRoot, encoding: 'utf8' }
  );
  fs.writeFileSync(tmpSchemaPath, mainSchema, 'utf8');
} catch (error) {
  console.error('Failed to read origin/main Prisma schema. Ensure origin/main exists.');
  process.exit(1);
}

let diffSql = '';
try {
  diffSql = execFileSync(
    'npx',
    [
      'prisma',
      'migrate',
      'diff',
      `--from-schema-datamodel`,
      tmpSchemaPath,
      `--to-schema-datamodel`,
      'prisma/schema.prisma',
      '--script',
    ],
    { cwd: apiRoot, encoding: 'utf8' }
  ).trim();
} catch (error) {
  console.error('Prisma migrate diff failed.');
  process.exit(1);
} finally {
  try {
    fs.unlinkSync(tmpSchemaPath);
  } catch {
    // Ignore cleanup errors.
  }
}

if (!diffSql) {
  console.log('No schema changes detected against origin/main.');
  process.exit(0);
}

fs.mkdirSync(supabaseMigrationsDir, { recursive: true });
const timestamp = new Date()
  .toISOString()
  .replace(/[-:TZ.]/g, '')
  .slice(0, 14);
const supabaseFilename = `${timestamp}_${safeLabel}.sql`;
const supabasePath = path.join(supabaseMigrationsDir, supabaseFilename);

fs.writeFileSync(supabasePath, `${diffSql}\n`, 'utf8');

console.log(`Supabase migration written to ${supabasePath}`);
