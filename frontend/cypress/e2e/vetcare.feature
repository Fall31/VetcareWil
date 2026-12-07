# language: es

Característica: Historias de usuario de VetCare
  Como usuario de VetCare
  Quiero completar las tareas principales de la aplicación
  Para confirmar que los flujos funcionan según lo esperado

  Escenario: HU-01a registra una cuenta de cliente
    Cuando HU-01a: registra una cuenta de cliente

  Escenario: HU-01b inicia sesión y permite cerrar la sesión
    Cuando HU-01b: inicia sesión y permite cerrar la sesión

  Escenario: HU-02 muestra el panel del cliente y permite actualizar su perfil
    Cuando HU-02: muestra el panel del cliente y permite actualizar su perfil

  Escenario: HU-03 muestra navegación distinta para cliente, personal y administrador
    Cuando HU-03: muestra navegación distinta para cliente, personal y administrador

  Escenario: HU-04 crea, actualiza y elimina una mascota del cliente
    Cuando HU-04: crea, actualiza y elimina una mascota del cliente

  Escenario: HU-05 consulta y busca servicios disponibles
    Cuando HU-05: consulta y busca servicios disponibles sin filtros por categoría

  @reservas
  Escenario: HU-06 crea una reserva eligiendo mascota, servicio, fecha y hora
    Cuando HU-06: crea una reserva eligiendo mascota, servicio, fecha y hora disponible

  Escenario: HU-07 consulta y cancela una reserva propia pendiente
    Cuando HU-07: consulta y cancela una reserva propia pendiente

  Escenario: HU-08 muestra el historial de mascotas
    Cuando HU-08: muestra los registros visibles del historial de mascotas

  Escenario: HU-09 busca un producto y lo agrega al carrito
    Cuando HU-09: busca un producto y lo agrega al carrito

  Escenario: HU-10 revisa el total y vacía el carrito
    Cuando HU-10: revisa el total del carrito, muestra el resumen y permite vaciarlo

  Escenario: HU-11 lee y busca artículos del blog
    Cuando HU-11: lee y busca artículos del blog por texto

  Escenario: HU-12 gestiona su artículo sin modificar artículos de otros autores
    Cuando HU-12: crea, edita y elimina su artículo sin modificar los de otros autores

  Escenario: HU-13 inicia un chat desde el artículo de un autor
    Cuando HU-13: abre un chat directamente desde el artículo de un autor

  Escenario: HU-14 el personal crea servicios
    Cuando HU-14: permite al personal crear servicios desde su catálogo de gestión

  @inventario
  Escenario: HU-15 gestiona proveedores, productos e inventario
    Cuando HU-15: gestiona proveedores, incorpora productos y ve el inventario administrativo

  Escenario: HU-16 el personal actualiza reservas asignadas
    Cuando HU-16: revisa reservas asignadas y actualiza su estado y comentarios

  Escenario: HU-17 registra un diagnóstico y observaciones
    Cuando HU-17: registra un diagnóstico y observaciones en el historial médico

  Escenario: HU-18 crea una receta con diagnóstico y tratamiento
    Cuando HU-18: crea una receta para una mascota con diagnóstico y tratamiento

  Escenario: HU-19 el personal publica un artículo firmado por su perfil
    Cuando HU-19: permite al personal publicar un artículo firmado por su perfil

  Escenario: HU-20 crea categorías y modera artículos de clientes
    Cuando HU-20: crea categorías y permite al personal moderar artículos de clientes

  Escenario: HU-21 el personal inicia un chat y envía una imagen
    Cuando HU-21: permite al personal iniciar un chat con un cliente y enviar una imagen

  Escenario: HU-22 el personal visualiza sus horarios asignados
    Cuando HU-22: visualiza los horarios asignados al personal

  Escenario: HU-23 crea un horario base para un servicio
    Cuando HU-23: crea un horario base para un servicio

  Escenario: HU-24 asigna un horario base a un miembro del personal
    Cuando HU-24: asigna un horario base a un miembro del personal

  Escenario: HU-25 crea una cuenta de personal asociada a un cargo
    Cuando HU-25: crea una cuenta de personal asociada a un cargo

  Escenario: HU-26 administra cargos con creación, edición y eliminación
    Cuando HU-26: administra cargos con creación, edición y eliminación

  Escenario: HU-27 genera reportes administrativos
    Cuando HU-27: genera reportes de inventario, horarios, clientes y personal

  Escenario: HU-28 el administrador gestiona su perfil y las rutas están protegidas
    Cuando HU-28: permite al administrador gestionar su perfil y limita rutas administrativas
