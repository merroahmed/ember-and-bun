import { site } from '../data/site.js'

const format = new Intl.NumberFormat(site.locale, { style: 'currency', currency: site.currency })
export const money = (n) => format.format(n)
