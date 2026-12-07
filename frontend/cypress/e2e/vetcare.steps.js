/* global cy, Cypress, expect */

import { When } from '@badeball/cypress-cucumber-preprocessor'

const currentUserIds = {
  cliente: 'cypress-client-user',
  personal: 'cypress-staff-user',
  administrador: 'cypress-admin-user',
}

const staffUserId = 'cypress-staff-user'
const otherClientUserId = 'cypress-other-client-user'

function createTestData(role) {
  const user = {
    id: currentUserIds[role],
    email: `${role}@vetcare.test`,
    aud: 'authenticated',
    role: 'authenticated',
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: {},
  }
  const cliente = {
    ci_cliente: 'CLI-01',
    user_id: currentUserIds.cliente,
    correo_cliente: 'cliente@vetcare.test',
    nombre_cliente: 'Ana',
    primer_apellido: 'López',
    segundo_apellido: 'Díaz',
    telefono_cliente: '70000001',
    telefono: '70000001',
    direccion: 'Calle 1',
    nit: '12345',
    genero: 'F',
  }
  const personal = {
    ci_personal: 'PER-01',
    user_id: currentUserIds.personal,
    correo_personal: 'personal@vetcare.test',
    nombre_personal: 'Dra. Vet',
    primer_apellido: 'Pérez',
    segundo_apellido: 'Gómez',
    telefono: '70000002',
    correo: 'personal@vetcare.test',
    direccion: 'Calle 2',
    titulo_universitario: 'Veterinaria',
    anos_experiencia: 5,
    numero_licencia: 'VET-01',
    fecha_contratacion: '2022-01-01',
    id_cargo: 1,
    cargo: { nombre_cargo: 'Veterinaria' },
  }
  const administrador = {
    ci_administrador: 'ADM-01',
    user_id: currentUserIds.administrador,
    correo_administrador: 'administrador@vetcare.test',
    nombre_administrador: 'Alex',
    primer_apellido: 'Admin',
    telefono_administrador: '70000003',
    direccion: 'Calle 3',
    nit: '67890',
    genero: 'M',
  }
  const horario = {
    id_horario: 11,
    id_servicio: 7,
    dia_semana: 'Lunes',
    hora_inicio: '09:00:00',
    hora_fin: '17:00:00',
    descanso_inicio: null,
    descanso_fin: null,
    disponibilidad: true,
    es_emergencia: false,
    servicio: { nombre_servicio: 'Consulta general' },
  }

  return {
    role,
    user,
    cliente,
    personal,
    state: {
      services: [{
        id_servicio: 7,
        nombre_servicio: 'Consulta general',
        precio_base: 80,
        duracion: 30,
        descripcion: 'Atención veterinaria',
        estado_servicio: 'activo',
        requiere_equipo: false,
      }],
      products: [
        {
          id_producto: 51,
          nombre_producto: 'Croquetas para perro',
          descripcion: 'Alimento balanceado para perros adultos.',
          categoria: 'Alimentos',
          tipo: 'Perro',
          precio: 120,
          imagen: null,
          marca: 'VetFood',
        },
        {
          id_producto: 52,
          nombre_producto: 'Juguete para gato',
          descripcion: 'Juguete liviano para gatos.',
          categoria: 'Accesorios',
          tipo: 'Gato',
          precio: 35,
          imagen: null,
          marca: 'PetPlay',
        },
        {
          id_producto: 53,
          nombre_producto: 'Antibiótico veterinario',
          descripcion: 'Medicamento de uso veterinario.',
          categoria: 'Medicamento',
          tipo: 'Antibióticos',
          precio: 45,
          imagen: null,
        },
      ],
      pets: [{
        ci_mascota: 35,
        ci_cliente: cliente.ci_cliente,
        nombre_mascota: 'Luna',
        especie: 'Perro',
        raza: 'Mestiza',
        edad: 3,
        peso: 12,
        genero_mascota: 'F',
        fecha_nacimiento: '2023-01-01',
        alergias: '',
      }],
      clients: [cliente, {
        ci_cliente: 'CLI-02',
        nombre_cliente: 'Luis',
        primer_apellido: 'Gómez',
      }],
      administrator: administrador,
      suppliers: [{
        id_proveedor: 1,
        nombre_proveedor: 'Distribuidora Vet',
        telefono_proveedor: '70000010',
        correo_proveedor: 'ventas@distribuidoravet.test',
        direccion_proveedor: 'Avenida Central',
      }],
      inventory: [{
        id_inventario: 61,
        id_producto: 51,
        stock_minimo: 5,
        stock_actual: 3,
        fecha_actualizacion: '2026-12-01',
        producto: {
          nombre_producto: 'Croquetas para perro',
          precio: 120,
        },
      }],
      categories: ['Bienestar', 'Salud'],
      articles: [
        {
          id_articulo: 1,
          titulo: 'Cuidados diarios',
          contenido: 'Recomendaciones para cuidar a tu mascota.',
          categoria: 'Bienestar',
          imagen_url: null,
          ci_personal: personal.ci_personal,
          estado: 'publicado',
          fecha_creacion: '2026-01-10T12:00:00Z',
        },
        {
          id_articulo: 3,
          titulo: 'Publicación de Ana',
          contenido: 'Una experiencia compartida por una cliente.',
          categoria: 'Bienestar',
          imagen_url: null,
          ci_personal: null,
          estado: 'publicado',
          fecha_creacion: '2026-01-08T12:00:00Z',
        },
        {
          id_articulo: 2,
          titulo: 'Alimentación saludable',
          contenido: 'Consejos de salud para una dieta equilibrada.',
          categoria: 'Salud',
          imagen_url: null,
          ci_personal: personal.ci_personal,
          estado: 'publicado',
          fecha_creacion: '2026-01-09T12:00:00Z',
        },
      ],
      horario,
      baseSchedules: [horario],
      cargos: [{ id_cargo: 1, nombre_cargo: 'Veterinaria' }],
      staffMembers: [personal],
      scheduleAssignments: role === 'personal' ? [{
        id_horario_personal: 21,
        ci_personal: personal.ci_personal,
        id_horario: horario.id_horario,
        personal,
        horario,
      }] : [],
      histories: [],
      historyDetails: [],
      diagnoses: [{ id_diagnostico: 3, descripcion: 'Dermatitis leve' }],
      treatments: [{
        id_tratamiento: 4,
        descripcion: 'Tratamiento básico',
        medicamento: 'Antibiótico',
        dosis: '250 mg',
        duracion: '5 días',
      }],
      availableSlots: [{ hora_reserva: '10:00:00' }, { hora_reserva: '11:00:00' }],
      rejectNextReservation: false,
      conversations: role === 'cliente' ? [{
        id: 'conversation-1',
        participant1_user_id: currentUserIds.cliente,
        participant2_user_id: staffUserId,
        unread_p1: 0,
        unread_p2: 0,
        last_message_at: new Date().toISOString(),
      }] : [],
      messages: [],
      reservations: [{
        id_reserva: 39,
        ci_cliente: cliente.ci_cliente,
        ci_personal: personal.ci_personal,
        ci_mascota: 35,
        id_servicio: 7,
        fecha_reserva: '2027-01-15',
        hora_reserva: '10:00:00',
        comentarios: '',
        estado_reserva: 'pendiente',
        mascota: {
          ci_mascota: 35,
          nombre_mascota: 'Luna',
          especie: 'Perro',
          raza: 'Mestiza',
          edad: 3,
          cliente: {
            ci_cliente: cliente.ci_cliente,
            nombre_cliente: cliente.nombre_cliente,
            primer_apellido: cliente.primer_apellido,
            telefono: cliente.telefono_cliente,
            correo: cliente.correo_cliente,
          },
        },
        servicio: {
          id_servicio: 7,
          nombre_servicio: 'Consulta general',
          descripcion: 'Atención veterinaria',
          precio: 80,
        },
      }],
      uploads: [],
      cartAdds: [],
      createdProduct: null,
      createdReservation: null,
      sentMessage: null,
    },
  }
}

function installSupabaseMocks(model) {
  cy.intercept('**/auth/v1/user*', { statusCode: 200, body: model.user })
  cy.intercept('POST', '**/auth/v1/token*', {
    statusCode: 200,
    body: {
      access_token: 'cypress-fake-access-token',
      refresh_token: 'cypress-fake-refresh-token',
      expires_in: 3600,
      token_type: 'bearer',
      user: model.user,
    },
  })
  cy.intercept('POST', '**/auth/v1/logout*', { statusCode: 204, body: '' })
  cy.intercept('GET', '**/api/carrito/*', {
    statusCode: 404,
    body: { error: 'Carrito de prueba no encontrado' },
  })
  cy.intercept('DELETE', '**/api/carrito/*', { statusCode: 204, body: '' })

  cy.intercept('**/rest/v1/**', (request) => {
    const url = new URL(request.url)
    const pathParts = url.pathname.split('/')
    const endpoint = pathParts[pathParts.length - 1]

    if (pathParts[pathParts.length - 2] === 'rpc') {
      const { state, user, role } = model
      switch (endpoint) {
        case 'get_chat_contacts':
          request.reply({
            body: role === 'cliente'
              ? [{
                user_id: staffUserId,
                display_name: 'Dra. Vet Pérez',
                contact_role: 'personal',
                detail: 'Veterinaria',
              }, {
                user_id: otherClientUserId,
                display_name: 'Luis Gómez',
                contact_role: 'cliente',
                detail: 'Cliente',
              }]
              : [{
                user_id: currentUserIds.cliente,
                display_name: 'Ana López',
                contact_role: 'cliente',
                detail: 'Cliente',
              }],
          })
          return
        case 'get_blog_article_authors':
          request.reply({
            body: state.articles.map((article) => ({
              article_id: article.id_articulo,
              author_name: article.ci_personal ? 'Dra. Vet Pérez' : 'Ana López',
              author_role: article.ci_personal ? 'personal' : 'cliente',
              author_user_id: article.ci_personal ? staffUserId : currentUserIds.cliente,
            })),
          })
          return
        case 'get_available_reservation_slots':
          request.reply({ body: state.availableSlots })
          return
        case 'create_customer_reservation':
          request.alias = 'createCustomerReservation'
          if (state.rejectNextReservation) {
            state.rejectNextReservation = false
            state.availableSlots = [{ hora_reserva: '11:00:00' }]
            request.reply({
              statusCode: 409,
              body: { code: '23P01', message: 'La hora seleccionada ya no está disponible.' },
            })
            return
          }
          state.createdReservation = request.body
          state.reservations.push({
            id_reserva: 40,
            ci_cliente: model.cliente.ci_cliente,
            ci_mascota: request.body.p_ci_mascota,
            id_servicio: Number(request.body.p_id_servicio),
            fecha_reserva: request.body.p_fecha_reserva,
            hora_reserva: request.body.p_hora_reserva,
            comentarios: request.body.p_comentarios,
            estado_reserva: 'pendiente',
            notificacion: false,
            ci_personal: model.personal.ci_personal,
            mascota: state.pets.find((pet) => String(pet.ci_mascota) === request.body.p_ci_mascota),
            servicio: state.services.find((service) => service.id_servicio === Number(request.body.p_id_servicio)),
          })
          request.reply({ statusCode: 204, body: '' })
          return
        case 'crear_articulo_cliente':
          state.articles.unshift({
            id_articulo: 20,
            titulo: request.body.p_titulo,
            contenido: request.body.p_contenido,
            categoria: request.body.p_categoria,
            imagen_url: request.body.p_imagen_url,
            ci_personal: null,
            estado: 'publicado',
            fecha_creacion: new Date().toISOString(),
          })
          request.reply({ statusCode: 204, body: '' })
          return
        case 'actualizar_articulo_cliente': {
          const article = state.articles.find((item) => item.id_articulo === request.body.p_id_articulo)
          if (article) {
            article.titulo = request.body.p_titulo
            article.contenido = request.body.p_contenido
            article.categoria = request.body.p_categoria
            article.imagen_url = request.body.p_imagen_url
          }
          request.reply({ statusCode: 204, body: '' })
          return
        }
        case 'get_or_create_chat_conversation': {
          const otherUserId = request.body.p_other_user_id
          let conversation = state.conversations.find((item) => (
            (item.participant1_user_id === user.id && item.participant2_user_id === otherUserId)
            || (item.participant2_user_id === user.id && item.participant1_user_id === otherUserId)
          ))
          if (!conversation) {
            conversation = {
              id: `conversation-${otherUserId}`,
              participant1_user_id: user.id,
              participant2_user_id: otherUserId,
              unread_p1: 0,
              unread_p2: 0,
              last_message_at: new Date().toISOString(),
            }
            state.conversations.push(conversation)
          }
          request.reply({ body: JSON.stringify(conversation.id) })
          return
        }
        case 'mark_chat_messages_read': {
          const conversation = state.conversations.find((item) => item.id === request.body.p_conversation_id)
          if (conversation) {
            if (conversation.participant1_user_id === user.id) conversation.unread_p1 = 0
            else conversation.unread_p2 = 0
          }
          request.reply({ statusCode: 204, body: '' })
          return
        }
        case 'send_chat_message':
          state.sentMessage = {
            id: 'message-1',
            conversation_id: request.body.p_conversation_id,
            sender_user_id: user.id,
            body: request.body.p_body,
            attachment_path: request.body.p_attachment_path,
            attachment_name: request.body.p_attachment_name,
            attachment_type: request.body.p_attachment_type,
            attachment_size: request.body.p_attachment_size,
            created_at: new Date().toISOString(),
          }
          state.messages.push(state.sentMessage)
          request.reply({ statusCode: 204, body: '' })
          return
        case 'eliminar_articulo_cliente':
          state.articles = state.articles.filter((item) => item.id_articulo !== request.body.p_id_articulo)
          request.reply({ statusCode: 204, body: '' })
          return
        default:
          request.reply({ statusCode: 200, body: null })
          return
      }
    }

    const table = endpoint
    const { state, role, cliente, personal } = model
    if (request.method === 'GET' || request.method === 'HEAD') {
      const userFilter = url.searchParams.get('user_id') || ''
      const emailFilter = url.searchParams.get('correo_personal')
        || url.searchParams.get('correo_cliente')
        || ''
      let rows = []

      switch (table) {
        case 'administrador':
          if (role === 'administrador') request.alias = 'administratorProfile'
          rows = role === 'administrador' ? [state.administrator] : []
          break
        case 'personal':
          if (userFilter || emailFilter) {
            rows = role === 'personal' ? [personal] : []
          } else {
            rows = state.staffMembers
          }
          break
        case 'cliente':
          rows = userFilter || emailFilter
            ? role === 'cliente' ? [cliente] : []
            : state.clients
          break
        case 'servicio':
          rows = state.services
          break
        case 'producto':
          rows = state.products
          break
        case 'cargo':
          rows = state.cargos
          break
        case 'proveedor':
          rows = state.suppliers
          break
        case 'inventario':
          rows = state.inventory
          break
        case 'mascota':
          rows = state.pets
          break
        case 'categoriasblog':
          rows = state.categories.map((categoria) => ({ categoria }))
          break
        case 'articulosblog':
          rows = state.articles.filter((article) => article.estado === 'publicado')
          if (url.searchParams.get('id_articulo')) {
            const articleId = Number(url.searchParams.get('id_articulo').replace('eq.', ''))
            rows = rows.filter((article) => article.id_articulo === articleId)
          }
          break
        case 'articulosblog_cliente':
          rows = role === 'cliente'
            ? state.articles.filter((article) => article.ci_personal === null).map((article) => ({
              id_articulo: article.id_articulo,
            }))
            : []
          break
        case 'horario':
          rows = state.baseSchedules
          break
        case 'horario_personal':
          rows = state.scheduleAssignments
          break
        case 'historial_medico':
          rows = state.histories
          break
        case 'historial_medico_detalle':
          rows = state.historyDetails
          break
        case 'diagnostico':
          rows = state.diagnoses
          break
        case 'tratamiento':
          rows = state.treatments
          break
        case 'reserva':
          rows = state.reservations
          break
        case 'chat_conversations':
          rows = state.conversations
          break
        case 'chat_messages':
          rows = state.messages
          break
        default:
          rows = []
      }

      const count = rows.length
      const expectsSingleObject = request.headers.accept?.includes('application/vnd.pgrst.object+json')
      const responseBody = request.method === 'HEAD'
        ? ''
        : expectsSingleObject && count === 1
          ? rows[0]
          : rows
      request.reply({
        statusCode: expectsSingleObject && count !== 1 ? 406 : 200,
        headers: { 'content-range': count ? `0-${count - 1}/${count}` : '*/0' },
        body: expectsSingleObject && count !== 1
          ? { code: 'PGRST116', message: 'JSON object requested, no rows returned' }
          : responseBody,
      })
      return
    }

    const payload = Array.isArray(request.body) ? request.body[0] : request.body
    if (request.method === 'POST') {
      if (table === 'categoriasblog') {
        state.categories.push(payload.categoria)
      } else if (table === 'servicio') {
        state.services.push({ ...payload, id_servicio: 18 })
      } else if (table === 'proveedor') {
        state.suppliers.push({ ...payload, id_proveedor: 2 })
      } else if (table === 'inventario') {
        state.inventory.push({
          ...payload,
          id_inventario: 62,
          producto: state.products.find((item) => item.id_producto === Number(payload.id_producto)),
        })
      } else if (table === 'cargo') {
        state.cargos.push({ ...payload, id_cargo: 2 })
      } else if (table === 'mascota') {
        state.pets.push(payload)
      } else if (table === 'personal') {
        state.staffMembers.push(payload)
      } else if (table === 'horario') {
        state.horario = {
          ...payload,
          id_horario: 12,
          servicio: { nombre_servicio: 'Consulta general' },
        }
        state.baseSchedules.push(state.horario)
      } else if (table === 'horario_personal') {
        const assignment = {
          id_horario_personal: 22,
          ...payload,
          personal,
          horario: state.baseSchedules.find((item) => item.id_horario === Number(payload.id_horario)),
        }
        state.scheduleAssignments.push(assignment)
      } else if (table === 'articulosblog') {
        state.articles.unshift({
          ...payload,
          id_articulo: 20,
          fecha_creacion: new Date().toISOString(),
        })
      } else if (table === 'historial_medico') {
        const history = {
          ...payload,
          id_historial: 30 + state.histories.length,
          historial_medico_detalle: [],
        }
        state.histories.push(history)
        request.reply({ statusCode: 201, body: history })
        return
      } else if (table === 'historial_medico_detalle') {
        const history = state.histories.find((item) => item.id_historial === payload.id_historial)
        const detail = {
          ...payload,
          id_detalle_historial: 31,
          id_detalle: 31,
          diagnostico: state.diagnoses.find((item) => item.id_diagnostico === Number(payload.id_diagnostico)),
          tratamiento: state.treatments.find((item) => item.id_tratamiento === Number(payload.id_tratamiento)),
        }
        const pet = state.pets.find((item) => String(item.ci_mascota) === String(history?.id_mascota))
        detail.historial_medico = {
          ...history,
          historial_medico_detalle: [],
          mascota: pet ? {
            ...pet,
            cliente: {
              nombre_cliente: model.cliente.nombre_cliente,
              primer_apellido: model.cliente.primer_apellido,
              telefono: model.cliente.telefono,
            },
          } : null,
        }
        history?.historial_medico_detalle.push(detail)
        state.historyDetails.push(detail)
        request.reply({ statusCode: 201, body: detail })
        return
      } else if (table === 'diagnostico') {
        const diagnosis = { ...payload, id_diagnostico: 6 + state.diagnoses.length }
        state.diagnoses.push(diagnosis)
        request.reply({ statusCode: 201, body: diagnosis })
        return
      } else if (table === 'tratamiento') {
        const treatment = { ...payload, id_tratamiento: 6 + state.treatments.length }
        state.treatments.push(treatment)
        request.reply({ statusCode: 201, body: treatment })
        return
      }
      request.reply({ statusCode: 201, body: '' })
      return
    }

    if (request.method === 'PATCH') {
      const idColumns = {
        articulosblog: 'id_articulo',
        servicio: 'id_servicio',
        mascota: 'ci_mascota',
        cliente: 'ci_cliente',
        personal: 'ci_personal',
        administrador: 'ci_administrador',
        proveedor: 'id_proveedor',
        inventario: 'id_inventario',
        cargo: 'id_cargo',
      }
      if (idColumns[table]) {
        const idColumn = idColumns[table]
        const idFilter = url.searchParams.get(idColumn)?.replace('eq.', '')
        const rowsByTable = {
          articulosblog: state.articles,
          servicio: state.services,
          mascota: state.pets,
          cliente: state.clients,
          personal: state.staffMembers,
          administrador: [state.administrator],
          proveedor: state.suppliers,
          inventario: state.inventory,
          cargo: state.cargos,
        }
        const rows = rowsByTable[table]
        const record = rows.find((item) => String(item[idColumn]) === idFilter)
        if (record) Object.assign(record, payload)
      } else if (table === 'reserva') {
        const idFilter = url.searchParams.get('id_reserva')?.replace('eq.', '')
        const reservation = state.reservations.find((item) => String(item.id_reserva) === idFilter)
        if (reservation) Object.assign(reservation, payload)
      }
      request.reply({ statusCode: 204, body: '' })
      return
    }

    if (request.method === 'DELETE') {
      if (table === 'articulosblog') {
        const idFilter = Number(url.searchParams.get('id_articulo')?.replace('eq.', ''))
        const deleted = state.articles.find((item) => item.id_articulo === idFilter)
        state.articles = state.articles.filter((item) => item.id_articulo !== idFilter)
        request.reply({ statusCode: 200, body: deleted ? { id_articulo: deleted.id_articulo } : null })
        return
      }
      if (table === 'mascota') {
        const idFilter = url.searchParams.get('ci_mascota')?.replace('eq.', '')
        state.pets = state.pets.filter((item) => String(item.ci_mascota) !== idFilter)
      }
      const deleteTables = {
        servicio: ['services', 'id_servicio'],
        proveedor: ['suppliers', 'id_proveedor'],
        inventario: ['inventory', 'id_inventario'],
        cargo: ['cargos', 'id_cargo'],
        horario_personal: ['scheduleAssignments', 'id_horario_personal'],
      }
      if (deleteTables[table]) {
        const [stateKey, idColumn] = deleteTables[table]
        const idFilter = url.searchParams.get(idColumn)?.replace('eq.', '')
        state[stateKey] = state[stateKey].filter((item) => String(item[idColumn]) !== idFilter)
      }
      request.reply({ statusCode: 204, body: '' })
      return
    }

    request.reply({ statusCode: 204, body: '' })
  })

  cy.intercept('**/storage/v1/object/**', (request) => {
    const objectPath = new URL(request.url).pathname.split('/object/')[1]
    if (request.method === 'GET') {
      request.reply({
        statusCode: 200,
        headers: { 'content-type': 'image/png' },
        body: Cypress.Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pWQAAAAASUVORK5CYII=', 'base64'),
      })
      return
    }

    if (objectPath.startsWith('sign/')) {
      const bucket = objectPath.split('/')[1]
      const requestedPaths = Array.isArray(request.body) ? request.body : request.body?.paths || []
      const signedUrls = requestedPaths.map((item) => ({
        path: typeof item === 'string' ? item : item.path,
        signedURL: `/storage/v1/object/sign/${bucket}/${typeof item === 'string' ? item : item.path}`,
      }))
      request.reply({ statusCode: 200, body: signedUrls })
      return
    }

    model.state.uploads.push({ path: objectPath, type: request.headers['content-type'] })
    request.reply({ statusCode: 200, body: { Key: objectPath } })
  })
}

function visitAs(role, path, model = createTestData(role)) {
  installSupabaseMocks(model)
  cy.visit(path, {
    onBeforeLoad(window) {
      window.localStorage.clear()
      window.sessionStorage.clear()
      window.localStorage.setItem(Cypress.expose('supabaseStorageKey'), JSON.stringify({
        access_token: 'cypress-fake-access-token',
        token_type: 'bearer',
        expires_in: 3600,
        expires_at: Math.floor(Date.now() / 1000) + 3600,
        refresh_token: 'cypress-fake-refresh-token',
        user: model.user,
      }))
    },
  })
  return model
}

function visitGuestAs(path, model = createTestData('cliente')) {
  installSupabaseMocks(model)
  cy.visit(path, {
    onBeforeLoad(window) {
      window.localStorage.clear()
      window.sessionStorage.clear()
    },
  })
  return model
}

When('HU-01a: registra una cuenta de cliente', () => {
    visitGuestAs('/registrar')
    cy.intercept('POST', '**/api/admin/create-user', (request) => {
      expect(request.body).to.include({
        email: 'nueva@vetcare.test',
        nombre: 'Nueva Cliente',
      })
      request.reply({ statusCode: 200, body: { user: { id: 'new-client-user' } } })
    }).as('registerClient')

    cy.get('input[name="nombre"]').type('Nueva Cliente')
    cy.get('input[name="email"]').type('nueva@vetcare.test')
    cy.get('input[name="password"]').type('prueba123')
    cy.get('input[name="confirmPassword"]').type('prueba123')
    cy.contains('button', 'Crear Cuenta').click()
    cy.wait('@registerClient')
    cy.contains('.success-banner', '¡Registro exitoso!').should('be.visible')
  })

When('HU-01b: inicia sesión y permite cerrar la sesión', () => {
    visitGuestAs('/iniciar-sesion')
    cy.get('input[name="email"]').type('cliente@vetcare.test')
    cy.get('input[name="password"]').type('prueba123')
    cy.contains('button', 'Iniciar Sesión').click()
    cy.contains('h1', 'Dashboard VetCare', { timeout: 20000 }).should('be.visible')

    cy.on('window:confirm', () => true)
    cy.visit('/perfil')
    cy.contains('button', 'Cerrar Sesión').click()
    cy.location('pathname').should('eq', '/iniciar-sesion')
  })

When('HU-02: muestra el panel del cliente y permite actualizar su perfil', () => {
    const model = visitAs('cliente', '/dashboard')
    cy.contains('h1', 'Dashboard VetCare', { timeout: 20000 }).should('be.visible')
    cy.visit('/perfil')
    cy.contains('h1', 'Mi Perfil').should('be.visible')
    cy.get('input[name="nombre_cliente"]').clear().type('Ana María')
    cy.get('input[name="primer_apellido"]').clear().type('López')
    cy.intercept('PATCH', '**/rest/v1/cliente*').as('updateCustomer')
    cy.on('window:alert', () => {})
    cy.get('.perfil-form').first().contains('button', 'Guardar Cambios').click()
    cy.wait('@updateCustomer')
    cy.contains('button', 'Cerrar Sesión').should('be.visible')
    cy.then(() => expect(model.state.clients.find((client) => client.ci_cliente === 'CLI-01').nombre_cliente).to.equal('Ana María'))
  })

When('HU-03: muestra navegación distinta para cliente, personal y administrador', () => {
    visitAs('cliente', '/dashboard')
    cy.contains('a', 'Tienda').should('be.visible')
    cy.contains('a', 'Mascotas').should('be.visible')
    cy.contains('a', 'Vacunas').should('not.exist')
    cy.contains('a', 'Doctores').should('not.exist')

    visitAs('personal', '/dashboard-personal')
    cy.contains('a', 'Mis Horarios').should('be.visible')
    cy.contains('a', 'Proveedores').should('be.visible')
    cy.contains('a', 'Asignar Personal').should('not.exist')

    visitAs('administrador', '/dashboard-admin')
    cy.contains('a', 'Horarios del Personal').should('be.visible')
    cy.contains('a', 'Asignar Personal').should('be.visible')
    cy.contains('a', 'Mis Horarios').should('not.exist')
  })

When('HU-04: crea, actualiza y elimina una mascota del cliente', () => {
    const model = visitAs('cliente', '/mascotas')
    cy.on('window:alert', () => {})
    cy.on('window:confirm', () => true)

    cy.contains('button', '+ Registrar Mascota').click()
    cy.get('input[name="ci_mascota"]').type('M002')
    cy.get('input[name="nombre_mascota"]').type('Nube')
    cy.get('select[name="especie"]').select('Gato')
    cy.get('input[name="raza"]').type('Siamés')
    cy.get('.mascota-form button[type="submit"]').click()
    cy.contains('.mascota-card h3', 'Nube').should('be.visible')

    cy.contains('.mascota-card', 'Nube').within(() => cy.get('button.btn-edit').click())
    cy.get('input[name="nombre_mascota"]').clear().type('Nube Clara')
    cy.get('.mascota-form button[type="submit"]').click()
    cy.contains('.mascota-card h3', 'Nube Clara').should('be.visible')
    cy.contains('.mascota-card', 'Nube Clara').within(() => cy.get('button.btn-delete').click())
    cy.contains('.mascota-card h3', 'Nube Clara').should('not.exist')
    cy.then(() => expect(model.state.pets.some((pet) => pet.ci_mascota === 'M002')).to.equal(false))
  })

When('HU-05: consulta y busca servicios disponibles sin filtros por categoría', () => {
    visitAs('cliente', '/catalogo-servicios')
    cy.contains('h1', 'Catálogo de Servicios').should('be.visible')
    cy.get('input[placeholder="Buscar servicios..."]').type('consulta')
    cy.contains('.servicio-card h3', 'Consulta general').should('be.visible')
    cy.get('.servicio-card').should('have.length', 1)
    cy.contains('button', 'Reservar').click()
    cy.location('pathname').should('eq', '/reservas')
    cy.get('#servicio').should('have.value', '7')
    cy.get('#mascota').should('exist')
  })

When('HU-06: crea una reserva eligiendo mascota, servicio, fecha y hora disponible', () => {
    cy.viewport(375, 600)
    const model = visitAs('cliente', '/reservas')
    model.state.availableSlots = [{ hora_reserva: '10:00:00' }, { hora_reserva: '11:00:00' }]
    cy.on('window:alert', () => {})
    cy.contains('button', '+ Nueva Reserva', { timeout: 15000 }).click()
    cy.get('.reserva-form').should(($form) => {
      expect($form[0].scrollHeight).to.be.greaterThan($form[0].clientHeight)
    })
    cy.get('#mascota').select('35')
    cy.get('#servicio').select('7')
    cy.get('#fecha').type('15/01/2099{enter}')
    cy.get('#hora option[value="10:00"]').should('exist')
    cy.get('#hora').select('10:00')
    cy.get('#comentarios').type('Primera consulta.')
    cy.get('.reserva-form').then(($form) => {
      $form[0].scrollTo(0, $form[0].scrollHeight)
    })
    cy.get('.reserva-form button[type="submit"]').click()
    cy.wait('@createCustomerReservation').its('response.statusCode').should('eq', 204)
    cy.then(() => {
      expect(model.state.createdReservation).to.deep.include({
        p_ci_mascota: '35',
        p_id_servicio: 7,
        p_fecha_reserva: '2099-01-15',
        p_hora_reserva: '10:00',
        p_comentarios: 'Primera consulta.',
      })
      expect(model.state.reservations[1]).to.deep.include({
        ci_mascota: '35',
        id_servicio: 7,
        estado_reserva: 'pendiente',
        notificacion: false,
        ci_personal: model.personal.ci_personal,
      })
    })
  })

When('HU-07: consulta y cancela una reserva propia pendiente', () => {
    const model = visitAs('cliente', '/reservas')
    model.state.reservations[0].fecha_reserva = '2099-01-15'
    cy.on('window:confirm', () => true)
    cy.on('window:alert', () => {})
    cy.contains('.reserva-card', 'Luna').should('be.visible')
    cy.contains('.reserva-card', 'Luna').contains('button', 'Cancelar Reserva').click()
    cy.contains('.reserva-card', 'Luna').should('not.exist')
    cy.then(() => expect(model.state.reservations[0].estado_reserva).to.equal('cancelada'))
  })

When('HU-08: muestra los registros visibles del historial de mascotas', () => {
    visitAs('cliente', '/historial')
    cy.contains('h1', 'Historial de mascotas').should('be.visible')
    cy.contains('.history-card', 'Firulais').should('contain', 'Vacunación completa')
    cy.contains('.history-card', 'Mishi').should('contain', 'Esterilización')
  })

When('HU-09: busca un producto y lo agrega al carrito', () => {
    const model = createTestData('cliente')
    cy.intercept('POST', '**/api/carrito/agregar', (request) => {
      model.state.cartAdds.push(request.body)
      request.reply({ statusCode: 200, body: { success: true } })
    }).as('addProduct')
    visitAs('cliente', '/catalogo-productos', model)

    cy.contains('h1', 'Catálogo de Productos').should('be.visible')
    cy.get('input[placeholder="🔍 Buscar productos..."]').type('croquetas')
    cy.get('.product-card').should('have.length', 1)
    cy.contains('.product-card h3', 'Croquetas para perro')
      .closest('.product-card')
      .find('button.btn-add-cart')
      .click()
    cy.wait('@addProduct').its('request.body').should('deep.equal', {
      ci_cliente: 'CLI-01',
      id_producto: 51,
      cantidad: 1,
    })
    cy.window().its('localStorage').invoke('getItem', 'carrito').then(JSON.parse).should('deep.equal', [{
      id_producto: 51,
      nombre: 'Croquetas para perro',
      precio: 120,
      cantidad: 1,
    }])
    cy.then(() => expect(model.state.cartAdds).to.have.length(1))
  })

When('HU-10: revisa el total del carrito, muestra el resumen y permite vaciarlo', () => {
    visitAs('cliente', '/dashboard')
    cy.window().then((window) => window.localStorage.setItem('carrito', JSON.stringify([{
      id_producto: 51,
      nombre: 'Croquetas para perro',
      precio: 120,
      cantidad: 1,
    }, {
      id_producto: 52,
      nombre: 'Juguete para gato',
      precio: 35,
      cantidad: 1,
    }])))
    cy.visit('/carrito')

    cy.contains('h1', 'Carrito').should('be.visible')
    cy.contains('td', 'Croquetas para perro').should('be.visible')
    cy.contains('td', '$155.00').should('be.visible')
    cy.on('window:alert', (message) => expect(message).to.include('155.00'))
    cy.contains('button', 'Pagar').click()
    cy.contains('button', 'Vaciar').click()
    cy.contains('p', 'Tu carrito está vacío.').should('be.visible')
    cy.window().its('localStorage').invoke('getItem', 'carrito').should('equal', null)
  })

When('HU-11: lee y busca artículos del blog por texto', () => {
    visitAs('cliente', '/articulos-blog')
    cy.contains('h1', 'Blog VetCare', { timeout: 20000 }).should('be.visible')
    cy.get('input[aria-label="Buscar por título, contenido o categoría"]').then(($input) => {
      const input = $input[0]
      const view = input.ownerDocument.defaultView
      const setValue = Object.getOwnPropertyDescriptor(view.HTMLInputElement.prototype, 'value').set
      setValue.call(input, 'salud')
      input.dispatchEvent(new view.Event('input', { bubbles: true }))
    })
    cy.contains('h2', 'Alimentación saludable').should('be.visible')
    cy.contains('h2', 'Cuidados diarios').should('not.exist')
  })

When('HU-12: crea, edita y elimina su artículo sin modificar los de otros autores', () => {
    const model = visitAs('cliente', '/articulos-blog')
    cy.on('window:confirm', () => true)
    cy.contains('article.blog-card', 'Publicación de Ana').within(() => cy.contains('button', 'Editar').click())
    cy.contains('h1', 'Editar artículo').should('be.visible')
    cy.get('input[name="titulo"]').clear().type('Publicación de Ana actualizada')
    cy.contains('button', 'Guardar cambios').click()
    cy.contains('article.blog-card', 'Publicación de Ana actualizada').should('be.visible')
    cy.contains('article.blog-card', 'Cuidados diarios').within(() => {
      cy.contains('button', 'Editar').should('not.exist')
      cy.contains('button', 'Eliminar').should('not.exist')
    })
    cy.contains('article.blog-card', 'Publicación de Ana actualizada')
      .within(() => cy.contains('button', 'Eliminar').click())
    cy.contains('h2', 'Publicación de Ana actualizada').should('not.exist')
    cy.then(() => expect(model.state.articles.some((article) => article.id_articulo === 3)).to.equal(false))

    cy.contains('button', '+ Crear artículo').click()
    cy.get('input[name="titulo"]').type('Consejos de Ana')
    cy.get('select[name="categoria"]').select('Bienestar')
    cy.get('textarea[name="contenido"]').type('Consejos compartidos por una cliente.')
    cy.contains('button', 'Publicar artículo').click()
    cy.contains('article.blog-card', 'Consejos de Ana').should('be.visible')
    cy.then(() => expect(model.state.articles[0].ci_personal).to.equal(null))
  })

When('HU-13: abre un chat directamente desde el artículo de un autor', () => {
    const model = visitAs('cliente', '/articulos-blog')
    cy.contains('button', 'Hablar con autor').first().click()
    cy.location('pathname').should('eq', '/chat')
    cy.contains('h1', 'Chat VetCare').should('be.visible')
    cy.get('.conversacion-item').click()
    cy.get('.mensaje-input').type('Adjunto las indicaciones.')
    cy.get('input.mensaje-archivo-input').selectFile({
      contents: Cypress.Buffer.from('indicaciones de prueba'),
      fileName: 'indicaciones.txt',
      mimeType: 'text/plain',
    }, { force: true })
    cy.get('.btn-enviar').click()
    cy.contains('a', 'indicaciones.txt').should('be.visible')
    cy.then(() => {
      expect(model.state.sentMessage.body).to.equal('Adjunto las indicaciones.')
      expect(model.state.sentMessage.attachment_name).to.equal('indicaciones.txt')
      expect(model.state.uploads).to.have.length(1)
    })
  })

When('HU-14: permite al personal crear servicios desde su catálogo de gestión', () => {
    const model = visitAs('personal', '/catalogo-servicios')
    cy.get('#nombre_servicio').type('Baño y peluquería')
    cy.get('#precio_base').type('65')
    cy.get('#duracion').type('45')
    cy.get('#descripcion').type('Servicio de higiene para mascotas.')
    cy.contains('button', 'Crear Servicio').click()
    cy.contains('.success-banner', 'Servicio creado correctamente').should('be.visible')
    cy.contains('h3', 'Baño y peluquería').should('be.visible')
    cy.then(() => expect(model.state.services).to.have.length(2))
  })

When('HU-15: gestiona proveedores, incorpora productos y ve el inventario administrativo', () => {
    const staffModel = visitAs('personal', '/proveedores')
    cy.get('input[placeholder="Nombre del proveedor"]').type('Farmacia Animal')
    cy.get('input[placeholder="Número de teléfono"]').type('70000011')
    cy.get('input[placeholder="correo@ejemplo.com"]').type('ventas@farmacia.test')
    cy.contains('button', 'Crear Proveedor').click()
    cy.contains('.proveedor-name', 'Farmacia Animal').should('be.visible')
    cy.then(() => expect(staffModel.state.suppliers).to.have.length(2))

    cy.intercept('POST', '**/productos*', (request) => {
      expect(request.body).to.include({
        nombre_producto: 'Vitaminas VetCare',
        precio: 55,
        id_proveedor: '1',
      })
      request.reply({ statusCode: 201, body: { id_producto: 54 } })
    }).as('createProduct')
    cy.visit('/agregar-producto')
    cy.get('#nombre').type('Vitaminas VetCare')
    cy.get('#precio').type('55')
    cy.get('#categoria').select('Medicamentos')
    cy.get('#tipo').select('Vitaminas')
    cy.get('#descripcion').type('Suplemento para pruebas.')
    cy.get('#id_proveedor option[value="1"]').should('exist')
    cy.get('#id_proveedor').select('1')
    cy.on('window:alert', () => {})
    cy.get('form.agregar-form button[type="submit"]').click()
    cy.wait('@createProduct')

    const adminModel = visitAs('administrador', '/dashboard-admin')
    cy.contains('h1', 'Dashboard Administrativo').should('be.visible')
    cy.wait('@administratorProfile', { timeout: 15000 })
    cy.contains('a', 'Inventario', { timeout: 15000 }).click()
    cy.contains('h1', 'Gestión de Inventario').should('be.visible')
    cy.get('#producto').select('52')
    cy.get('#stock-minimo').clear().type('4')
    cy.get('#stock-actual').clear().type('9')
    cy.contains('button', 'Crear Registro').click()
    cy.contains('.success-message', 'Registro creado correctamente').should('be.visible')
    cy.contains('.inventario-table', 'Juguete para gato').should('be.visible')
    cy.then(() => expect(adminModel.state.inventory).to.have.length(2))
  })

When('HU-16: revisa reservas asignadas y actualiza su estado y comentarios', () => {
    const model = visitAs('personal', '/mis-reservas')
    model.state.reservations[0].estado_reserva = 'Pendiente'
    cy.contains('h1', 'Mis Reservas').should('be.visible')
    cy.contains('.reserva-card', 'Luna').click()
    cy.get('textarea[placeholder^="Agregar comentarios"]').clear().type('Control en una semana.')
    cy.contains('button', 'Guardar Comentario').click()
    cy.contains('.alert-success', 'Comentario guardado correctamente').should('be.visible')
    cy.contains('button', 'Confirmada').click()
    cy.contains('.alert-success', 'Reserva marcada como Confirmada').should('be.visible')
    cy.then(() => {
      expect(model.state.reservations[0]).to.include({
        estado_reserva: 'Confirmada',
        comentarios: 'Control en una semana.',
      })
    })
  })

When('HU-17: registra un diagnóstico y observaciones en el historial médico', () => {
    const model = visitAs('personal', '/historial-medico-personal')
    cy.contains('h1', 'Historial Médico').should('be.visible')
    cy.contains('button', '+ Historial').click()
    cy.get('.modal-grande select').first().select('3')
    cy.get('.modal-grande textarea').type('Revisar la evolución en una semana.')
    cy.contains('button', 'Guardar Registro').click()
    cy.contains('.alert-success', 'Registro médico creado exitosamente').should('be.visible')
    cy.then(() => {
      expect(model.state.histories).to.have.length(1)
      expect(model.state.histories[0].historial_medico_detalle[0].observaciones)
        .to.equal('Revisar la evolución en una semana.')
    })
  })

When('HU-18: crea una receta para una mascota con diagnóstico y tratamiento', () => {
    const model = visitAs('personal', '/recetas-tratamientos')
    cy.contains('h1', 'Recetas y Tratamientos').should('be.visible')
    cy.get('.stat-card').should('contain', '1')
    cy.intercept('POST', '**/rest/v1/historial_medico*').as('createPrescriptionHistory')
    cy.intercept('POST', '**/rest/v1/historial_medico_detalle*').as('createPrescriptionDetail')
    cy.contains('button', 'Nueva Receta').click()
    cy.get('.modal-grande select').eq(0).select('35')
    cy.get('.modal-grande textarea').first().type('Dermatitis leve en la piel.')
    cy.get('.modal-grande select').eq(1).select('4')
    cy.get('.modal-grande input[type="number"]').type('5')
    cy.contains('button', 'Crear Receta').click()
    cy.contains('.alert-success', 'Receta creada exitosamente').should('be.visible')
    cy.wait('@createPrescriptionHistory')
    cy.wait('@createPrescriptionDetail')
    cy.then(() => {
      expect(model.state.historyDetails).to.have.length(1)
      expect(model.state.historyDetails[0].id_historial).to.equal(model.state.histories[0].id_historial)
      expect(model.state.historyDetails[0].observaciones).to.include('Dermatitis leve en la piel.')
      expect(model.state.historyDetails[0].id_tratamiento).to.equal('4')
    })
  })

When('HU-19: permite al personal publicar un artículo firmado por su perfil', () => {
    const model = visitAs('personal', '/articulos-blog')
    cy.contains('button', '+ Crear artículo').click()
    cy.get('input[name="titulo"]').type('Consejo veterinario')
    cy.get('select[name="categoria"]').select('Salud')
    cy.get('textarea[name="contenido"]').type('Artículo publicado por el personal.')
    cy.contains('button', 'Publicar artículo').click()
    cy.contains('h2', 'Consejo veterinario').should('be.visible')
    cy.then(() => {
      expect(model.state.articles[0]).to.include({
        titulo: 'Consejo veterinario',
        ci_personal: 'PER-01',
      })
    })
  })

When('HU-20: crea categorías y permite al personal moderar artículos de clientes', () => {
    const model = visitAs('personal', '/articulos-blog')
    cy.on('window:confirm', () => true)
    cy.contains('button', '+ Crear artículo').click()
    cy.get('input[aria-label="Nombre de la nueva categoría"]').type('Dermatología')
    cy.contains('button', 'Crear categoría').click()
    cy.contains('[role="status"]', 'Categoría creada.').should('be.visible')
    cy.get('select[name="categoria"]').should('contain', 'Dermatología')
    cy.visit('/articulos-blog')
    cy.contains('article.blog-card', 'Publicación de Ana')
      .within(() => cy.contains('button', 'Eliminar').click())
    cy.contains('h2', 'Publicación de Ana').should('not.exist')
    cy.then(() => {
      expect(model.state.categories).to.include('Dermatología')
      expect(model.state.articles.some((article) => article.id_articulo === 3)).to.equal(false)
    })
  })

When('HU-21: permite al personal iniciar un chat con un cliente y enviar una imagen', () => {
    const model = visitAs('personal', '/chat')
    cy.contains('h1', 'Chat VetCare').should('be.visible')
    cy.get('button[aria-label="Iniciar chat"]').click()
    cy.contains('button.personal-item', 'Ana López').click()
    cy.get('.mensaje-input').type('Te comparto una imagen.')
    cy.get('input.mensaje-archivo-input').selectFile({
      contents: Cypress.Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/pWQAAAAASUVORK5CYII=', 'base64'),
      fileName: 'mascota.png',
      mimeType: 'image/png',
    }, { force: true })
    cy.get('.btn-enviar').click()
    cy.contains('a', 'mascota.png').should('be.visible')
    cy.then(() => {
      expect(model.state.sentMessage.body).to.equal('Te comparto una imagen.')
      expect(model.state.sentMessage.attachment_type).to.equal('image/png')
      expect(model.state.uploads).to.have.length(1)
    })
  })

When('HU-22: visualiza los horarios asignados al personal', () => {
    const model = visitAs('personal', '/dashboard-personal')
    cy.contains('a', 'Mis Horarios').click()
    cy.contains('h1', 'Mis Horarios').should('be.visible')
    cy.contains('h2', 'Resumen por Servicio').should('be.visible')
    cy.contains('Consulta general').should('be.visible')
    cy.then(() => expect(model.state.scheduleAssignments).to.have.length(1))
  })

When('HU-23: crea un horario base para un servicio', () => {
    const model = visitAs('administrador', '/dashboard-admin')
    cy.contains('a', 'Crear Horario').click()
    cy.contains('h1', 'Crear Horario').should('be.visible')
    cy.get('#horario-servicio').select('7')
    cy.get('#horario-dia').select('Martes')
    cy.get('#horario-inicio').clear().type('08:00')
    cy.get('#horario-fin').clear().type('16:00')
    cy.contains('button', 'Crear horario').click()
    cy.contains('[role="status"]', 'Horario creado.').should('be.visible')
    cy.then(() => expect(model.state.baseSchedules).to.have.length(2))
  })

When('HU-24: asigna un horario base a un miembro del personal', () => {
    const model = visitAs('administrador', '/dashboard-admin')
    cy.contains('a', 'Horarios del Personal').click()
    cy.contains('h1', 'Administración de Horarios').should('be.visible')
    cy.get('#personal').select('PER-01')
    cy.get('#horario').select('11')
    cy.contains('button', 'Asignar Horario').click()
    cy.contains('.success-message', 'Horario asignado correctamente').should('be.visible')
    cy.contains('td', 'Dra. Vet').should('be.visible')
    cy.then(() => expect(model.state.scheduleAssignments).to.have.length(1))
  })

When('HU-25: crea una cuenta de personal asociada a un cargo', () => {
    const model = createTestData('administrador')
    cy.intercept('POST', '**/api/admin/create-user', (request) => {
      expect(request.body).to.include({
        email: 'maria@vetcare.test',
        nombre: 'María Torres',
      })
      request.reply({ statusCode: 200, body: { user: { id: 'new-staff-user' } } })
    }).as('createStaffUser')
    visitAs('administrador', '/asignar-personal', model)
    cy.on('window:alert', () => {})
    cy.get('input[name="correo_personal"]').type('maria@vetcare.test')
    cy.get('input[name="nombre_personal"]').type('María')
    cy.get('input[name="primer_apellido"]').type('Torres')
    cy.get('select[name="id_cargo"]').select('1')
    cy.contains('button', 'Crear personal').click()
    cy.wait('@createStaffUser')
    cy.contains('.personal-list', 'María Torres').should('be.visible')
    cy.then(() => {
      expect(model.state.staffMembers).to.have.length(2)
      expect(model.state.staffMembers[1]).to.include({
        nombre_personal: 'María',
        primer_apellido: 'Torres',
        correo_personal: 'maria@vetcare.test',
        user_id: 'new-staff-user',
      })
    })
  })

When('HU-26: administra cargos con creación, edición y eliminación', () => {
    const model = visitAs('administrador', '/cargos')
    cy.on('window:confirm', () => true)
    cy.get('input[name="nombre_cargo"]').type('Asistente')
    cy.get('input[name="rol"]').type('asistente')
    cy.contains('button', 'Agregar').click()
    cy.contains('tr', 'Asistente').should('be.visible')

    cy.contains('tr', 'Asistente').within(() => cy.contains('button', 'Editar').click())
    cy.get('input[name="nombre_cargo"]').clear().type('Asistente clínico')
    cy.contains('button', 'Actualizar').click()
    cy.contains('tr', 'Asistente clínico').should('be.visible')
    cy.contains('tr', 'Asistente clínico').within(() => cy.contains('button', 'Eliminar').click())
    cy.contains('tr', 'Asistente clínico').should('not.exist')
    cy.then(() => expect(model.state.cargos.some((cargo) => cargo.nombre_cargo === 'Asistente clínico')).to.equal(false))
  })

When('HU-27: genera reportes de inventario, horarios, clientes y personal', () => {
    visitAs('administrador', '/reportes-admin')
    cy.contains('h1', 'Reportes Administrativos').should('be.visible')
    cy.contains('.summary-card', 'Inventario').should('contain', '1')
    cy.contains('.summary-card', 'Clientes').should('contain', '2')
    cy.contains('.summary-card', 'Personal').should('contain', '1')
    cy.contains('h2', 'Inventario detallado').parent().should('contain', 'Croquetas para perro')
    cy.contains('button', 'Volver a cargar reporte').click()
    cy.contains('h1', 'Reportes Administrativos').should('be.visible')
  })

When('HU-28: permite al administrador gestionar su perfil y limita rutas administrativas', () => {
    const model = visitAs('administrador', '/perfil-admin')
    cy.contains('h1', 'Perfil Administrador').should('be.visible')
    cy.get('input[name="nombre_administrador"]').clear().type('Alexandra')
    cy.get('input[name="primer_apellido"]').clear().type('Admin')
    cy.intercept('PATCH', '**/rest/v1/administrador*').as('updateAdministrator')
    cy.on('window:alert', () => {})
    cy.get('.perfil-form').first().contains('button', 'Guardar Cambios').click()
    cy.wait('@updateAdministrator')
    cy.then(() => expect(model.state.administrator.nombre_administrador).to.equal('Alexandra'))

    visitAs('cliente', '/reportes-admin')
    cy.location('pathname').should('eq', '/dashboard')
    cy.contains('h1', 'Dashboard VetCare').should('be.visible')
  })
