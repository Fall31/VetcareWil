export function validateHorarioForm(formData) {
  if (!formData.id_servicio || !formData.dia_semana) {
    return 'Selecciona un servicio y un día de la semana.'
  }

  if (!formData.hora_inicio || !formData.hora_fin || formData.hora_fin <= formData.hora_inicio) {
    return 'La hora de fin debe ser posterior a la hora de inicio.'
  }

  const hasBreakStart = Boolean(formData.descanso_inicio)
  const hasBreakEnd = Boolean(formData.descanso_fin)
  if (hasBreakStart !== hasBreakEnd) {
    return 'Completa ambas horas del descanso o deja las dos vacías.'
  }

  if (hasBreakStart && (
    formData.descanso_inicio < formData.hora_inicio
    || formData.descanso_fin > formData.hora_fin
    || formData.descanso_inicio >= formData.descanso_fin
  )) {
    return 'El descanso debe quedar dentro del horario y tener una duración válida.'
  }

  return ''
}

export function toHorarioPayload(formData) {
  return {
    id_servicio: Number(formData.id_servicio),
    dia_semana: formData.dia_semana,
    hora_inicio: formData.hora_inicio,
    hora_fin: formData.hora_fin,
    descanso_inicio: formData.descanso_inicio || null,
    descanso_fin: formData.descanso_fin || null,
    disponibilidad: formData.disponibilidad,
    es_emergencia: formData.es_emergencia,
  }
}
