import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { resolveBlogIdentity } from '../services/blogService';
import './ArticuloFormulario.css';

function ArticuloFormulario({ user, userRole }) {
  const navigate = useNavigate();
  const { id_articulo: articleId } = useParams();
  const isEditing = Boolean(articleId);
  const [identity, setIdentity] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ titulo: '', contenido: '', categoria: '', imagen_url: '' });
  const [imagenFile, setImagenFile] = useState(null);
  const [imagenPreview, setImagenPreview] = useState('');
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [categoryMessage, setCategoryMessage] = useState('');

  useEffect(() => {
    if (!imagenPreview.startsWith('blob:')) return undefined;
    return () => URL.revokeObjectURL(imagenPreview);
  }, [imagenPreview]);

  useEffect(() => {
    let active = true;

    async function loadForm() {
      setLoading(true);
      setError('');
      if (!user) {
        setLoading(false);
        return;
      }
      if (userRole && !['cliente', 'personal'].includes(userRole.toLowerCase())) {
        setError('Solo clientes y personal pueden crear artículos.');
        setLoading(false);
        return;
      }

      try {
        const currentIdentity = await resolveBlogIdentity(user, userRole);
        if (!currentIdentity) throw new Error('No se encontró el perfil del usuario.');

        const { data: categoryRows, error: categoryError } = await supabase
          .from('categoriasblog')
          .select('categoria')
          .order('categoria');
        if (categoryError) throw categoryError;

        let article = null;
        if (isEditing) {
          const { data, error: articleError } = await supabase
            .from('articulosblog')
            .select('*')
            .eq('id_articulo', articleId)
            .maybeSingle();
          if (articleError) throw articleError;
          if (!data) throw new Error('No se encontró el artículo.');

          if (currentIdentity.role === 'personal') {
            if (data.ci_personal !== currentIdentity.id) {
              throw new Error('Solo puedes editar tus propios artículos.');
            }
          } else {
            const { data: ownership, error: ownershipError } = await supabase
              .from('articulosblog_cliente')
              .select('id_articulo')
              .eq('id_articulo', articleId)
              .eq('ci_cliente', currentIdentity.id)
              .maybeSingle();
            if (ownershipError) throw ownershipError;
            if (!ownership) throw new Error('Solo puedes editar tus propios artículos.');
          }
          article = data;
        }

        if (!active) return;
        setIdentity(currentIdentity);
        setCategories((categoryRows || []).map((item) => item.categoria));
        if (article) {
          setForm({
            titulo: article.titulo || '',
            contenido: article.contenido || '',
            categoria: article.categoria || '',
            imagen_url: article.imagen_url || '',
          });
        }
      } catch (loadError) {
        console.error('Error al preparar el formulario de blog:', loadError);
        if (active) setError(loadError.message || 'No se pudo cargar el formulario.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadForm();
    return () => {
      active = false;
    };
  }, [articleId, isEditing, navigate, user, userRole]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
    if (!allowedImageTypes.includes(file.type)) {
      setError('Selecciona una imagen JPG, PNG, WEBP, GIF o AVIF.');
      event.target.value = '';
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError('La imagen no puede superar los 20 MB.');
      event.target.value = '';
      return;
    }

    setError('');
    setImagenFile(file);
    setImagenPreview(URL.createObjectURL(file));
  };

  const quitarImagen = () => {
    setImagenFile(null);
    setImagenPreview('');
    setForm((current) => ({ ...current, imagen_url: '' }));
  };

  const subirImagen = async (file) => {
    const extensionByType = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/gif': 'gif',
      'image/avif': 'avif',
    };
    const path = `blog/${user.id}/${crypto.randomUUID()}.${extensionByType[file.type]}`;
    const { data, error: uploadError } = await supabase.storage
      .from('imagenes')
      .upload(path, file, { contentType: file.type, upsert: false });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabase.storage
      .from('imagenes')
      .getPublicUrl(data.path);
    return publicUrlData.publicUrl;
  };

  const crearCategoria = async (event) => {
    event.preventDefault();
    const value = nuevaCategoria.trim();
    if (!value) return;

    setCategoryMessage('');
    try {
      const { error: insertError } = await supabase
        .from('categoriasblog')
        .insert({ categoria: value });

      if (insertError) {
        console.error('Error al crear categoría:', insertError);
        setCategoryMessage(insertError.code === '23505'
          ? 'Esa categoría ya existe.'
          : 'No se pudo crear la categoría.');
        return;
      }

      setCategories((current) => [...current, value].sort((a, b) => a.localeCompare(b, 'es')));
      setForm((current) => ({ ...current, categoria: value }));
      setNuevaCategoria('');
      setCategoryMessage('Categoría creada.');
    } catch (insertError) {
      console.error('Error al crear categoría:', insertError);
      setCategoryMessage('No se pudo crear la categoría.');
    }
  };

  const guardarArticulo = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);

    try {
      let imagenUrl = form.imagen_url.trim() || null;
      if (imagenFile) {
        imagenUrl = await subirImagen(imagenFile);
        setForm((current) => ({ ...current, imagen_url: imagenUrl }));
        setImagenFile(null);
        setImagenPreview('');
      }

      const fields = {
        titulo: form.titulo.trim(),
        contenido: form.contenido.trim(),
        categoria: form.categoria || null,
        imagen_url: imagenUrl,
      };

      if (!fields.titulo || !fields.contenido || !fields.categoria) {
        throw new Error('El título, el contenido y la categoría son obligatorios.');
      }

      if (isEditing && identity.role === 'cliente') {
        const { error: updateError } = await supabase.rpc('actualizar_articulo_cliente', {
          p_id_articulo: Number(articleId),
          p_titulo: fields.titulo,
          p_contenido: fields.contenido,
          p_categoria: fields.categoria,
          p_imagen_url: fields.imagen_url,
        });
        if (updateError) throw updateError;
      } else if (isEditing) {
        const { data, error: updateError } = await supabase
          .from('articulosblog')
          .update(fields)
          .eq('id_articulo', articleId)
          .eq('ci_personal', identity.id)
          .select('id_articulo')
          .maybeSingle();
        if (updateError) throw updateError;
        if (!data) throw new Error('No se pudo actualizar el artículo.');
      } else if (identity.role === 'cliente') {
        const { error: createError } = await supabase.rpc('crear_articulo_cliente', {
          p_titulo: fields.titulo,
          p_contenido: fields.contenido,
          p_categoria: fields.categoria,
          p_imagen_url: fields.imagen_url,
        });
        if (createError) throw createError;
      } else {
        const { error: createError } = await supabase
          .from('articulosblog')
          .insert({
            ...fields,
            ci_personal: identity.id,
            estado: 'publicado',
          });
        if (createError) throw createError;
      }

      navigate('/articulos-blog');
    } catch (saveError) {
      console.error('Error al guardar el artículo:', saveError);
      setError(saveError.message || 'No se pudo guardar el artículo.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="article-form-page"><p>Cargando formulario...</p></div>;

  if (error && !identity) {
    return (
      <div className="article-form-page">
        <p className="article-form-alert" role="alert">{error}</p>
        <button type="button" className="article-secondary-button" onClick={() => navigate('/articulos-blog')}>
          Volver al blog
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="article-form-page">
        <p>Inicia sesión para publicar artículos.</p>
        <button type="button" className="article-secondary-button" onClick={() => navigate('/iniciar-sesion')}>
          Iniciar sesión
        </button>
      </div>
    );
  }

  return (
    <div className="article-form-page">
      <button type="button" className="article-back-button" onClick={() => navigate('/articulos-blog')}>
        ← Volver al blog
      </button>
      <section className="article-form-card">
        <header>
          <p className="blog-eyebrow">{isEditing ? 'Actualiza tu publicación' : 'Comparte con la comunidad'}</p>
          <h1>{isEditing ? 'Editar artículo' : 'Crear artículo'}</h1>
          <p>Completa los datos para publicar en el blog de VetCare.</p>
        </header>

        {error && <p className="article-form-alert" role="alert">{error}</p>}

        <form onSubmit={guardarArticulo}>
          <label>
            Título
            <input name="titulo" value={form.titulo} onChange={handleChange} maxLength="200" required />
          </label>

          <label>
            Categoría
            <select name="categoria" value={form.categoria} onChange={handleChange} required>
              <option value="">Selecciona una categoría</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>

          {identity?.role === 'personal' && (
            <fieldset className="article-category-creator">
              <legend>Administrar categorías</legend>
              <div>
                <input
                  value={nuevaCategoria}
                  onChange={(event) => setNuevaCategoria(event.target.value)}
                  placeholder="Nombre de la nueva categoría"
                  aria-label="Nombre de la nueva categoría"
                />
                <button type="button" className="article-secondary-button" onClick={crearCategoria}>
                  Crear categoría
                </button>
              </div>
              {categoryMessage && <p role="status">{categoryMessage}</p>}
            </fieldset>
          )}

          <label>
            Contenido
            <textarea
              name="contenido"
              value={form.contenido}
              onChange={handleChange}
              rows="10"
              required
            />
          </label>

          <div className="article-image-field">
            <label htmlFor="article-image">Imagen del artículo (opcional)</label>
            <input
              id="article-image"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              onChange={handleImageChange}
              disabled={saving}
            />
            <p>Formatos JPG, PNG, WEBP, GIF o AVIF. Máximo 20 MB. Se guardará en el almacenamiento de VetCare.</p>
            {(imagenPreview || form.imagen_url) && (
              <div className="article-image-preview">
                <img src={imagenPreview || form.imagen_url} alt="Vista previa de la imagen del artículo" />
                <button type="button" className="article-secondary-button" onClick={quitarImagen} disabled={saving}>
                  Quitar imagen
                </button>
              </div>
            )}
          </div>

          <p className="article-form-note">Al guardar, el artículo se publica automáticamente.</p>
          <div className="article-form-actions">
            <button type="button" className="article-secondary-button" onClick={() => navigate('/articulos-blog')}>
              Cancelar
            </button>
            <button type="submit" className="blog-primary-button" disabled={saving}>
              {saving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Publicar artículo'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ArticuloFormulario;
