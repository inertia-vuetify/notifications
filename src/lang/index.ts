import { cs } from './cs'
import { de } from './de'
import { en } from './en'
import { fr } from './fr'
import { it } from './it'
import { lt } from './lt'

export type { ToastTranslationKey, ToastTranslations } from './types'
export { cs, de, en, fr, it, lt }

/** All locales keyed by code, for `setTranslations(lang[locale])` */
const lang = { cs, de, en, fr, it, lt }

export default lang
