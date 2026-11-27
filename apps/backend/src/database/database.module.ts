import { Global, Inject, Module, type OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createDatabase, DATABASE } from './database.js';

const DATABASE_HANDLE = Symbol('DATABASE_HANDLE');

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_HANDLE,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createDatabase({ url: config.get<string>('DATABASE_URL'), pgliteDir: config.get<string>('PGLITE_DIR') }),
    },
    { provide: DATABASE, inject: [DATABASE_HANDLE], useFactory: (handle: Awaited<ReturnType<typeof createDatabase>>) => handle.db },
  ],
  exports: [DATABASE],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DATABASE_HANDLE) private readonly handle: Awaited<ReturnType<typeof createDatabase>>) {}

  async onApplicationShutdown() {
    await this.handle.close();
  }
}
