import { supabase } from '../lib/supabaseClient';

export async function resolveBlogIdentity(user, role) {
  const normalizedRole = role?.toLowerCase();
  const roles = ['personal', 'cliente'].includes(normalizedRole)
    ? [normalizedRole]
    : ['personal', 'cliente'];

  for (const currentRole of roles) {
    const isPersonal = currentRole === 'personal';
    const table = isPersonal ? 'personal' : 'cliente';
    const idColumn = isPersonal ? 'ci_personal' : 'ci_cliente';
    const emailColumn = isPersonal ? 'correo_personal' : 'correo_cliente';
    let { data, error } = await supabase
      .from(table)
      .select(idColumn)
      .eq('user_id', user.id)
      .maybeSingle();
    if (error) throw error;

    if (!data && user.email) {
      const result = await supabase
        .from(table)
        .select(idColumn)
        .ilike(emailColumn, user.email)
        .maybeSingle();
      data = result.data;
      error = result.error;
      if (error) throw error;
    }

    if (data) return { role: currentRole, id: data[idColumn] };
  }

  throw new Error('No se encontró el perfil asociado a esta cuenta.');
}
