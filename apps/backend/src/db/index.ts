import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { appConfig } from '../config.js';
import * as schema from './schema.js';

// Create postgres connection
const queryClient = postgres(appConfig.databaseUrl);

// Create drizzle instance with schema
export const db = drizzle(queryClient, { schema });

// Export schema for convenience
export { schema };

// Export type for the database instance
export type Database = typeof db;
