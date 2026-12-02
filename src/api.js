import { API_URL } from './config'

// tipo: 'matricula' | 'dni'
// Resultado:
//   { estado: 'ok', profesional }  | { estado: 'no_existe' } | { estado: 'invalida' }
//   { estado: 'limite' }           | { estado: 'error', mensaje }
export async function consultar(tipo, valor, signal) {
  let resp
  try {
    resp = await fetch(`${API_URL}?${tipo}=${encodeURIComponent(valor)}`, { signal })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    return {
      estado: 'error',
      mensaje: 'No se pudo contactar al servidor. Revisá la señal e intentá de nuevo.',
    }
  }

  if (resp.status === 404) return { estado: 'no_existe' }
  if (resp.status === 400) return { estado: 'invalida' }
  if (resp.status === 429) return { estado: 'limite' }
  if (!resp.ok) return { estado: 'error', mensaje: `El servidor respondió con un error (${resp.status}).` }

  try {
    const datos = await resp.json()
    return { estado: 'ok', profesional: datos.datos_profesional }
  } catch {
    return { estado: 'error', mensaje: 'La respuesta del servidor no es válida.' }
  }
}
