import { afterEach, describe, expect, it } from 'vitest'
import { setTranslations, trans } from '@inertiaui/notifications-vue'
import * as lang from '../src/lang'

const { en } = lang

// Upstream's own strings, read before any test replaces them
const upstream = Object.fromEntries(Object.keys(en).map(key => [key, trans(key, { title: ':title', count: ':count', label: ':label', hotkey: ':hotkey' })]))

const placeholders = (text: string) => text.match(/:[a-z]+/g)?.sort() ?? []

afterEach(() => setTranslations(en))

describe('lang', () => {
  it('has the same keys and placeholders in every locale', () => {
    for (const [code, dictionary] of Object.entries(lang)) {
      expect(Object.keys(dictionary).sort(), code).toEqual(Object.keys(en).sort())
      for (const key of Object.keys(en) as (keyof typeof en)[]) {
        expect(placeholders(dictionary[key]), `${code} ${key}`).toEqual(placeholders(en[key]))
      }
    }
  })

  it('leaves the type words that upstream leaves empty empty', () => {
    for (const dictionary of Object.values(lang)) {
      expect(dictionary.toast_type_default).toBe('')
      expect(dictionary.toast_type_loading).toBe('')
    }
  })

  it('matches the defaults of the upstream package in English', () => {
    expect(upstream).toEqual(en)
  })

  it('is applied with setTranslations', () => {
    setTranslations(lang.de)
    expect(trans('toast_dismiss', { title: 'Gespeichert' })).toBe('Schliessen: Gespeichert')
  })
})
