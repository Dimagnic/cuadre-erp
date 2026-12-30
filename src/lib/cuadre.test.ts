import { describe, expect, it } from 'vitest'
import { aCentavos, cuadrar } from './cuadre'

const col = { clave: 'folio', importe: 'total' }
const f = (folio: string, total: string) => ({ folio, total })

describe('aCentavos', () => {
  it('lee formatos comunes', () => {
    expect(aCentavos('$1,234.50')).toBe(123450)
    expect(aCentavos('1.234,50')).toBe(123450)
    expect(aCentavos('12,5')).toBe(1250)
    expect(aCentavos('1,200')).toBe(120000)
    expect(aCentavos('-35')).toBe(-3500)
    expect(aCentavos('abc')).toBeNull()
    expect(aCentavos('')).toBeNull()
  })
})

describe('cuadrar', () => {
  it('separa lo que llegó de lo apartado y la suma coincide', () => {
    const r = cuadrar(
      [f('a1', '100'), f('A2', '50'), f('A3', '25'), f('A4', '10'), f('A4', '10'), f('', '5')],
      [f(' A1 ', '100.00'), f('A2', '49'), f('A4', '10'), f('Z9', '7')],
      col, col,
    )
    expect(r.llegaron).toBe(1)
    expect(r.apartados.map((a) => a.motivo)).toEqual([
      'Importe distinto', 'No llegó al destino', 'Folio repetido', 'Folio repetido', 'Sin folio',
    ])
    expect(r.totalOrigen).toBe(r.totalLlego + r.totalApartado)
    expect(r.sobrantes).toEqual([{ clave: 'Z9', destino: 700 }])
  })
})
