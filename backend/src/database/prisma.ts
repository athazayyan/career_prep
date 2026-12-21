import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../generated/prisma/client.js'

export type Db = PrismaClient
export type Tx = Parameters<Parameters<PrismaClient['$transaction']>[0]>[0]

export function createPrisma(url: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) })
}

/** All writes take this lock so revisions commit in order (the change feed never skips a row). */
export async function writeLock(tx: Tx) {
  await tx.$executeRawUnsafe('SELECT pg_advisory_xact_lock(424242)')
}
