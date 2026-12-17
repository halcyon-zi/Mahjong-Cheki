import { legalOptions } from '@/core/mahjong/options'
import type { GameConfig, YakuId, StateId } from '@/types'
import { createDefaultConfig } from './defaults'
const defaults = createDefaultConfig()
// Match the complete v1 JSON shape before inspecting business constraints.
function matches(value: unknown, model: unknown): boolean {
  if (model === null)
    return value === null || (typeof value === 'string' && !!value.trim())
  if (Array.isArray(model))
    return (
      Array.isArray(value) &&
      value.length === model.length &&
      Array.from(value).every((v) => matches(v, model[0]))
    )
  if (typeof model === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value))
      return false
    return (
      Object.keys(value).length === Object.keys(model).length &&
      Object.entries(model).every(
        ([key, v]) =>
          Object.hasOwn(value, key) && matches(Reflect.get(value, key), v),
      )
    )
  }
  return typeof value === typeof model
}
const valid = (n: number) => Number.isFinite(n) && n >= 0
export function maxBonus(c: GameConfig, id: YakuId) {
  const points = (key: StateId) => c.states.find((s) => s.id === key)!.points
  return Math.max(
    -1,
    ...legalOptions(c, id).map((o) =>
      o.states.reduce((sum, key) => sum + points(key), 0),
    ),
  )
}
export type FieldErrors = Record<string, string>
export function validateConfig(input: unknown): string[] {
  return inspectConfig(input).errors
}
export function inspectConfig(input: unknown) {
  const fields: FieldErrors = {}
  const errors = checkConfig(input, fields)
  return { errors, fields }
}
function checkConfig(input: unknown, fields: FieldErrors): string[] {
  if (!matches(input, defaults))
    return ['Invalid v1 structure or missing entries']
  const c = input as GameConfig
  const errors: string[] = []
  const { rounds, language, sound } = c.settings
  if (
    c.version !== defaults.version ||
    !Number.isSafeInteger(rounds) ||
    rounds < 1 ||
    !['zh-CN', 'ja-JP'].includes(language) ||
    typeof sound !== 'boolean'
  )
    errors.push('version/settings')
  for (const [key, group] of Object.entries({
    pools: c.pools,
    events: c.events,
    declarations: c.declarations,
  })) {
    const values = Object.values(group) as number[]
    const allValid = values.every(valid)
    const total = values.reduce((a, b) => a + b, 0)
    for (const [id, value] of Object.entries(group) as [string, number][]) {
      if (!valid(value)) fields[key + '.' + id] = 'nonnegative'
      else if (allValid && total === 0) fields[key + '.' + id] = 'positiveGroup'
      else if (allValid && !Number.isFinite(total))
        fields[key + '.' + id] = 'overflow'
    }
    if (!allValid || total === 0 || !Number.isFinite(total)) errors.push(key)
  }
  if (!c.pools.normal && !c.pools.advanced) {
    errors.push('No post-yakuman pool')
    fields['pools.normal'] = fields['pools.advanced'] = 'postPool'
  }
  for (const category of Object.keys(defaults.pools)) {
    const members = c.yaku.filter((y) => y.category === category)
    const sum = members.reduce((n, y) => n + y.weight, 0)
    if (!Number.isFinite(sum) || sum <= 0) {
      errors.push(category)
      if (members.every((y) => valid(y.weight)))
        for (const y of members)
          fields[y.id + '.weight'] = sum === 0 ? 'positiveGroup' : 'overflow'
    }
  }
  const levels = Object.keys(defaults.thresholds).map(
    (k) => c.thresholds[k as keyof GameConfig['thresholds']],
  )
  Object.keys(defaults.thresholds).forEach((id, i) => {
    const n = levels[i]!
    if (!valid(n)) fields['thresholds.' + id] = 'nonnegative'
    else if (i > 0 && n <= levels[i - 1]!)
      fields['thresholds.' + id] = 'increasing'
  })
  if (Object.keys(defaults.thresholds).some((id) => fields['thresholds.' + id]))
    errors.push('thresholds')
  for (const s of defaults.states) {
    const state = c.states.find((v) => v.id === s.id)
    if (state && !valid(state.points)) fields[state.id] = 'nonnegative'
    if (
      !state ||
      !valid(state.points) ||
      c.decorations[s.id].id !== defaults.decorations[s.id].id
    )
      errors.push(s.id)
  }
  if (c.template.id !== defaults.template.id) errors.push('template')
  for (const ref of defaults.yaku) {
    const y = c.yaku.find((v) => v.id === ref.id)
    if (y) {
      if (!valid(y.points)) fields[y.id + '.points'] = 'nonnegative'
      else if (y.points < c.thresholds.C) {
        fields[y.id + '.points'] = 'minimum'
        fields['thresholds.C'] ??= 'minimum'
      }
      if (!valid(y.weight)) fields[y.id + '.weight'] = 'nonnegative'
      else if (y.category === 'yakuman' && !y.weight)
        fields[y.id + '.weight'] = 'positive'
    }
    if (
      !y ||
      ref.category !== y.category ||
      !valid(y.points) ||
      y.points < c.thresholds.C ||
      !valid(y.weight) ||
      (y.category === 'yakuman' && !y.weight)
    )
      errors.push(ref.id)
    if (
      c.themes.find((t) => t.yakuId === ref.id)?.asset.id !==
      defaults.themes.find((t) => t.yakuId === ref.id)?.asset.id
    )
      errors.push('theme ' + ref.id)
  }
  if (errors.length) return errors
  const base = (id: YakuId) => defaults.yaku.find((y) => y.id === id)!.points
  for (const y of c.yaku) {
    const bonus = maxBonus(c, y.id)
    if (bonus < 0 || !Number.isFinite(y.points + bonus)) {
      errors.push('No valid score: ' + y.id)
      fields[y.id + '.points'] = 'noScore'
    }
    for (const other of c.yaku) {
      if (
        (base(y.id) < base(other.id) ||
          (base(y.id) === base(other.id) && y.points < other.points)) &&
        y.points + bonus >= other.points
      ) {
        errors.push(y.id + ' overlaps ' + other.id)
        fields[y.id + '.points'] ??= 'gap'
        fields[other.id + '.points'] ??= 'gap'
      }
    }
  }
  return errors
}
export function parseConfig(json: string): GameConfig {
  const input: unknown = JSON.parse(json)
  const errors = validateConfig(input)
  if (errors.length) throw new Error(errors.join(', '))
  return input as GameConfig
}
