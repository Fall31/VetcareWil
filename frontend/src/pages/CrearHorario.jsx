import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { toHorarioPayload, validateHorarioForm } from '../utils/horarioForm'
import './Horarios.css'
import './CrearHorario.css'

const initialForm = {
  id_servicio: '',
  dia_semana: 'Lunes',
  hora_inicio: '09:00',
  hora_fin: '17:00',
  descanso_inicio: '',
  descanso_fin: '',
  disponibilidad: true,
  es_emergencia: false,
}

const diasSemana = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

const formatTime = (time) => time?.slice(0, 5) || '-'

function CrearHorario() {
  const [formData, setFormData] = useState(initialForm)
  const [servicios, setServicios] = useState([])
  const [horarios, setHorarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cargarDatos = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [serviciosResult, horariosResult] = await Promise.all([
        supabase
          .from('servicio')
          .select('id_servicio, nombre_servicio, estado_servicio')
          .eq('estado_servicio', 'activo')
          .order('nombre_servicio'),
        supabase
          .from('horario')
          .select(`
            id_horario,
            id_servicio,
            dia_semana,
            hora_inicio,
            hora_fin,
            descanso_inicio,
            descanso_fin,
            disponibilidad,
            es_emergencia,
            servicio:id_servicio (nombre_servicio)
          `)
          .order('dia_semana')
          .order('hora_inicio'),
      ])

      if (serviciosResult.error) throw serviciosResult.error
      if (horariosResult.error) throw horariosResult.error

      setServicios(serviciosResult.data || [])
      setHorarios(horariosResult.data || [])
    } catch (loadError) {
      console.error('Error al cargar los datos de horarios:', loadError)
      setError(loadError.message || 'No se pudieron cargar los datos de horarios.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  const cargarHorarios = async () => {
    const { data, error: loadError } = await supabase
      .from('horario')
      .select(`
        id_horario,
        id_servicio,
        dia_semana,
        hora_inicio,
        hora_fin,
        descanso_inicio,
        descanso_fin,
        disponibilidad,
        es_emergencia,
        servicio:id_servicio (nombre_servicio)
      `)
      .order('dia_semana')
      .order('hora_inicio')

    if (loadError) throw loadError
    setHorarios(data || [])
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMensaje('')

    const validationError = validateHorarioForm(formData)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    try {
      const { error: insertError } = await supabase
        .from('horario')
        .insert(toHorarioPayload(formData))

      if (insertError) throw insertError

      setFormData(initialForm)
      setMensaje('Horario creado. Ya puedes asignarlo al personal desde Horarios del Personal.')

      try {
        await cargarHorarios()
      } catch (refreshError) {
        console.error('Error al actualizar la lista de horarios:', refreshError)
        setError('El horario se creó, pero no se pudo actualizar la lista. Recarga la página.')
      }
    } catch (saveError) {
      console.error('Error al crear el horario:', saveError)
      setError(saveError.message || 'No se pudo crear el horario.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="horarios-page crear-horario-page">
      <div className="horarios-header">
        <h1>🕐 Crear Horario</h1>
        <p className="subtitle">Define un horario base para asignarlo después al personal.</p>
        <Link className="crear-horario-back-link" to="/horarios">
          Ir a Horarios del Personal
        </Link>
      </div>

      {error && <div className="error-message" role="alert">❌ {error}</div>}
      {mensaje && <div className="success-message" role="status">✅ {mensaje}</div>}

      <section className="horarios-form-card">
        <h2>Nuevo horario base</h2>
        {loading ? (
          <p className="crear-horario-loading">Cargando servicios y horarios...</p>
        ) : (
          <form className="crear-horario-form" onSubmit={handleSubmit}>
            <div className="crear-horario-fields">
              <div className="form-group">
                <label htmlFor="horario-servicio">Servicio *</label>
                <select
                  id="horario-servicio"
                  required
                  value={formData.id_servicio}
                  onChange={(event) => setFormData((current) => ({
                    ...current,
                    id_servicio: event.target.value,
                  }))}
                >
                  <option value="">Selecciona un servicio</option>
                  {servicios.map((servicio) => (
                    <option key={servicio.id_servicio} value={servicio.id_servicio}>
                      {servicio.nombre_servicio}
                    </option>
                  ))}
                </select>
                {!servicios.length && (
                  <span className="crear-horario-hint">No hay servicios activos para asociar.</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="horario-dia">Día de la semana *</label>
                <select
                  id="horario-dia"
                  required
                  value={formData.dia_semana}
                  onChange={(event) => setFormData((current) => ({
                    ...current,
                    dia_semana: event.target.value,
                  }))}
                >
                  {diasSemana.map((dia) => <option key={dia} value={dia}>{dia}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="horario-inicio">Hora de inicio *</label>
                <input
                  id="horario-inicio"
                  type="time"
                  required
                  value={formData.hora_inicio}
                  onChange={(event) => setFormData((current) => ({
                    ...current,
                    hora_inicio: event.target.value,
                  }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="horario-fin">Hora de fin *</label>
                <input
                  id="horario-fin"
                  type="time"
                  required
                  value={formData.hora_fin}
                  onChange={(event) => setFormData((current) => ({
                    ...current,
                    hora_fin: event.target.value,
                  }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="horario-descanso-inicio">Inicio de descanso</label>
                <input
                  id="horario-descanso-inicio"
                  type="time"
                  value={formData.descanso_inicio}
                  onChange={(event) => setFormData((current) => ({
                    ...current,
                    descanso_inicio: event.target.value,
                  }))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="horario-descanso-fin">Fin de descanso</label>
                <input
                  id="horario-descanso-fin"
                  type="time"
                  value={formData.descanso_fin}
                  onChange={(event) => setFormData((current) => ({
                    ...current,
                    descanso_fin: event.target.value,
                  }))}
                />
              </div>
            </div>

            <div className="crear-horario-options">
              <label>
                <input
                  type="checkbox"
                  checked={formData.disponibilidad}
                  onChange={(event) => setFormData((current) => ({
                    ...current,
                    disponibilidad: event.target.checked,
                  }))}
                />
                Disponible para reservas
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={formData.es_emergencia}
                  onChange={(event) => setFormData((current) => ({
                    ...current,
                    es_emergencia: event.target.checked,
                  }))}
                />
                Horario de emergencia
              </label>
            </div>

            <button
              className="crear-horario-submit"
              type="submit"
              disabled={saving || !servicios.length}
            >
              {saving ? 'Guardando...' : 'Crear horario'}
            </button>
          </form>
        )}
      </section>

      <section className="horarios-table-card crear-horario-list">
        <h2>Horarios base existentes</h2>
        {loading ? (
          <p className="crear-horario-loading">Cargando...</p>
        ) : horarios.length === 0 ? (
          <p className="crear-horario-empty">Aún no hay horarios base. Crea uno para poder asignarlo.</p>
        ) : (
          <div className="table-responsive">
            <table className="crear-horario-table">
              <thead>
                <tr>
                  <th>Servicio</th>
                  <th>Día</th>
                  <th>Horario</th>
                  <th>Descanso</th>
                  <th>Estado</th>
                  <th>Tipo</th>
                </tr>
              </thead>
              <tbody>
                {horarios.map((horario) => (
                  <tr key={horario.id_horario}>
                    <td>{horario.servicio?.nombre_servicio || 'Servicio no disponible'}</td>
                    <td>{horario.dia_semana}</td>
                    <td>{formatTime(horario.hora_inicio)} - {formatTime(horario.hora_fin)}</td>
                    <td>
                      {horario.descanso_inicio && horario.descanso_fin
                        ? `${formatTime(horario.descanso_inicio)} - ${formatTime(horario.descanso_fin)}`
                        : 'Sin descanso'}
                    </td>
                    <td>{horario.disponibilidad ? 'Disponible' : 'No disponible'}</td>
                    <td>{horario.es_emergencia ? 'Emergencia' : 'Regular'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}

export default CrearHorario
