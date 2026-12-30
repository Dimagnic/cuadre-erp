import { useState } from 'react'
import { leerArchivo, type Tabla } from './lib/archivos'
import type { Columnas } from './lib/cuadre'

export type Lado = { tabla: Tabla; col: Columnas }

const adivinar = (columnas: string[], patron: RegExp) => columnas.find((c) => patron.test(c)) ?? ''

export default function Cargador(props: { titulo: string; lado: Lado | null; onCambio: (l: Lado | null) => void }) {
  const { titulo, lado, onCambio } = props
  const [error, setError] = useState('')

  async function cargar(archivo?: File) {
    if (!archivo) return
    try {
      const tabla = await leerArchivo(archivo)
      setError('')
      onCambio({
        tabla,
        col: {
          clave: adivinar(tabla.columnas, /folio|pedido|factura|^id$|clave/i),
          importe: adivinar(tabla.columnas, /total|importe|monto/i),
        },
      })
    } catch (e) {
      onCambio(null)
      setError(e instanceof Error ? e.message : 'No se pudo leer el archivo')
    }
  }

  const selector = (etiqueta: string, campo: keyof Columnas) => lado && (
    <label>
      {etiqueta}
      <select value={lado.col[campo]} onChange={(e) => onCambio({ ...lado, col: { ...lado.col, [campo]: e.target.value } })}>
        <option value="">Elige la columna</option>
        {lado.tabla.columnas.map((c) => <option key={c}>{c}</option>)}
      </select>
    </label>
  )

  return (
    <section className="tarjeta">
      <h2>{titulo}</h2>
      <input type="file" accept=".xlsx,.csv,.txt" aria-label={titulo} onChange={(e) => cargar(e.target.files?.[0])} />
      {error && <p className="error">{error}</p>}
      {lado && <p>{lado.tabla.filas.length} filas</p>}
      {selector('Columna del folio', 'clave')}
      {selector('Columna del importe', 'importe')}
    </section>
  )
}
