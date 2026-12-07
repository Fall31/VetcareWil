const adminPaths = [
  '/dashboard-admin',
  '/perfil-admin',
  '/asignar-personal',
  '/reportes-admin',
  '/cargos',
  '/inventario',
  '/horarios',
  '/crear-horario',
]

const personalPaths = [
  '/dashboard-personal',
  '/perfil-personal',
  '/mis-reservas',
  '/mis-horarios',
  '/historial-medico-personal',
  '/recetas-tratamientos',
  '/chat',
  '/chat-personal',
  '/agregar-producto',
  '/proveedores',
  '/catalogo-servicios',
  '/servicios',
  '/articulos-blog',
  '/gestion-blog',
]

const clientPaths = [
  '/dashboard',
  '/perfil',
  '/mascotas',
  '/catalogo-productos',
  '/catalogo-servicios',
  '/carrito',
  '/reservas',
  '/historial',
  '/articulos-blog',
  '/chat',
]

export function isRolePathAllowed(role, pathname) {
  const normalizedRole = role?.toLowerCase().trim()

  if (normalizedRole === 'administrador') {
    return adminPaths.some((path) => pathname.startsWith(path))
  }

  if (normalizedRole === 'personal') {
    return personalPaths.some((path) => pathname.startsWith(path))
  }

  if (normalizedRole === 'cliente') {
    return clientPaths.includes(pathname)
      || pathname.startsWith('/historial/')
      || pathname.startsWith('/articulos-blog/')
  }

  return true
}
