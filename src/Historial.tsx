import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { pesos } from './lib/cuadre'

type Registro = {
  id: string; creado: string; archivo_origen: string; archivo_destino: string
  total_origen: number; total_apartado: number
}

export default function Historial({ version }: { version: number }) {
  const [registros, setRegistros] = useState<Registro[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    supabase!.from('cuadres').select('*').order('creado', { ascending: false }).limit(20)
      .then(({ data, error }) => {
        setError(error ? 'No se pudo cargar el historial' : '')
        setRegistros(data ?? [])
      })
  }, [version])

  return (
    <section className="tarjeta">
      <h2>Historial</h2>
      {error && <p className="error">{error}</p>}
      {!error && registros.length === 0 && <p>Todavía no hay cuadres guardados.</p>}
      <ul>
        {registros.map((r) => (
          <li key={r.id}>
            {new Date(r.creado).toLocaleString('es-MX')} · {r.archivo_origen} → {r.archivo_destino} ·
            {' '}{pesos(r.total_origen)}, apartado {pesos(r.total_apartado)}
          </li>
        ))}
      </ul>
    </section>
  )
}
