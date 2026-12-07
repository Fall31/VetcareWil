import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { Mascota } from '../../src/domain/Mascota.js'
import { Producto } from '../../src/domain/Producto.js'
import { Servicio } from '../../src/domain/Servicio.js'
import { filterBlogArticles } from '../../src/utils/blogArticles.js'
import { getCartTotal, mapLocalCartItems } from '../../src/utils/cartItems.js'
import { summarizeInventory } from '../../src/utils/inventorySummary.js'
import { formatDateForDatabase, getFutureReservationSlots } from '../../src/utils/reservationSlots.js'
import { isRolePathAllowed } from '../../src/utils/roleAccess.js'
import { formatPrescriptionNotes } from '../../src/utils/prescriptionNotes.js'
import { toHorarioPayload, validateHorarioForm } from '../../src/utils/horarioForm.js'

describe('Pruebas unitarias ordenadas por historias de usuario', () => {
  describe('HU-03: navegación según rol', () => {
    it('permite rutas de trabajo del personal y redirige rutas administrativas de cliente', () => {
      assert.equal(isRolePathAllowed('personal', '/recetas-tratamientos'), true)
      assert.equal(isRolePathAllowed('personal', '/mis-horarios'), true)
      assert.equal(isRolePathAllowed('cliente', '/reportes-admin'), false)
      assert.equal(isRolePathAllowed('cliente', '/historial-medico-personal'), false)
    })
  })

  describe('HU-04: datos de mascotas', () => {
    it('calcula la edad antes y después del cumpleaños de este año', () => {
      const today = new Date()
      const birthYear = today.getFullYear() - 3
      const birthday = new Date(birthYear, today.getMonth(), today.getDate())
      const nextBirthday = new Date(birthYear, today.getMonth(), today.getDate() + 1)

      assert.equal(new Mascota({ fecha_nacimiento: birthday }).edad, 3)
      assert.equal(new Mascota({ fecha_nacimiento: nextBirthday }).edad, 2)
    })

    it('adapta las claves de la mascota y su propietario desde la respuesta de API', () => {
      const mascota = Mascota.fromAPI({
        ci_mascota: 35,
        ci_cliente: 'CLI-01',
        nombre_mascota: 'Luna',
        especie: 'Perro',
      })

      assert.equal(mascota.id, 35)
      assert.equal(mascota.clienteId, 'CLI-01')
      assert.equal(mascota.nombre, 'Luna')
    })
  })

  describe('HU-05 y HU-14: servicios veterinarios', () => {
    it('interpreta correctamente servicios activos e inactivos del catálogo', () => {
      const activeService = Servicio.fromAPI({
        id_servicio: 7,
        nombre_servicio: 'Consulta general',
        precio_base: 80,
        estado_servicio: 'activo',
      })
      const inactiveService = Servicio.fromAPI({
        id_servicio: 8,
        nombre_servicio: 'Servicio suspendido',
        precio_base: 40,
        estado_servicio: 'suspendido',
      })

      assert.equal(activeService.activo, true)
      assert.equal(inactiveService.activo, false)
      assert.equal(activeService.precioFormateado, '$80.00')
    })
  })

  describe('HU-06 y HU-07: disponibilidad de reservas', () => {
    it('formatea fechas locales sin desplazarlas por UTC', () => {
      assert.equal(formatDateForDatabase(new Date(2026, 11, 4, 0, 30)), '2026-12-04')
    })

    it('elimina horas transcurridas hoy y conserva las posteriores', () => {
      const now = new Date(2026, 11, 4, 10, 30)
      assert.deepEqual(getFutureReservationSlots([
        { hora_reserva: '10:00:00' },
        { hora_reserva: '10:30:00' },
        { hora_reserva: '11:00:00' },
      ], '2026-12-04', now), ['11:00'])
    })

    it('conserva los horarios devueltos por la RPC para una fecha futura', () => {
      const now = new Date(2026, 11, 4, 23, 0)
      assert.deepEqual(getFutureReservationSlots([
        { hora_reserva: '08:00:00' },
        { hora_reserva: '12:30:00' },
      ], '2026-12-05', now), ['08:00', '12:30'])
    })
  })

  describe('HU-09: datos de productos', () => {
    it('adapta el producto del catálogo y formatea su precio', () => {
      const product = Producto.fromAPI({
        id_producto: 51,
        nombre_producto: 'Croquetas para perro',
        precio: 120,
        descripcion: 'Alimento balanceado',
      })

      assert.equal(product.id, 51)
      assert.equal(product.nombre, 'Croquetas para perro')
      assert.equal(product.precioFormateado, '$120.00')
    })
  })

  describe('HU-10: resumen del carrito', () => {
    it('calcula subtotales e IDs para las filas guardadas en localStorage', () => {
      const items = mapLocalCartItems([
        { id_producto: 51, nombre: 'Croquetas', precio: 120, cantidad: 2 },
        { id_producto: 52, nombre: 'Juguete', precio: 35, cantidad: 1 },
      ])

      assert.deepEqual(items.map(({ id, subtotal }) => ({ id, subtotal })), [
        { id: 51, subtotal: 240 },
        { id: 52, subtotal: 35 },
      ])
      assert.equal(getCartTotal(items), 275)
      assert.equal(getCartTotal([]), 0)
    })
  })

  describe('HU-11: búsqueda de artículos publicados', () => {
    const articles = [
      { titulo: 'Cuidados diarios', contenido: 'Recomendaciones para mascotas', categoria: 'Bienestar' },
      { titulo: 'Alimentación', contenido: 'Dieta saludable para perros', categoria: 'Salud' },
    ]

    it('busca en título, contenido o categoría sin distinguir mayúsculas', () => {
      assert.deepEqual(
        filterBlogArticles(articles, ' SALUD ').map((article) => article.titulo),
        ['Alimentación']
      )
      assert.deepEqual(
        filterBlogArticles(articles, 'bienestar').map((article) => article.titulo),
        ['Cuidados diarios']
      )
    })

    it('combina correctamente texto y categoría', () => {
      assert.deepEqual(filterBlogArticles(articles, 'perros', 'Bienestar'), [])
      assert.deepEqual(
        filterBlogArticles(articles, '', 'Bienestar').map((article) => article.titulo),
        ['Cuidados diarios']
      )
    })
  })

  describe('HU-15 y HU-27: resumen de inventario', () => {
    it('cuenta inventario y stock bajo, incluidos valores nulos', () => {
      assert.deepEqual(summarizeInventory([
        { stock_actual: 3, stock_minimo: 5 },
        { stock_actual: 5, stock_minimo: 5 },
        { stock_actual: 9, stock_minimo: 4 },
        { stock_actual: null, stock_minimo: 0 },
      ]), { total: 4, lowStock: 3 })
      assert.deepEqual(summarizeInventory([]), { total: 0, lowStock: 0 })
    })
  })

  describe('HU-17 y HU-18: contenido de recetas médicas', () => {
    it('incluye diagnóstico, duración, indicaciones y los medicamentos prescritos', () => {
      const notes = formatPrescriptionNotes({
        diagnosis: 'Dermatitis leve',
        durationDays: '5',
        instructions: 'Aplicar después de comer',
        products: [{ id_producto: '53', cantidad: 1, dosis: '250 mg', frecuencia: 'cada 12 h' }],
        availableProducts: [{ id_producto: 53, nombre_producto: 'Antibiótico veterinario' }],
      })

      assert.match(notes, /Diagnóstico: Dermatitis leve/)
      assert.match(notes, /Duración del tratamiento: 5 días/)
      assert.match(notes, /Indicaciones: Aplicar después de comer/)
      assert.match(notes, /1\. Antibiótico veterinario[\s\S]*Cantidad: 1[\s\S]*Dosis: 250 mg[\s\S]*Frecuencia: cada 12 h/)
    })

    it('aplica textos predeterminados cuando faltan duración o indicaciones', () => {
      const notes = formatPrescriptionNotes({
        diagnosis: 'Control',
        durationDays: '',
        instructions: '',
        products: [],
        availableProducts: [],
      })

      assert.match(notes, /Duración del tratamiento: No especificado días/)
      assert.match(notes, /Indicaciones: Sin indicaciones adicionales/)
    })
  })

  describe('HU-23: creación de horarios base', () => {
    const validSchedule = {
      id_servicio: '12',
      dia_semana: 'Lunes',
      hora_inicio: '09:00',
      hora_fin: '17:00',
      descanso_inicio: '12:00',
      descanso_fin: '13:00',
      disponibilidad: true,
      es_emergencia: false,
    }

    it('acepta un horario válido y un descanso dentro del turno', () => {
      assert.equal(validateHorarioForm(validSchedule), '')
    })

    it('rechaza turnos invertidos y descansos incompletos o fuera del horario', () => {
      assert.match(validateHorarioForm({ ...validSchedule, hora_fin: '09:00' }), /posterior/)
      assert.match(validateHorarioForm({ ...validSchedule, descanso_fin: '' }), /ambas horas del descanso/)
      assert.match(
        validateHorarioForm({ ...validSchedule, descanso_inicio: '16:00', descanso_fin: '18:00' }),
        /dentro del horario/
      )
    })

    it('convierte el servicio a número y los descansos opcionales vacíos a null', () => {
      assert.deepEqual(toHorarioPayload({
        ...validSchedule,
        descanso_inicio: '',
        descanso_fin: '',
      }), {
        id_servicio: 12,
        dia_semana: 'Lunes',
        hora_inicio: '09:00',
        hora_fin: '17:00',
        descanso_inicio: null,
        descanso_fin: null,
        disponibilidad: true,
        es_emergencia: false,
      })
    })
  })

  describe('HU-28: protección de rutas administrativas', () => {
    it('permite rutas administrativas al administrador y las deniega a clientes', () => {
      assert.equal(isRolePathAllowed('administrador', '/reportes-admin'), true)
      assert.equal(isRolePathAllowed('cliente', '/reportes-admin'), false)
      assert.equal(isRolePathAllowed('cliente', '/articulos-blog/20/editar'), true)
    })
  })
})
