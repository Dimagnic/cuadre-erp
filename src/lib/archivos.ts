import Papa from 'papaparse'
import { readSheet } from 'read-excel-file/browser'
import type { Fila } from './cuadre'

export type Tabla = { nombre: string; columnas: string[]; filas: Fila[] }

export async function leerArchivo(archivo: File): Promise<Tabla> {
  let matriz: string[][]
  if (/\.xlsx$/i.test(archivo.name)) {
    const hoja = await readSheet(archivo)
    matriz = hoja.map((fila) => fila.map((c) => (c === null ? '' : String(c))))
  } else if (/\.(csv|txt)$/i.test(archivo.name)) {
    const bytes = await archivo.arrayBuffer()
    let texto: string
    try {
      texto = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    } catch {
      texto = new TextDecoder('windows-1252').decode(bytes) // Excel en Windows
    }
    matriz = Papa.parse<string[]>(texto, { skipEmptyLines: 'greedy' }).data
  } else {
    throw new Error('Usa un archivo .xlsx o .csv')
  }
  const [encabezado, ...resto] = matriz
  if (!encabezado || resto.length === 0) throw new Error('El archivo no tiene filas de datos')
  const columnas = encabezado.map((c, i) => c.trim() || `Columna ${i + 1}`)
  if (new Set(columnas).size !== columnas.length) throw new Error('Hay encabezados repetidos')
  const filas = resto.map((f) => Object.fromEntries(columnas.map((c, i) => [c, f[i] ?? ''])))
  return { nombre: archivo.name, columnas, filas }
}

export function descargarCsv(nombre: string, datos: object[]) {
  const csv = '\uFEFF' + Papa.unparse(datos, { escapeFormulae: true })
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  a.click()
  URL.revokeObjectURL(url)
}
