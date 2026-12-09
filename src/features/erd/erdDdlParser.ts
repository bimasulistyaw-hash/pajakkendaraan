import erdDocument from '../../../docs/ERD.md?raw'

export type ErdColumnTypeCategory =
  | 'uuid'
  | 'text'
  | 'number'
  | 'boolean'
  | 'date'
  | 'json'
  | 'binary'

export interface ParsedDdlColumnMeta {
  name: string
  type: string
  typeCategory: ErdColumnTypeCategory
  isPk: boolean
  isFk: boolean
  isUk: boolean
  nullable: boolean
  generated: boolean
  references: string | null
  defaultValue: string | null
}

export interface ErdCompanionSql {
  badge: '+TRG' | '+VIEW'
  label: string
  filename: string
  footerNote: string
  sql: string
}

interface ParsedSqlCatalog {
  createTables: Map<string, string>
  tableIndexes: Map<string, string[]>
  tableComments: Map<string, string[]>
  tableTriggers: Map<string, { name: string; fnName: string; sql: string }[]>
  functions: Map<string, string>
  views: Map<string, string>
  singleColUniqueIndexes: Map<string, Set<string>>
}

const RAW_SQL_BLOCK = erdDocument.match(/```sql\s*([\s\S]*?)\s*```/)?.[1]?.trim() ?? ''

/**
 * Splits a PostgreSQL script into top-level executable statements while
 * preserving dollar-quoted PL/pgSQL function bodies ($$ ... $$) and string literals.
 */
function splitSqlStatements(sql: string): string[] {
  const statements: string[] = []
  let current = ''
  let inSingleQuote = false
  let inDollarQuote = false
  let inLineComment = false

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i]
    const next = sql[i + 1] ?? ''

    if (inLineComment) {
      current += ch
      if (ch === '\n') {
        inLineComment = false
      }
      continue
    }

    if (!inSingleQuote && !inDollarQuote && ch === '-' && next === '-') {
      inLineComment = true
      current += '--'
      i++
      continue
    }

    if (!inSingleQuote && ch === '$' && next === '$') {
      inDollarQuote = !inDollarQuote
      current += '$$'
      i++
      continue
    }

    if (!inDollarQuote && ch === "'") {
      current += ch
      if (inSingleQuote && next === "'") {
        current += "'"
        i++
      } else {
        inSingleQuote = !inSingleQuote
      }
      continue
    }

    current += ch

    if (!inSingleQuote && !inDollarQuote && ch === ';') {
      const cleaned = stripLeadingCommentBlock(current).trim()
      if (cleaned) {
        statements.push(cleaned)
      }
      current = ''
    }
  }

  return statements
}

function stripLeadingCommentBlock(stmt: string): string {
  const lines = stmt.split(/\r?\n/)
  let idx = 0
  while (idx < lines.length) {
    const trimmed = lines[idx].trim()
    if (trimmed === '' || trimmed.startsWith('--')) {
      idx++
    } else {
      break
    }
  }
  return lines.slice(idx).join('\n')
}

function buildSqlCatalog(): ParsedSqlCatalog {
  const catalog: ParsedSqlCatalog = {
    createTables: new Map(),
    tableIndexes: new Map(),
    tableComments: new Map(),
    tableTriggers: new Map(),
    functions: new Map(),
    views: new Map(),
    singleColUniqueIndexes: new Map(),
  }

  if (!RAW_SQL_BLOCK) return catalog

  const statements = splitSqlStatements(RAW_SQL_BLOCK)

  for (const stmt of statements) {
    const createTableMatch = stmt.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:public\.)?([a-z][a-z0-9_]*)\s*\(/i)
    if (createTableMatch) {
      catalog.createTables.set(createTableMatch[1], stmt)
      continue
    }

    const createIndexMatch = stmt.match(
      /^CREATE\s+(UNIQUE\s+)?INDEX\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-z][a-z0-9_]*)\s+ON\s+(?:public\.)?([a-z][a-z0-9_]*)\b/i,
    )
    if (createIndexMatch) {
      const isUnique = Boolean(createIndexMatch[1])
      const tableName = createIndexMatch[3]
      const list = catalog.tableIndexes.get(tableName) ?? []
      list.push(stmt)
      catalog.tableIndexes.set(tableName, list)

      if (isUnique && !/\bWHERE\b/i.test(stmt)) {
        const colListMatch = stmt.match(/\(\s*([a-z][a-z0-9_]*)\s*\)/i)
        if (colListMatch) {
          const ukSet = catalog.singleColUniqueIndexes.get(tableName) ?? new Set<string>()
          ukSet.add(colListMatch[1])
          catalog.singleColUniqueIndexes.set(tableName, ukSet)
        }
      }
      continue
    }

    const commentTableMatch = stmt.match(/^COMMENT\s+ON\s+(?:TABLE|COLUMN)\s+(?:public\.)?([a-z][a-z0-9_]*)/i)
    if (commentTableMatch) {
      const tableName = commentTableMatch[1]
      const list = catalog.tableComments.get(tableName) ?? []
      list.push(stmt)
      catalog.tableComments.set(tableName, list)
      continue
    }

    const createFunctionMatch = stmt.match(
      /^CREATE\s+(?:OR\s+REPLACE\s+)?FUNCTION\s+(?:public\.)?([a-z][a-z0-9_]*)\s*\(/i,
    )
    if (createFunctionMatch) {
      catalog.functions.set(createFunctionMatch[1], stmt)
      continue
    }

    const createTriggerMatch = stmt.match(
      /^CREATE\s+TRIGGER\s+([a-z][a-z0-9_]*)[\s\S]*?\bON\s+(?:public\.)?([a-z][a-z0-9_]*)[\s\S]*?\bEXECUTE\s+FUNCTION\s+(?:public\.)?([a-z][a-z0-9_]*)\s*\(/i,
    )
    if (createTriggerMatch) {
      const [, triggerName, tableName, fnName] = createTriggerMatch
      const list = catalog.tableTriggers.get(tableName) ?? []
      list.push({ name: triggerName, fnName, sql: stmt })
      catalog.tableTriggers.set(tableName, list)
      continue
    }

    const createViewMatch = stmt.match(/^CREATE\s+(?:OR\s+REPLACE\s+)?VIEW\s+(?:public\.)?([a-z][a-z0-9_]*)\s+AS/i)
    if (createViewMatch) {
      catalog.views.set(createViewMatch[1], stmt)
    }
  }

  return catalog
}

const SQL_CATALOG = buildSqlCatalog()
const DDL_CACHE = new Map<string, string>()
const COMPANION_CACHE = new Map<string, ErdCompanionSql | null>()
const COLUMN_SCHEMA_CACHE = new Map<string, Map<string, ParsedDdlColumnMeta>>()

function classifyTypeCategory(sqlType: string): ErdColumnTypeCategory {
  const upper = sqlType.toUpperCase()
  if (upper.startsWith('UUID')) return 'uuid'
  if (upper.startsWith('BOOLEAN')) return 'boolean'
  if (
    upper.startsWith('INTEGER') ||
    upper.startsWith('BIGINT') ||
    upper.startsWith('SMALLINT') ||
    upper.startsWith('NUMERIC') ||
    upper.startsWith('DECIMAL')
  ) {
    return 'number'
  }
  if (upper.startsWith('TIMESTAMPTZ') || upper.startsWith('TIMESTAMP') || upper === 'DATE' || upper === 'TIME') {
    return 'date'
  }
  if (upper.startsWith('JSON')) return 'json'
  if (upper.startsWith('BYTEA')) return 'binary'
  return 'text'
}

/**
 * Splits a CREATE TABLE (...) body into top-level comma-separated clauses
 * without splitting inside nested parentheses (e.g. NUMERIC(15,2), CHECK (...)).
 */
function splitTableBodyClauses(body: string): string[] {
  const clauses: string[] = []
  let current = ''
  let depth = 0
  let inQuote = false

  for (let i = 0; i < body.length; i++) {
    const ch = body[i]
    const next = body[i + 1] ?? ''

    if (ch === "'") {
      current += ch
      if (inQuote && next === "'") {
        current += "'"
        i++
      } else {
        inQuote = !inQuote
      }
      continue
    }

    if (!inQuote) {
      if (ch === '(') depth++
      else if (ch === ')') depth = Math.max(0, depth - 1)
      else if (ch === ',' && depth === 0) {
        const trimmed = current.trim()
        if (trimmed) clauses.push(trimmed)
        current = ''
        continue
      }
    }

    current += ch
  }

  const tail = current.trim()
  if (tail) clauses.push(tail)
  return clauses
}

function normalizeDefaultExpression(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim()
}

export function getTableColumnSchemaMap(tableName: string): Map<string, ParsedDdlColumnMeta> {
  const cached = COLUMN_SCHEMA_CACHE.get(tableName)
  if (cached) return cached

  const result = new Map<string, ParsedDdlColumnMeta>()
  const createStmt = SQL_CATALOG.createTables.get(tableName)
  if (!createStmt) {
    COLUMN_SCHEMA_CACHE.set(tableName, result)
    return result
  }

  const openIdx = createStmt.indexOf('(')
  const closeIdx = createStmt.lastIndexOf(')')
  if (openIdx === -1 || closeIdx <= openIdx) {
    COLUMN_SCHEMA_CACHE.set(tableName, result)
    return result
  }

  const body = createStmt.slice(openIdx + 1, closeIdx)
  const clauses = splitTableBodyClauses(body)

  const tablePks = new Set<string>()
  const tableUks = new Set<string>(SQL_CATALOG.singleColUniqueIndexes.get(tableName) ?? [])
  const tableFks = new Map<string, string>()

  for (const rawClause of clauses) {
    const clause = rawClause.replace(/--[^\n]*/g, '').replace(/\s+/g, ' ').trim()
    if (!clause) continue

    if (/^(CONSTRAINT|PRIMARY\s+KEY|FOREIGN\s+KEY|UNIQUE|CHECK|EXCLUDE)\b/i.test(clause)) {
      const pkMatch = clause.match(/PRIMARY\s+KEY\s*\(([^)]+)\)/i)
      if (pkMatch) {
        pkMatch[1].split(',').forEach((col) => tablePks.add(col.trim()))
      }

      const ukMatch = clause.match(/\bUNIQUE\s*\(\s*([a-z][a-z0-9_]*)\s*\)/i)
      if (ukMatch) {
        tableUks.add(ukMatch[1].trim())
      }

      const fkMatch = clause.match(
        /FOREIGN\s+KEY\s*\(\s*([a-z][a-z0-9_]*)\s*\)\s+REFERENCES\s+([a-z][a-z0-9_]*)\s*\(\s*([a-z][a-z0-9_]*)\s*\)/i,
      )
      if (fkMatch) {
        tableFks.set(fkMatch[1], `${fkMatch[2]}(${fkMatch[3]})`)
      }
      continue
    }

    const colMatch = clause.match(/^([a-z][a-z0-9_]*)\s+([A-Z]+(?:\(\d+(?:,\s*\d+)?\))?)(.*)$/i)
    if (!colMatch) continue

    const name = colMatch[1]
    const sqlType = colMatch[2].toUpperCase().replace(/\s+/g, '')
    const rest = colMatch[3]

    const inlinePk = /\bPRIMARY\s+KEY\b/i.test(rest)
    const inlineUk = /\bUNIQUE\b/i.test(rest)
    const inlineRefMatch = rest.match(/\bREFERENCES\s+([a-z][a-z0-9_]*)\s*\(\s*([a-z][a-z0-9_]*)\s*\)/i)
    const generatedMatch = rest.match(/\bGENERATED\s+ALWAYS\s+AS\s*\(([^)]+)\)\s+STORED\b/i)

    let defaultValue: string | null = null
    if (generatedMatch) {
      defaultValue = `GENERATED (${normalizeDefaultExpression(generatedMatch[1])})`
    } else {
      const defaultMatch = rest.match(
        /\bDEFAULT\s+(.+?)(?=\s+(?:CHECK|REFERENCES|NOT\s+NULL|UNIQUE|PRIMARY\s+KEY|CONSTRAINT)\b|$)/i,
      )
      if (defaultMatch) {
        defaultValue = normalizeDefaultExpression(defaultMatch[1])
      }
    }

    const references = inlineRefMatch ? `${inlineRefMatch[1]}(${inlineRefMatch[2]})` : null
    const isPk = inlinePk
    const isFk = Boolean(references)
    const isUk = inlineUk
    const isNotNull = /\bNOT\s+NULL\b/i.test(rest) || isPk

    result.set(name, {
      name,
      type: sqlType,
      typeCategory: classifyTypeCategory(sqlType),
      isPk,
      isFk,
      isUk,
      nullable: !isNotNull,
      generated: Boolean(generatedMatch),
      references,
      defaultValue,
    })
  }

  for (const [colName, meta] of result.entries()) {
    if (tablePks.has(colName)) {
      meta.isPk = true
      meta.nullable = false
    }
    if (tableUks.has(colName)) {
      meta.isUk = true
    }
    const tableRef = tableFks.get(colName)
    if (tableRef) {
      meta.isFk = true
      meta.references = tableRef
    }
  }

  COLUMN_SCHEMA_CACHE.set(tableName, result)
  return result
}

export function getTableDdl(tableName: string): string {
  const cached = DDL_CACHE.get(tableName)
  if (cached !== undefined) return cached

  const parts: string[] = []
  const createStmt = SQL_CATALOG.createTables.get(tableName)
  if (createStmt) {
    parts.push(createStmt)
  }

  const indexes = SQL_CATALOG.tableIndexes.get(tableName)
  if (indexes?.length) {
    parts.push(`-- Indeks tabel ${tableName} (${indexes.length} indeks)\n${indexes.join('\n')}`)
  }

  const comments = SQL_CATALOG.tableComments.get(tableName)
  if (comments?.length) {
    parts.push(comments.join('\n'))
  }

  const ddl = parts.join('\n\n') || `-- DDL belum ditemukan di docs/ERD.md untuk tabel ${tableName}`
  DDL_CACHE.set(tableName, ddl)
  return ddl
}

export function getTableCompanionSql(tableName: string): ErdCompanionSql | null {
  if (COMPANION_CACHE.has(tableName)) {
    return COMPANION_CACHE.get(tableName) ?? null
  }

  const triggers = SQL_CATALOG.tableTriggers.get(tableName) ?? []
  const fifoViewSql = SQL_CATALOG.views.get('v_tagihan_akumulasi_fifo_kendaraan')
  const updatedAtFn = SQL_CATALOG.functions.get('fn_set_updated_at')
  const stateGuardFn = SQL_CATALOG.functions.get('fn_guard_billing_state_transition')
  const immutableFn = SQL_CATALOG.functions.get('fn_prevent_log_mutation')

  let companion: ErdCompanionSql | null = null

  if (tableName === 'trx_billing_samsat') {
    const blocks = [
      '-- Trigger Penegakan State Machine Resmi (Blueprint §4)',
      stateGuardFn,
      ...triggers.filter((t) => t.fnName === 'fn_guard_billing_state_transition').map((t) => t.sql),
      '-- Trigger Auto-Timestamp updated_at',
      updatedAtFn,
      ...triggers.filter((t) => t.fnName === 'fn_set_updated_at').map((t) => t.sql),
    ].filter(Boolean)

    companion = {
      badge: '+TRG',
      label: 'Trigger State Guard (fn_guard_billing_state_transition)',
      filename: 'trg_trx_billing_samsat_state_guard.sql',
      footerNote:
        'Trigger BEFORE UPDATE menegakkan State Machine Blueprint §4 (9 status) & menaikkan lock_version secara atomik.',
      sql: blocks.join('\n\n'),
    }
  } else if (tableName.startsWith('log_') && triggers.length > 0) {
    const blocks = [
      '-- Trigger Append-Only Immutability (Mencegah UPDATE / DELETE pada log_*)',
      immutableFn,
      ...triggers.map((t) => t.sql),
    ].filter(Boolean)

    companion = {
      badge: '+TRG',
      label: 'Trigger Immutability (fn_prevent_log_mutation)',
      filename: `trg_${tableName}_immutable.sql`,
      footerNote:
        'Trigger BEFORE UPDATE OR DELETE menjaga seluruh jejak forensik log_* tetap append-only immutable.',
      sql: blocks.join('\n\n'),
    }
  } else if (
    (tableName === 'trx_tagihan_pajak_tahunan' || tableName === 'ms_kendaraan_samsat') &&
    fifoViewSql
  ) {
    const blocks = [
      '-- View Operasional Akumulasi FIFO (Helper Inquiry Step 1, 2 & 3 Samsat)',
      fifoViewSql,
      ...(triggers.length > 0
        ? ['-- Trigger Auto-Timestamp updated_at', updatedAtFn, ...triggers.map((t) => t.sql)]
        : []),
    ].filter(Boolean)

    companion = {
      badge: '+VIEW',
      label: 'View Akumulasi FIFO (v_tagihan_akumulasi_fifo_kendaraan)',
      filename: 'v_tagihan_akumulasi_fifo_kendaraan.sql',
      footerNote:
        'View agregasi FIFO menghitung akumulasi PKB, SWDKLLJ, PNBP, Denda & masa_pajak_baru secara sekuensial.',
      sql: blocks.join('\n\n'),
    }
  } else if (triggers.length > 0) {
    const blocks = [
      '-- Trigger Auto-Timestamp updated_at',
      updatedAtFn,
      ...triggers.map((t) => t.sql),
    ].filter(Boolean)

    companion = {
      badge: '+TRG',
      label: 'Trigger updated_at (fn_set_updated_at)',
      filename: `trg_${tableName}_updated_at.sql`,
      footerNote: 'Trigger BEFORE UPDATE memperbarui kolom updated_at otomatis dengan NOW().',
      sql: blocks.join('\n\n'),
    }
  }

  COMPANION_CACHE.set(tableName, companion)
  return companion
}

export function getAllParsedDdlTableNames(): string[] {
  return [...SQL_CATALOG.createTables.keys()]
}
