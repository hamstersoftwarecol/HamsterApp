import { defineConfig } from 'drizzle-kit';

// Genera las migraciones SQL a partir de src/database/schema.ts: pnpm --filter @hamsterapp/backend db:generate
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema.ts',
  out: './drizzle',
});
