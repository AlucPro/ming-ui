import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export function createRecorder(code, { resultsDir, evidenceDir, title = '' }) {
  const startedAt = new Date().toISOString()
  const assertions = []
  const evidence = []
  let failed = 0
  function record(id, ok, detail = '') {
    const entry = { id, ok: !!ok, detail: typeof detail === 'string' ? detail : JSON.stringify(detail) }
    assertions.push(entry)
    if (!ok) failed++
    console.log(`${ok ? 'PASS' : 'FAIL'} ${code}.${id}${detail ? ' — ' + entry.detail : ''}`)
    return !!ok
  }
  async function step(id, fn) {
    try {
      const detail = await fn()
      return record(id, true, detail ?? '')
    } catch (error) {
      return record(id, false, String(error?.message ?? error).split('\n')[0].slice(0, 400))
    }
  }
  function addEvidence(path, note = '') {
    evidence.push({ path, note })
  }
  function finish(extra = {}) {
    const result = {
      code, title, startedAt, finishedAt: new Date().toISOString(),
      ok: failed === 0 && extra.ok !== false,
      passed: assertions.filter(a => a.ok).length,
      failed,
      assertions, evidence, ...extra,
    }
    mkdirSync(resultsDir, { recursive: true })
    writeFileSync(join(resultsDir, code + '.json'), JSON.stringify(result, null, 2))
    console.log(`${result.ok ? 'PASS' : 'FAIL'} ${code} ${title}: ${result.passed} passed, ${failed} failed`)
    return result
  }
  return { code, record, step, addEvidence, finish, assertions, evidence, get failed() { return failed } }
}

export function mergeResults(code, title, parts, { resultsDir, extra = {} } = {}) {
  const assertions = []
  const evidence = []
  for (const part of parts) {
    for (const a of part?.assertions ?? []) assertions.push({ ...a, id: a.id?.startsWith(code + '.') ? a.id : `${a.id}` })
    for (const e of part?.evidence ?? []) evidence.push(e)
  }
  const failed = assertions.filter(a => !a.ok).length
  const result = {
    code, title, createdAt: new Date().toISOString(), ok: failed === 0 && extra.ok !== false,
    passed: assertions.length - failed, failed, assertions, evidence, ...extra,
  }
  mkdirSync(resultsDir, { recursive: true })
  writeFileSync(join(resultsDir, code + '.json'), JSON.stringify(result, null, 2))
  return result
}

export function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
