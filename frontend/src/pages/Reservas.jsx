import React, { useState, useEffect, useCallback } from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import supabaseServices from '../services/supabase'
import { formatDateForDatabase, getFutureReservationSlots } from '../utils/reservationSlots'
import './Reservas.css'

const Reservas = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const [reservas, setReservas] = useState([])
  const [servicios, setServicios] = useState([])
  const [mascotas, setMascotas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showModal, setShowModal] = useState(Boolean(location.state?.servicioSeleccionado))
  const [cliente, setCliente] = useState(null)
  const [availableSlots, setAvailableSlots] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(false)
  const [availabilityError, setAvailabilityError] = useState('')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  
  // Form data para nueva reserva
  const [formData, setFormData] = useState({
    ci_mascota: '',
    id_servicio: location.state?.servicioSeleccionado?.id_servicio
      ? String(location.state.servicioSeleccionado.id_servicio)
      : '',
    fecha_reserva: '',
    hora_reserva: '',
    comentarios: ''
  })

  useEffect(() => {
    let active = true

    if (!showModal || !formData.fecha_reserva || !formData.id_servicio) {
      setAvailableSlots([])
      setAvailabilityError('')
      setAvailabilityLoading(false)
      return undefined
    }

    async function cargarHorasDisponibles() {
      setAvailabilityLoading(true)
      setAvailabilityError('')
      setAvailableSlots([])

      try {
        const { data, error: slotsError } = await supabase.rpc(
          'get_available_reservation_slots',
          {
            p_fecha_reserva: formData.fecha_reserva,
            p_id_servicio: Number(formData.id_servicio),
          }
        )
        if (slotsError) throw slotsError
        if (!active) return

        const slots = getFutureReservationSlots(data, formData.fecha_reserva)
        setAvailableSlots(slots)
        setFormData((current) => ({
          ...current,
          hora_reserva: slots.includes(current.hora_reserva) ? current.hora_reserva : '',
        }))
      } catch (slotsError) {
        console.error('Error al consultar horas disponibles:', slotsError)
        if (active) {
          setAvailabilityError(
            slotsError.message || 'No se pudieron consultar las horas disponibles.'
          )
        }
      } finally {
        if (active) setAvailabilityLoading(false)
      }
    }

    cargarHorasDisponibles()
    return () => {
      active = false
    }
  }, [formData.fecha_reserva, formData.id_servicio, showModal])

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Obtener usuario autenticado
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError

      if (!user) {
        navigate('/iniciar-sesion')
        return
      }

      const { data: clienteData, error: clientError } = await supabase
        .from('cliente')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()
      if (clientError) throw clientError
      if (!clienteData) throw new Error('No se encontró el perfil de cliente asociado a tu cuenta.')
      setCliente(clienteData)

      const [mascotasData, serviciosData, reservasResult] = await Promise.all([
        supabaseServices.mascotas.getByCliente(clienteData.ci_cliente),
        supabaseServices.servicios.getAll(),
        supabase
          .from('reserva')
          .select(`
            *,
            mascota!inner(nombre_mascota, especie, raza, ci_cliente),
            servicio(nombre_servicio, precio_base, duracion)
          `)
          .eq('mascota.ci_cliente', clienteData.ci_cliente)
          .order('fecha_reserva', { ascending: false }),
      ])

      if (reservasResult.error) throw reservasResult.error
      setMascotas(mascotasData || [])
      setServicios((serviciosData || []).filter((service) => service.estado_servicio === 'activo'))
      setReservas(reservasResult.data || [])
    } catch (err) {
      console.error('Error cargando datos:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!cliente) {
      setFormError('Debes iniciar sesión como cliente para crear una reserva.')
      return
    }
    if (!formData.ci_mascota || !formData.id_servicio || !formData.fecha_reserva || !formData.hora_reserva) {
      setFormError('Selecciona una mascota, un servicio, una fecha y una hora disponible.')
      return
    }

    setSaving(true)
    setFormError('')
    try {
      const { error: reservationError } = await supabase.rpc(
        'create_customer_reservation',
        {
          p_ci_mascota: formData.ci_mascota,
          p_id_servicio: Number(formData.id_servicio),
          p_fecha_reserva: formData.fecha_reserva,
          p_hora_reserva: formData.hora_reserva,
          p_comentarios: formData.comentarios.trim() || null,
        }
      )
      if (reservationError) throw reservationError

      alert('✅ Reserva creada exitosamente')
      setShowModal(false)
      setFormData({
        ci_mascota: '',
        id_servicio: '',
        fecha_reserva: '',
        hora_reserva: '',
        comentarios: ''
      })
      await cargarDatos()
    } catch (err) {
      console.error('Error creando reserva:', err)
      setFormError(err.message || 'No se pudo crear la reserva.')
      if (err.code === '23P01') {
        setFormData((current) => ({ ...current, hora_reserva: '' }))
        try {
          const { data, error: slotsError } = await supabase.rpc(
            'get_available_reservation_slots',
            {
              p_fecha_reserva: formData.fecha_reserva,
              p_id_servicio: Number(formData.id_servicio),
            }
          )
          if (slotsError) throw slotsError

          setAvailableSlots(getFutureReservationSlots(data, formData.fecha_reserva))
        } catch (refreshError) {
          console.error('Error al actualizar horas disponibles:', refreshError)
          setAvailabilityError('No se pudieron actualizar las horas disponibles. Vuelve a elegir la fecha.')
        }
      }
    } finally {
      setSaving(false)
    }
  }

  const cancelarReserva = async (idReserva) => {
    if (!window.confirm('¿Estás seguro de cancelar esta reserva?')) return

    try {
      const { error } = await supabase
        .from('reserva')
        .update({ estado_reserva: 'cancelada' })
        .eq('id_reserva', idReserva)

      if (error) throw error

      alert('Reserva cancelada')
      cargarDatos()
    } catch (err) {
      console.error('Error cancelando reserva:', err)
      alert('Error al cancelar: ' + err.message)
    }
  }

  if (loading) {
    return (
      <div className="reservas-page">
        <div className="loading-spinner">Cargando reservas...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="reservas-page">
        <div className="error-message">Error: {error}</div>
      </div>
    )
  }

  return (
    <div className="reservas-page">
      <div className="page-header">
        <h1>Mis Reservas</h1>
        <p className="subtitle">Gestiona tus citas veterinarias</p>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          + Nueva Reserva
        </button>
      </div>

      <div className="reservas-list">
        {reservas.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <p>No tienes reservas programadas</p>
            <button className="btn-secondary" onClick={() => setShowModal(true)}>
              Crear mi primera reserva
            </button>
          </div>
        ) : (
          reservas.map((r) => {
            const fechaReserva = new Date(`${r.fecha_reserva}T00:00:00`)
            const horaReserva = String(r.hora_reserva || '').slice(0, 5)
            const isPast = new Date(`${r.fecha_reserva}T${horaReserva || '00:00'}:00`) < new Date()
            
            return (
              <div key={r.id_reserva} className={`reserva-card ${isPast ? 'past' : ''}`}>
                <div className="reserva-header">
                  <div className="reserva-icon">🐾</div>
                  <div className="reserva-info">
                    <h3>{r.mascota?.nombre_mascota || 'Mascota'}</h3>
                    <p className="reserva-especie">{r.mascota?.especie} • {r.mascota?.raza || 'Sin raza'}</p>
                  </div>
                  <span className={`status-badge ${r.estado_reserva}`}>
                    {r.estado_reserva}
                  </span>
                </div>
                
                <div className="reserva-body">
                  <div className="reserva-detail">
                    <span className="icon">🏥</span>
                    <div>
                      <strong>Servicio:</strong>
                      <p>{r.servicio?.nombre_servicio || '-'}</p>
                    </div>
                  </div>
                  
                  <div className="reserva-detail">
                    <span className="icon">📅</span>
                    <div>
                      <strong>Fecha:</strong>
                      <p>{fechaReserva.toLocaleDateString('es-ES', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</p>
                    </div>
                  </div>
                  
                  <div className="reserva-detail">
                    <span className="icon">⏰</span>
                    <div>
                      <strong>Hora:</strong>
                      <p>{r.hora_reserva}</p>
                    </div>
                  </div>

                  {r.servicio?.duracion && (
                    <div className="reserva-detail">
                      <span className="icon">⏱️</span>
                      <div>
                        <strong>Duración:</strong>
                        <p>{r.servicio.duracion} minutos</p>
                      </div>
                    </div>
                  )}

                  {r.comentarios && (
                    <div className="reserva-detail full-width">
                      <span className="icon">💬</span>
                      <div>
                        <strong>Comentarios:</strong>
                        <p>{r.comentarios}</p>
                      </div>
                    </div>
                  )}
                </div>

                {r.estado_reserva === 'pendiente' && !isPast && (
                  <div className="reserva-actions">
                    <button 
                      className="btn-cancel"
                      onClick={() => cancelarReserva(r.id_reserva)}
                    >
                      Cancelar Reserva
                    </button>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Modal para crear nueva reserva */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nueva Reserva</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="reserva-form">
              <div className="form-group">
                <label htmlFor="mascota">Mascota *</label>
                <select
                  id="mascota"
                  required
                  value={formData.ci_mascota}
                  onChange={(e) => setFormData({...formData, ci_mascota: e.target.value})}
                >
                  <option value="">
                    {mascotas.length ? 'Selecciona una mascota' : 'No tienes mascotas registradas'}
                  </option>
                  {mascotas.map(m => (
                    <option key={m.ci_mascota} value={m.ci_mascota}>
                      {m.nombre_mascota} ({m.especie})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="servicio">Servicio *</label>
                <select
                  id="servicio"
                  required
                  value={formData.id_servicio}
                  onChange={(e) => {
                    setFormData((current) => ({
                      ...current,
                      id_servicio: e.target.value,
                      hora_reserva: '',
                    }))
                    setFormError('')
                  }}
                >
                  <option value="">
                    {servicios.length ? 'Selecciona un servicio' : 'No hay servicios activos'}
                  </option>
                  {servicios.map(s => (
                    <option key={s.id_servicio} value={s.id_servicio}>
                      {s.nombre_servicio} - Bs. {Number(s.precio_base).toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="fecha">Fecha *</label>
                  <DatePicker
                    id="fecha"
                    selected={formData.fecha_reserva ? new Date(`${formData.fecha_reserva}T00:00:00`) : null}
                    onChange={(date) => {
                      setFormData((current) => ({
                        ...current,
                        fecha_reserva: date ? formatDateForDatabase(date) : '',
                        hora_reserva: '',
                      }))
                      setFormError('')
                    }}
                    dateFormat="dd/MM/yyyy"
                    placeholderText="Seleccionar fecha"
                    minDate={new Date()}
                    className="date-picker-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="hora">Hora disponible *</label>
                  <select
                    id="hora"
                    required
                    value={formData.hora_reserva}
                    disabled={!formData.fecha_reserva || !formData.id_servicio || availabilityLoading || !availableSlots.length}
                    onChange={(e) => {
                      setFormData((current) => ({ ...current, hora_reserva: e.target.value }))
                      setFormError('')
                    }}
                  >
                    <option value="">
                      {availabilityLoading
                        ? 'Buscando horas disponibles...'
                        : !formData.id_servicio || !formData.fecha_reserva
                          ? 'Selecciona servicio y fecha'
                          : availableSlots.length
                            ? 'Selecciona una hora'
                            : 'No hay horas disponibles'}
                    </option>
                    {availableSlots.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              {availabilityError && (
                <p className="reservation-form-alert" role="alert">{availabilityError}</p>
              )}
              {formData.fecha_reserva && formData.id_servicio && !availabilityLoading
                && !availabilityError && availableSlots.length === 0 && (
                  <p className="availability-message">
                    No hay horarios disponibles para ese servicio y fecha. Los turnos respetan una hora de separación.
                  </p>
                )}

              {formData.fecha_reserva && formData.id_servicio && availableSlots.length > 0 && (
                <p className="availability-message">
                  Las horas disponibles consideran los horarios asignados y dejan al menos una hora entre reservas.
                </p>
              )}

              {formError && <p className="reservation-form-alert" role="alert">{formError}</p>}

              <div className="form-group">
                <label htmlFor="comentarios">Comentarios</label>
                <textarea
                  id="comentarios"
                  rows="3"
                  placeholder="Información adicional sobre la reserva..."
                  value={formData.comentarios}
                  onChange={(e) => setFormData({...formData, comentarios: e.target.value})}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving || availabilityLoading || !mascotas.length || !servicios.length}
                >
                  {saving ? 'Guardando...' : 'Crear Reserva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reservas
