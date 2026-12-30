import { useState, type FormEvent } from 'react'
import { supabase } from './lib/supabase'

export default function Cuenta() {
  const [error, setError] = useState('')

  async function entrar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const { error } = await supabase!.auth.signInWithPassword({
      email: String(d.get('correo')),
      password: String(d.get('clave')),
    })
    setError(error ? 'Correo o contraseña incorrectos' : '')
  }

  return (
    <form className="tarjeta acceso" onSubmit={entrar}>
      <h2>Entrar</h2>
      <label>Correo<input name="correo" type="email" required /></label>
      <label>Contraseña<input name="clave" type="password" required /></label>
      <button>Entrar</button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}
