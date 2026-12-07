process.env.USE_MOCK = 'true'

const request = require('supertest')
const app = require('../../server')

const {
  makeCreateCliente,
  makeListClientes,
} = require('../../src/usecases/clienteUsecases')
const {
  makeCreateProducto,
  makeListProductos,
} = require('../../src/usecases/productoUsecases')
const {
  makeCreateServicio,
  makeListServicios,
} = require('../../src/usecases/servicioUsecases')
const {
  makeCreateMascota,
  makeListMascotasByCliente,
  makeUpdateMascota,
  makeDeleteMascota,
} = require('../../src/usecases/mascotaUsecases')
const {
  makeCreateReserva,
  makeListReservasByCliente,
} = require('../../src/usecases/reservaUsecases')
const {
  makeGetCarritoActivo,
  makeAgregarAlCarrito,
  makeVaciarCarrito,
} = require('../../src/usecases/carritoUsecases')

const mockCliente = require('../../src/frameworks/mockClienteAdapter')
const mockProducto = require('../../src/frameworks/mockProductoAdapter')
const mockServicio = require('../../src/frameworks/mockServicioAdapter')
const mockMascota = require('../../src/frameworks/mockMascotaAdapter')
const mockReserva = require('../../src/frameworks/mockReservaAdapter')
const mockCarrito = require('../../src/frameworks/mockCarritoAdapter')

beforeEach(() => {
  mockCliente.__reset()
  mockProducto.__reset()
  mockServicio.__reset()
  mockMascota.__reset()
  mockReserva.__reset()
  mockCarrito.__reset()
})

describe('Pruebas de integracion organizadas por historias de usuario', () => {
  describe('HU-01 y HU-02 (parcial): registros de cliente en el backend', () => {
    test('HTTP: rechaza el registro de cliente con un cuerpo vacio', async () => {
      const response = await request(app).post('/api/cliente').send({})

      expect(response.status).toBe(400)
      expect(response.body.error).toMatch(/Body vac[ií]o/i)
    })

    test('HTTP: crea y lista registros de clientes', async () => {
      const createResponse = await request(app)
        .post('/api/cliente')
        .send({ nombre: 'Carla', email: 'carla@vet.com' })

      expect(createResponse.status).toBe(201)
      expect(createResponse.body.inserted[0].nombre).toBe('Carla')

      const listResponse = await request(app).get('/api/cliente')

      expect(listResponse.status).toBe(200)
      expect(listResponse.body.clientes).toEqual(
        expect.arrayContaining([expect.objectContaining({ nombre: 'Carla' })])
      )
    })

    test('Caso de uso: valida, crea y lista registros de clientes', async () => {
      const createCliente = makeCreateCliente({ clienteRepository: mockCliente })
      const listClientes = makeListClientes({ clienteRepository: mockCliente })

      const invalidResult = await createCliente({ payload: { email: 'sin-nombre@vet.com' } })
      expect(invalidResult.success).toBe(false)
      expect(invalidResult.errors).toContain('nombre es requerido')

      const createResult = await createCliente({
        payload: { nombre: 'Mia', email: 'mia@vet.com' },
      })
      expect(createResult.success).toBe(true)

      const listResult = await listClientes({})
      expect(listResult.success).toBe(true)
      expect(listResult.data).toHaveLength(1)
    })
  })

  describe('HU-04: gestion de mascotas', () => {
    test('HTTP: crea y consulta mascotas del cliente', async () => {
      const createResponse = await request(app)
        .post('/api/mascotas')
        .send({ ci_cliente: 'C100', nombre_mascota: 'Loki', especie: 'Perro' })

      expect(createResponse.status).toBe(201)
      expect(createResponse.body.success).toBe(true)
      expect(createResponse.body.mascota.nombre_mascota).toBe('Loki')

      const listResponse = await request(app).get('/api/mascotas/C100')
      expect(listResponse.status).toBe(200)
      expect(listResponse.body.mascotas).toEqual([
        expect.objectContaining({ nombre_mascota: 'Loki' }),
      ])
    })

    test('HTTP: actualiza y elimina una mascota', async () => {
      const createResponse = await request(app)
        .post('/api/mascotas')
        .send({ ci_cliente: 'C120', nombre_mascota: 'Oso', especie: 'Perro' })
      const mascotaId = createResponse.body.mascota.ci_mascota

      const updateResponse = await request(app)
        .put(`/api/mascotas/${mascotaId}`)
        .send({ nombre_mascota: 'Osito' })
      expect(updateResponse.status).toBe(200)
      expect(updateResponse.body.data[0].nombre_mascota).toBe('Osito')

      const deleteResponse = await request(app).delete(`/api/mascotas/${mascotaId}`)
      expect(deleteResponse.status).toBe(200)
      expect(deleteResponse.body.success).toBe(true)
    })

    test('Caso de uso: crea, consulta, actualiza y elimina mascotas', async () => {
      const createMascota = makeCreateMascota({ mascotaRepository: mockMascota })
      const listMascotas = makeListMascotasByCliente({ mascotaRepository: mockMascota })
      const updateMascota = makeUpdateMascota({ mascotaRepository: mockMascota })
      const deleteMascota = makeDeleteMascota({ mascotaRepository: mockMascota })

      const createResult = await createMascota({
        payload: { ci_cliente: 'C001', nombre_mascota: 'Rex', especie: 'Perro' },
      })
      expect(createResult.success).toBe(true)

      const mascotaId = createResult.data[0].ci_mascota
      const listResult = await listMascotas({ ci_cliente: 'C001' })
      expect(listResult.data).toEqual([
        expect.objectContaining({ nombre_mascota: 'Rex' }),
      ])

      const updateResult = await updateMascota({
        ci_mascota: mascotaId,
        updates: { nombre_mascota: 'Rexito' },
      })
      expect(updateResult.data[0].nombre_mascota).toBe('Rexito')

      const deleteResult = await deleteMascota({ ci_mascota: mascotaId })
      expect(deleteResult.success).toBe(true)
    })
  })

  describe('HU-05 y HU-14: consulta y gestion de servicios', () => {
    test('HTTP: crea y consulta servicios disponibles', async () => {
      const createResponse = await request(app)
        .post('/api/servicios')
        .send({ nombre_servicio: 'Vacunacion', precio_base: 50 })

      expect(createResponse.status).toBe(201)
      expect(createResponse.body.inserted[0].nombre_servicio).toBe('Vacunacion')

      const listResponse = await request(app).get('/api/servicios')
      expect(listResponse.status).toBe(200)
      expect(listResponse.body.servicios).toEqual([
        expect.objectContaining({ nombre_servicio: 'Vacunacion' }),
      ])
    })

    test('Caso de uso: valida y lista los servicios del repositorio', async () => {
      const createServicio = makeCreateServicio({ servicioRepository: mockServicio })
      const listServicios = makeListServicios({ servicioRepository: mockServicio })

      const invalidResult = await createServicio({ payload: { precio_base: 25 } })
      expect(invalidResult.success).toBe(false)
      expect(invalidResult.errors).toContain('nombre_servicio es requerido')

      const createResult = await createServicio({
        payload: { nombre_servicio: 'Consulta', precio_base: 40 },
      })
      expect(createResult.success).toBe(true)

      const listResult = await listServicios({})
      expect(listResult.data).toEqual([
        expect.objectContaining({ nombre_servicio: 'Consulta' }),
      ])
    })
  })

  describe('HU-06: creacion de reservas', () => {
    test('HTTP: crea una reserva con mascota, servicio, fecha y hora', async () => {
      const response = await request(app).post('/api/reservas').send({
        ci_mascota: 'M012',
        id_servicio: 'S005',
        fecha_reserva: '2026-12-10',
        hora_reserva: '10:00',
      })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.reserva[0]).toEqual(expect.objectContaining({
        ci_mascota: 'M012',
        id_servicio: 'S005',
        hora_reserva: '10:00',
      }))
    })

    test('HTTP: rechaza una reserva sin los datos requeridos', async () => {
      const response = await request(app).post('/api/reservas').send({
        ci_mascota: 'M012',
        fecha_reserva: '2026-12-10',
      })

      expect(response.status).toBe(400)
      expect(response.body.error).toContain('id_servicio es requerido')
    })

    test('Caso de uso: valida los datos antes de guardar una reserva', async () => {
      const createReserva = makeCreateReserva({ reservaRepository: mockReserva })

      const invalidResult = await createReserva({
        payload: { ci_mascota: 'M012', fecha_reserva: '2026-12-10' },
      })
      expect(invalidResult.success).toBe(false)
      expect(invalidResult.errors).toContain('id_servicio es requerido')

      const createResult = await createReserva({
        payload: {
          ci_mascota: 'M012',
          id_servicio: 'S005',
          fecha_reserva: '2026-12-10',
        },
      })
      expect(createResult.success).toBe(true)
    })
  })

  describe('HU-07: consulta de reservas del cliente', () => {
    test('HTTP: devuelve el listado de reservas proporcionado por el repositorio mock', async () => {
      await request(app).post('/api/reservas').send({
        ci_mascota: 'M014',
        id_servicio: 'S007',
        fecha_reserva: '2026-12-11',
      })

      const response = await request(app).get('/api/reservas/C009')

      expect(response.status).toBe(200)
      expect(response.body.reservas).toEqual([
        expect.objectContaining({ ci_mascota: 'M014', id_servicio: 'S007' }),
      ])
    })

    test('Caso de uso: lista reservas usando el repositorio', async () => {
      const createReserva = makeCreateReserva({ reservaRepository: mockReserva })
      const listReservas = makeListReservasByCliente({ reservaRepository: mockReserva })
      await createReserva({
        payload: {
          ci_mascota: 'M014',
          id_servicio: 'S007',
          fecha_reserva: '2026-12-11',
        },
      })

      const result = await listReservas({ ci_cliente: 'C009' })

      expect(result.success).toBe(true)
      expect(result.data).toEqual([
        expect.objectContaining({ ci_mascota: 'M014', id_servicio: 'S007' }),
      ])
    })
  })

  describe('HU-09: consulta de productos', () => {
    test('HTTP: crea y consulta productos del catalogo', async () => {
      const createResponse = await request(app)
        .post('/api/productos')
        .send({ nombre_producto: 'Cama', precio: 120 })

      expect(createResponse.status).toBe(201)
      expect(createResponse.body.inserted[0].nombre_producto).toBe('Cama')

      const listResponse = await request(app).get('/api/productos')
      expect(listResponse.status).toBe(200)
      expect(listResponse.body.productos).toEqual([
        expect.objectContaining({ nombre_producto: 'Cama' }),
      ])
    })

    test('Caso de uso: valida el precio y lista productos existentes', async () => {
      const createProducto = makeCreateProducto({ productoRepository: mockProducto })
      const listProductos = makeListProductos({ productoRepository: mockProducto })

      const invalidResult = await createProducto({
        payload: { nombre_producto: 'Arena', precio: 'barato' },
      })
      expect(invalidResult.success).toBe(false)
      expect(invalidResult.errors).toContain('precio inválido')

      const createResult = await createProducto({
        payload: { nombre_producto: 'Juguete', precio: 30 },
      })
      expect(createResult.success).toBe(true)

      const listResult = await listProductos({})
      expect(listResult.data).toEqual([
        expect.objectContaining({ nombre_producto: 'Juguete' }),
      ])
    })
  })

  describe('HU-10: gestion del carrito', () => {
    test('HTTP: agrega productos, consulta el carrito y lo vacia', async () => {
      const addResponse = await request(app).post('/api/carrito/agregar').send({
        ci_cliente: 'C150',
        id_producto: 'P150',
        cantidad: 2,
      })
      expect(addResponse.status).toBe(200)
      expect(addResponse.body.success).toBe(true)

      const getResponse = await request(app).get('/api/carrito/C150')
      expect(getResponse.status).toBe(200)
      expect(getResponse.body.carrito.detalle_carrito).toHaveLength(1)

      const clearResponse = await request(app).delete('/api/carrito/C150')
      expect(clearResponse.status).toBe(200)
      expect(clearResponse.body.success).toBe(true)

      const emptyResponse = await request(app).get('/api/carrito/C150')
      expect(emptyResponse.body.carrito).toBeNull()
    })

    test('Caso de uso: agrega, consulta y vacia el carrito activo', async () => {
      const agregar = makeAgregarAlCarrito({ carritoRepository: mockCarrito })
      const getCarrito = makeGetCarritoActivo({ carritoRepository: mockCarrito })
      const vaciarCarrito = makeVaciarCarrito({ carritoRepository: mockCarrito })

      const addResult = await agregar({
        ci_cliente: 'C003',
        id_producto: 'P01',
        cantidad: 2,
      })
      expect(addResult.success).toBe(true)

      const cartResult = await getCarrito({ ci_cliente: 'C003' })
      expect(cartResult.data.detalle_carrito).toHaveLength(1)

      const clearResult = await vaciarCarrito({ ci_cliente: 'C003' })
      expect(clearResult.success).toBe(true)

      const emptyResult = await getCarrito({ ci_cliente: 'C003' })
      expect(emptyResult.data).toBeNull()
    })
  })

  describe('Rutas de infraestructura fuera de las HU funcionales', () => {
    test('GET / confirma que el servidor esta funcionando', async () => {
      const response = await request(app).get('/')

      expect(response.status).toBe(200)
      expect(response.text).toContain('Servidor backend funcionando')
    })

    test('GET /api/saludo devuelve el mensaje JSON de la API', async () => {
      const response = await request(app).get('/api/saludo')

      expect(response.status).toBe(200)
      expect(response.body.mensaje).toBe('Hola desde el backend de JavaScript')
    })
  })
})
