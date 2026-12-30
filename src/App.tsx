import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import Cargador, { type Lado } from './Cargador'
import Cuenta from './Cuenta'
import Historial from './Historial'
import { descargarCsv } from './lib/archivos'
import { cuadrar, pesos, type Resultado } from './lib/cuadre'
import { supabase } from './lib/supabase'

export default function App() {
  const [sesion, setSesion] = useState<Session | null>(null)
  const [origen, setOrigen] = useState<Lado | null>(null)
  const [destino, setDestino] = useState<Lado | null>(null)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [aviso, setAviso] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((_e, s) => {
      setSesion(s)
      if (!s) { setOrigen(null); setDestino(null); setResultado(null); setAviso('') }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const listo = [origen, destino].every((l) => l?.col.clave && l.col.importe)

  async function revisar() {
    const r = cuadrar(origen!.tabla.filas, destino!.tabla.filas, origen!.col, destino!.col)
    setResultado(r)
    setAviso('')
    if (!supabase) return
    // Solo se guarda el resumen: las filas de los archivos no salen del navegador.
    const { error } = await supabase.from('cuadres').insert({
      archivo_origen: origen!.tabla.nombre,
      archivo_destino: destino!.tabla.nombre,
      total_origen: r.totalOrigen,
      total_llego: r.totalLlego,
      total_apartado: r.totalApartado,
      filas_apartadas: r.apartados.length,
    })
    setAviso(error ? 'El resultado no se pudo guardar en el historial' : '')
    setVersion((v) => v + 1)
  }

  const cambiar = (poner: (l: Lado | null) => void) => (l: Lado | null) => { poner(l); setResultado(null) }
  const ilegibles = resultado?.apartados.filter((a) => a.origen === null).length ?? 0
  const todoBien = resultado && resultado.apartados.length === 0 && resultado.sobrantes.length === 0

  return (
    <main>
      <header>
        <h1>Cuadre ERP <small>por Cero+</small></h1>
        {sesion && <button className="secundario" onClick={() => supabase!.auth.signOut()}>Salir</button>}
      </header>

      {supabase && !sesion ? <Cuenta /> : (
        <>
          <div className="dos">
            <Cargador titulo="1. Lo que salió del ERP" lado={origen} onCambio={cambiar(setOrigen)} />
            <Cargador titulo="2. Lo que llegó al destino" lado={destino} onCambio={cambiar(setDestino)} />
          </div>
          <button disabled={!listo} onClick={revisar}>Cuadrar</button>
          {aviso && <p className="error">{aviso}</p>}

          {resultado && (
            <section className="tarjeta">
              <h2>{todoBien ? 'Todo cuadra' : 'Hay filas por revisar'}</h2>
              <div className="totales">
                <p>Salió del ERP<strong>{pesos(resultado.totalOrigen)}</strong></p>
                <p>Llegó igual ({resultado.llegaron})<strong>{pesos(resultado.totalLlego)}</strong></p>
                <p>Apartado ({resultado.apartados.length})<strong>{pesos(resultado.totalApartado)}</strong></p>
              </div>
              {ilegibles > 0 && <p className="error">{ilegibles} filas sin importe legible no están sumadas.</p>}
              {resultado.apartados.length > 0 && (
                <>
                  <button className="secundario" onClick={() => descargarCsv('apartados.csv', resultado.apartados.map((a) => ({
                    Fila: a.fila, Folio: a.clave, Motivo: a.motivo,
                    Origen: a.origen === null ? '' : a.origen / 100,
                    Destino: a.destino === null ? '' : a.destino / 100,
                  })))}>Descargar apartados</button>
                  <div className="scroll">
                    <table>
                      <thead><tr><th>Fila</th><th>Folio</th><th>Origen</th><th>Destino</th><th>Motivo</th></tr></thead>
                      <tbody>
                        {resultado.apartados.slice(0, 200).map((a) => (
                          <tr key={a.fila}><td>{a.fila}</td><td>{a.clave}</td><td>{pesos(a.origen)}</td><td>{pesos(a.destino)}</td><td>{a.motivo}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {resultado.apartados.length > 200 && <p>Se muestran 200; el archivo descargado las trae todas.</p>}
                </>
              )}
              {resultado.sobrantes.length > 0 && (
                <p>En el destino hay {resultado.sobrantes.length} filas que no salieron del ERP: {resultado.sobrantes.slice(0, 20).map((s) => s.clave).join(', ')}{resultado.sobrantes.length > 20 && '…'}</p>
              )}
            </section>
          )}

          {sesion && <Historial version={version} />}
        </>
      )}
    </main>
  )
}
