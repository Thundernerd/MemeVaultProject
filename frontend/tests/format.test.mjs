// formatDate has no DOM or alias imports, so Node loads the TypeScript file directly.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatDate } from '../src/format.ts'

const medium = (iso) => new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' })

test('formats ISO timestamps as a local date', () => {
  assert.equal(formatDate('2026-12-10T09:30:00.000Z'), medium('2026-12-10T09:30:00.000Z'))
})

test("reads SQLite's zoneless timestamps as UTC", () => {
  assert.equal(formatDate('2026-12-27 23:59:59'), medium('2026-12-27T23:59:59Z'))
})

test('shows a value it cannot parse as it is', () => {
  assert.equal(formatDate('soon'), 'soon')
})
