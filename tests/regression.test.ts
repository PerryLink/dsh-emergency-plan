import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'
import type { Ruleset } from '../src/shared/rules.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'emergency-plan.yaml')

async function loadPack(): Promise<Ruleset> {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: { disabledRules?: string[]; onlyRules?: string[] } = {}) {
  return {
    plugin: 'dsh-emergency-plan',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: overrides.disabledRules ?? [],
    onlyRules: overrides.onlyRules ?? [],
  }
}

async function run(material: unknown, overrides: Parameters<typeof runOptions>[0] = {}) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), await loadPack(), runOptions(overrides))
}

const COMPREHENSIVE = {
  name: '某公司综合应急预案',
  planType: 'comprehensive',
  sections: [
    { title: '总则', page: 1, body: '本预案适用于本公司生产安全事故。' },
    { title: '应急组织机构及职责', page: 2, body: '明确应急组织形式及职责。' },
    { title: '应急响应', page: 3, body: '规定信息报告、预警与响应程序。' },
    { title: '后期处置', page: 4, body: '明确污染物处理与生产秩序恢复。' },
    { title: '应急保障', page: 5, body: '明确通信、队伍与物资装备保障。' },
  ],
}

describe('regression: plan types, markdown bodies and rule selection', () => {
  it('does not run EP-001 against a comprehensive plan', async () => {
    const report = await run(COMPREHENSIVE, { onlyRules: ['EP-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'EP-001')).toHaveLength(0)
  })

  it('does not execute a disabled rule', async () => {
    const report = await run(COMPREHENSIVE, { disabledRules: ['EP-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'EP-001')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'EP-001')).toBe(true)
  })

  it('runs only the selected rule', async () => {
    const material = { planType: 'comprehensive', sections: [{ title: '总则', body: 'x' }] }
    const report = await run(material, { onlyRules: ['EP-001'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'EP-002')).toHaveLength(0)
    expect(report.issues.every((issue) => issue.ruleId === 'EP-001')).toBe(true)
  })

  it('keeps markdown body text under its heading', () => {
    const input = parseMaterial('# 总则\n本预案适用于公司。\n\n# 应急响应\n启动响应程序。', 'inline')
    expect(input.sections[0]?.body).toBe('本预案适用于公司。')
    expect(input.sections[1]?.body).toBe('启动响应程序。')
  })
})
