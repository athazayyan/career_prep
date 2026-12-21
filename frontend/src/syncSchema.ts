/* Shared by client (src/sync.ts) and server (server/routes.ts).
   Each top-level slice of AppState is stored in Postgres as rows of (ns, key, value). */

/** Arrays of objects with a string `id`: one row per item, key = item id. */
export const ARRAY_NS = ['attempts', 'ieltsScores', 'bookmarks', 'tasks', 'sessions', 'applications', 'journal'] as const

/** Records: one row per entry, key = record key. */
export const MAP_NS = ['checks', 'srs', 'notes', 'texts', 'docs', 'weekly', 'lcLog', 'mastery', 'sourceChecks', 'mistakes'] as const

/** Scalar slices, stored in ns "meta" with key = slice name. */
export const META_KEYS = ['settings', 'theme'] as const

export const ALL_NS: readonly string[] = [...ARRAY_NS, ...MAP_NS, 'meta']

export interface SyncOp {
  ns: string
  key: string
  value: unknown
  deleted: boolean
}

export interface SyncRow extends SyncOp {
  rev: number
}

export const MAX_VALUE_BYTES = 200_000
export const MAX_OPS_PER_REQUEST = 5_000
