import { useEffect, useRef, useState } from 'react'
import { consultar } from './api'

const TIPOS = {
  matricula: { etiqueta: 'Matrícula', campo: 'Nº de matrícula', ejemplo: 'Ej: 1234', max: 6 },
  dni: { etiqueta: 'DNI', campo: 'Nº de DNI', ejemplo: 'Ej: 12345678', max: 9 },
}

export default function App() {
  const [tipo, setTipo] = useState('matricula')
  const [valor, setValor] = useState('')
  const [cargando, setCargando] = useState(false)
  const [resultado, setResultado] = useState(null) // null = esperando una consulta
  const [consultado, setConsultado] = useState({ tipo: 'matricula', valor: '' })
  const campo = useRef(null)
  const peticion = useRef(null)

  useEffect(() => {
    if (!resultado) campo.current?.focus()
  }, [resultado, tipo])

  useEffect(() => () => peticion.current?.abort(), [])

  function cambiarTipo(t) {
    setTipo(t)
    setValor('')
  }

  async function verificar(e) {
    e.preventDefault()
    const v = valor.trim()
    if (!v || cargando) return

    peticion.current?.abort()
    const ctrl = new AbortController()
    peticion.current = ctrl

    setCargando(true)
    setConsultado({ tipo, valor: v })
    try {
      setResultado(await consultar(tipo, v, ctrl.signal))
    } catch (err) {
      if (err.name !== 'AbortError') setResultado({ estado: 'error', mensaje: 'Ocurrió un error inesperado.' })
    } finally {
      setCargando(false)
    }
  }

  function nueva() {
    setResultado(null)
    setValor('')
  }

  const t = TIPOS[tipo]

  return (
    <main className="app">
      {resultado ? (
        <Resultado r={resultado} consultado={consultado} onNueva={nueva} />
      ) : (
        <form className="panel" onSubmit={verificar}>
          <h1>Validar médico</h1>

          <div className="selector" role="tablist" aria-label="Buscar por">
            {Object.entries(TIPOS).map(([clave, info]) => (
              <button
                key={clave}
                type="button"
                role="tab"
                aria-selected={tipo === clave}
                className={tipo === clave ? 'activo' : ''}
                onClick={() => cambiarTipo(clave)}
              >
                {info.etiqueta}
              </button>
            ))}
          </div>

          <label>
            {t.campo}
            <input
              ref={campo}
              className="grande"
              value={valor}
              onChange={(e) => setValor(e.target.value.replace(/\D/g, '').slice(0, t.max))}
              inputMode="numeric"
              pattern="[0-9]*"
              enterKeyHint="search"
              autoComplete="off"
              placeholder={t.ejemplo}
            />
          </label>

          <button className="primario" type="submit" disabled={!valor || cargando}>
            {cargando ? 'Consultando…' : 'Verificar'}
          </button>
        </form>
      )}
    </main>
  )
}

function Resultado({ r, consultado, onNueva }) {
  const que = consultado.tipo === 'dni' ? `El DNI ${consultado.valor}` : `La matrícula ${consultado.valor}`

  let clase = 'error'
  let titulo = 'No se pudo consultar'
  let detalle = r.mensaje

  if (r.estado === 'ok') {
    clase = 'ok'
    titulo = 'MATRICULADO'
  } else if (r.estado === 'no_existe') {
    clase = 'no'
    titulo = 'NO FIGURA'
    detalle = `${que} no corresponde a un médico activo.`
  } else if (r.estado === 'invalida') {
    clase = 'no'
    titulo = 'DATO INVÁLIDO'
    detalle = 'Revisá el número ingresado.'
  } else if (r.estado === 'limite') {
    detalle = 'Demasiadas consultas seguidas. Esperá unos segundos e intentá de nuevo.'
  }

  const p = r.profesional

  return (
    <section className={`resultado ${clase}`} role="status" aria-live="polite">
      <h1>{titulo}</h1>
      {p ? <Ficha p={p} /> : <p className="detalle">{detalle}</p>}
      <button className="primario claro" onClick={onNueva} autoFocus>
        Nueva consulta
      </button>
    </section>
  )
}

function Ficha({ p }) {
  const [fotoRota, setFotoRota] = useState(false)
  const iniciales = (p.apellidoynombre || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join('')
    .toUpperCase()

  return (
    <div className="ficha">
      {p.imagen_url && !fotoRota ? (
        // referrerPolicy: el servidor bloquea las fotos pedidas desde otros sitios (hotlinking) mirando el
        // Referer; sin Referer las sirve. Por eso no se envía.
        <img
          className="foto"
          referrerPolicy="no-referrer"
          src={p.imagen_url}
          alt="Foto del profesional"
          onError={() => setFotoRota(true)}
        />
      ) : (
        <div className="foto sinfoto" aria-hidden="true">
          {iniciales}
        </div>
      )}
      <h2>{p.apellidoynombre}</h2>
      <dl>
        <dt>Matrícula</dt>
        <dd>{p.matricula}</dd>
      </dl>
    </div>
  )
}
