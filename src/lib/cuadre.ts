export type Fila = Record<string, string>
export type Columnas = { clave: string; importe: string }
export type Motivo =
  | 'No llegó al destino'
  | 'Importe distinto'
  | 'Folio repetido'
  | 'Sin folio'
  | 'Importe ilegible'

export type Apartado = {
  fila: number // número de fila en el archivo, contando el encabezado
  clave: string
  origen: number | null // centavos
  destino: number | null
  motivo: Motivo
}

export type Resultado = {
  totalOrigen: number
  totalLlego: number
  totalApartado: number
  llegaron: number
  apartados: Apartado[]
  sobrantes: { clave: string; destino: number | null }[]
}

/** Convierte "$1,234.50", "1.234,50" o "1234.5" a centavos. */
export function aCentavos(texto: string): number | null {
  let t = texto.replace(/[\s$€]|MXN/gi, '')
  if (/^-?\d{1,3}(\.\d{3})*,\d{1,2}$/.test(t) || /^-?\d+,\d{1,2}$/.test(t)) {
    t = t.replace(/\./g, '').replace(',', '.')
  } else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) {
    t = t.replace(/,/g, '')
  }
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null
  return Math.round(Number(t) * 100)
}

const normalizar = (clave: string | undefined) => (clave ?? '').trim().toUpperCase()

function agrupar(filas: Fila[], col: Columnas) {
  const mapa = new Map<string, (number | null)[]>()
  for (const f of filas) {
    const clave = normalizar(f[col.clave])
    if (!clave) continue
    mapa.set(clave, [...(mapa.get(clave) ?? []), aCentavos(f[col.importe] ?? '')])
  }
  return mapa
}

export function cuadrar(
  origen: Fila[],
  destino: Fila[],
  colOrigen: Columnas,
  colDestino: Columnas,
): Resultado {
  const enOrigen = agrupar(origen, colOrigen)
  const enDestino = agrupar(destino, colDestino)
  const r: Resultado = {
    totalOrigen: 0, totalLlego: 0, totalApartado: 0,
    llegaron: 0, apartados: [], sobrantes: [],
  }

  origen.forEach((f, i) => {
    const clave = normalizar(f[colOrigen.clave])
    const monto = aCentavos(f[colOrigen.importe] ?? '')
    const otros = enDestino.get(clave)
    r.totalOrigen += monto ?? 0

    let motivo: Motivo | null = null
    if (!clave) motivo = 'Sin folio'
    else if (monto === null) motivo = 'Importe ilegible'
    else if ((enOrigen.get(clave)?.length ?? 0) > 1 || (otros?.length ?? 0) > 1) motivo = 'Folio repetido'
    else if (!otros) motivo = 'No llegó al destino'
    else if (otros[0] === null) motivo = 'Importe ilegible'
    else if (otros[0] !== monto) motivo = 'Importe distinto'

    if (motivo) {
      r.totalApartado += monto ?? 0
      r.apartados.push({ fila: i + 2, clave, origen: monto, destino: otros?.[0] ?? null, motivo })
    } else {
      r.totalLlego += monto ?? 0
      r.llegaron++
    }
  })

  for (const [clave, montos] of enDestino) {
    if (!enOrigen.has(clave)) montos.forEach((destino) => r.sobrantes.push({ clave, destino }))
  }
  return r
}

export const pesos = (c: number | null) =>
  c === null ? '—' : new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(c / 100)
