import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { resolveBlogIdentity } from '../services/blogService';
import { filterBlogArticles } from '../utils/blogArticles';
import './ArticulosBlog.css';

function ArticulosBlog({ user, userRole }) {
  const navigate = useNavigate();
  const [articulos, setArticulos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [articulosPropios, setArticulosPropios] = useState([]);
  const [identity, setIdentity] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [startingChatId, setStartingChatId] = useState(null);

  useEffect(() => {
    let active = true;

    async function cargarBlog() {
      setLoading(true);
      setError('');

      try {
        const [articlesResult, categoriesResult] = await Promise.all([
          supabase
            .from('articulosblog')
            .select('*')
            .eq('estado', 'publicado')
            .order('fecha_creacion', { ascending: false }),
          supabase.from('categoriasblog').select('categoria').order('categoria'),
        ]);

        if (articlesResult.error) throw articlesResult.error;
        if (categoriesResult.error) throw categoriesResult.error;

        const publishedArticles = articlesResult.data || [];
        let authorsByArticle = new Map();
        if (publishedArticles.length) {
          const { data: authors, error: authorsError } = await supabase.rpc(
            'get_blog_article_authors',
            { p_article_ids: publishedArticles.map((article) => article.id_articulo) }
          );
          if (authorsError) throw authorsError;
          authorsByArticle = new Map((authors || []).map((author) => [author.article_id, author]));
        }

        let currentIdentity = null;
        let ownArticleIds = [];
        if (user && ['cliente', 'personal'].includes(userRole?.toLowerCase())) {
          currentIdentity = await resolveBlogIdentity(user, userRole);
          if (currentIdentity?.role === 'cliente') {
            const { data, error: ownershipError } = await supabase
              .from('articulosblog_cliente')
              .select('id_articulo')
              .eq('ci_cliente', currentIdentity.id);

            if (ownershipError) throw ownershipError;
            ownArticleIds = (data || []).map((item) => item.id_articulo);
          }
        }

        if (!active) return;
        setArticulos(publishedArticles.map((article) => ({
          ...article,
          author: authorsByArticle.get(article.id_articulo) || null,
        })));
        setCategorias((categoriesResult.data || []).map((item) => item.categoria));
        setIdentity(currentIdentity);
        setArticulosPropios(ownArticleIds);
      } catch (loadError) {
        console.error('Error al cargar el blog:', loadError);
        if (active) setError('No se pudo cargar el blog. Inténtalo de nuevo más tarde.');
      } finally {
        if (active) setLoading(false);
      }
    }

    cargarBlog();
    return () => {
      active = false;
    };
  }, [user, userRole]);

  const articulosFiltrados = filterBlogArticles(articulos, busqueda, categoriaSeleccionada);

  const eliminarArticulo = async (articulo) => {
    if (!window.confirm(`¿Eliminar "${articulo.titulo}"? Esta acción no se puede deshacer.`)) return;
    setActionError('');

    try {
      if (identity.role === 'personal') {
        const { data, error: deleteError } = await supabase
          .from('articulosblog')
          .delete()
          .eq('id_articulo', articulo.id_articulo)
          .select('id_articulo')
          .maybeSingle();

        if (deleteError) throw deleteError;
        if (!data) throw new Error('No se pudo eliminar el artículo.');
      } else {
        const { error: deleteError } = await supabase.rpc('eliminar_articulo_cliente', {
          p_id_articulo: articulo.id_articulo,
        });
        if (deleteError) throw deleteError;
      }

      setArticulos((current) => current.filter((item) => item.id_articulo !== articulo.id_articulo));
      setArticulosPropios((current) => current.filter((id) => id !== articulo.id_articulo));
    } catch (deleteError) {
      console.error('Error al eliminar el artículo:', deleteError);
      setActionError('No se pudo eliminar el artículo. Verifica tus permisos e inténtalo de nuevo.');
    }
  };

  const hablarConAutor = async (articulo) => {
    if (!user) {
      navigate('/iniciar-sesion');
      return;
    }

    if (!identity || !articulo.author?.author_user_id) {
      setActionError('No fue posible abrir un chat con el autor de este artículo.');
      return;
    }

    setActionError('');
    setStartingChatId(articulo.id_articulo);
    try {
      const { data: conversationId, error: chatError } = await supabase.rpc(
        'get_or_create_chat_conversation',
        { p_other_user_id: articulo.author.author_user_id }
      );
      if (chatError) throw chatError;
      if (!conversationId) throw new Error('No se pudo crear la conversación.');

      navigate('/chat', { state: { conversationId } });
    } catch (chatError) {
      console.error('Error al abrir el chat con el autor:', chatError);
      setActionError(chatError.message || 'No se pudo abrir el chat con el autor.');
    } finally {
      setStartingChatId(null);
    }
  };

  if (loading) {
    return <div className="blog-page"><p className="blog-message">Cargando artículos...</p></div>;
  }

  if (error) {
    return <div className="blog-page"><p className="blog-message blog-error">{error}</p></div>;
  }

  return (
    <div className="blog-page">
      <header className="blog-page-header">
        <div>
          <p className="blog-eyebrow">Consejos y novedades</p>
          <h1>Blog VetCare</h1>
          <p>Experiencias, cuidados y consejos compartidos por nuestra comunidad.</p>
        </div>
        {identity && (
          <button className="blog-primary-button" onClick={() => navigate('/articulos-blog/nuevo')}>
            + Crear artículo
          </button>
        )}
      </header>

      <section className="blog-toolbar" aria-label="Buscar artículos">
        <label className="blog-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por título, contenido o categoría..."
            aria-label="Buscar por título, contenido o categoría"
          />
        </label>
        <select
          value={categoriaSeleccionada}
          onChange={(event) => setCategoriaSeleccionada(event.target.value)}
          aria-label="Filtrar por categoría"
        >
          <option value="">Todas las categorías</option>
          {categorias.map((categoria) => (
            <option key={categoria} value={categoria}>{categoria}</option>
          ))}
        </select>
      </section>

      {actionError && <p className="blog-feedback blog-error" role="alert">{actionError}</p>}

      {articulosFiltrados.length === 0 ? (
        <section className="blog-empty">
          <span aria-hidden="true">🐾</span>
          <h2>{articulos.length ? 'No encontramos artículos' : 'Aún no hay artículos publicados'}</h2>
          <p>{articulos.length ? 'Prueba con otra búsqueda o categoría.' : 'Cuando se publique un artículo, aparecerá aquí.'}</p>
          {identity && !articulos.length && (
            <button className="blog-primary-button" onClick={() => navigate('/articulos-blog/nuevo')}>
              Crear el primer artículo
            </button>
          )}
        </section>
      ) : (
        <section className="blog-grid" aria-label="Artículos publicados">
          {articulosFiltrados.map((articulo) => {
            const esPropio = identity?.role === 'personal'
              ? articulo.ci_personal === identity.id
              : identity?.role === 'cliente' && articulosPropios.includes(articulo.id_articulo);

            return (
              <article className="blog-card" key={articulo.id_articulo}>
                {articulo.imagen_url && (
                  <img className="blog-card-image" src={articulo.imagen_url} alt="" loading="lazy" />
                )}
                <div className="blog-card-body">
                  <div className="blog-card-meta">
                    <span className="blog-category">{articulo.categoria || 'General'}</span>
                    <span>
                      {articulo.author
                        ? `${articulo.author.author_name} · ${articulo.author.author_role}`
                        : articulo.ci_personal ? 'Personal VetCare' : 'Comunidad VetCare'}
                    </span>
                  </div>
                  <h2>{articulo.titulo}</h2>
                  <p className="blog-card-content">{articulo.contenido}</p>
                  <footer className="blog-card-footer">
                    <time dateTime={articulo.fecha_creacion}>
                      {articulo.fecha_creacion
                        ? new Date(articulo.fecha_creacion).toLocaleDateString('es', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                        : ''}
                    </time>
                    <button
                      type="button"
                      className="blog-chat-button"
                      onClick={() => hablarConAutor(articulo)}
                      disabled={startingChatId === articulo.id_articulo
                        || (user && !identity)
                        || (identity && (!articulo.author?.author_user_id || articulo.author.author_user_id === user?.id))}
                      title={articulo.author?.author_user_id === user?.id
                        ? 'Este artículo es tuyo'
                        : user && !identity
                          ? 'El chat está disponible para clientes y personal'
                          : undefined}
                    >
                      {startingChatId === articulo.id_articulo
                        ? 'Abriendo chat...'
                        : articulo.author?.author_user_id === user?.id
                          ? 'Tu artículo'
                          : 'Hablar con autor'}
                    </button>
                    {(esPropio || identity?.role === 'personal') && (
                      <div className="blog-card-actions">
                        {esPropio && (
                          <button
                            className="blog-link-button"
                            onClick={() => navigate(`/articulos-blog/${articulo.id_articulo}/editar`)}
                          >
                            Editar
                          </button>
                        )}
                        {identity?.role === 'personal' || esPropio ? (
                          <button className="blog-delete-button" onClick={() => eliminarArticulo(articulo)}>
                            Eliminar
                          </button>
                        ) : null}
                      </div>
                    )}
                  </footer>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

export default ArticulosBlog;
