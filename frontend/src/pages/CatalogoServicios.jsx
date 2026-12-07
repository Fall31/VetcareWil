import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import './CatalogoServicios.css';

function CatalogoServicios() {
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('nombre-asc');
  const navigate = useNavigate();

  const serviciosFiltrados = useMemo(() => {
    let filtered = [...servicios];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(s =>
        s.nombre_servicio?.toLowerCase().includes(term) ||
        s.descripcion?.toLowerCase().includes(term)
      );
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'nombre-asc':
          return (a.nombre_servicio || '').localeCompare(b.nombre_servicio || '');
        case 'nombre-desc':
          return (b.nombre_servicio || '').localeCompare(a.nombre_servicio || '');
        case 'precio-asc':
          return Number(a.precio_base) - Number(b.precio_base);
        case 'precio-desc':
          return Number(b.precio_base) - Number(a.precio_base);
        default:
          return 0;
      }
    });

    return filtered;
  }, [servicios, searchTerm, sortBy]);

  useEffect(() => {
    fetchServicios();
  }, []);

  const fetchServicios = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const { data, error } = await supabase
        .from('servicio')
        .select('*')
        .order('nombre_servicio', { ascending: true });

      if (error) throw error;
      setServicios(data || []);
    } catch (error) {
      console.error('Error al cargar servicios:', error);
      setLoadError(error.message || 'No se pudieron cargar los servicios.');
    } finally {
      setLoading(false);
    }
  };

  const abrirReserva = (servicio) => {
    navigate('/reservas', { state: { servicioSeleccionado: servicio } });
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSortBy('nombre-asc');
  };

  if (loading) {
    return (
      <div className="catalogo-servicios">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando servicios...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="catalogo-servicios">
        <div className="empty-state" role="alert">
          <h3>No se pudieron cargar los servicios</h3>
          <p>{loadError}</p>
          <button onClick={fetchServicios} className="btn-reset">Reintentar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="catalogo-servicios">
      <div className="catalogo-header">
        <h1>Catálogo de Servicios</h1>
        <p className="catalogo-subtitle">Descubre todos nuestros servicios veterinarios</p>
        {serviciosFiltrados.length > 0 && (
          <div className="results-count">
            {serviciosFiltrados.length} {serviciosFiltrados.length === 1 ? 'servicio encontrado' : 'servicios encontrados'}
          </div>
        )}
      </div>

      <div className="filters-bar">
        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar servicios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-selects">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="nombre-asc">Nombre A-Z</option>
            <option value="nombre-desc">Nombre Z-A</option>
            <option value="precio-asc">Precio: Menor a Mayor</option>
            <option value="precio-desc">Precio: Mayor a Menor</option>
          </select>
        </div>
      </div>

      {serviciosFiltrados.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"></div>
          <h3>{servicios.length ? 'No se encontraron servicios' : 'Aún no hay servicios registrados'}</h3>
          {servicios.length > 0 && (
            <>
              <p>Intenta ajustar los filtros de búsqueda</p>
              <button onClick={resetFilters} className="btn-reset">
                Limpiar filtros
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="servicios-grid">
          {serviciosFiltrados.map((servicio, index) => (
            <div
              key={servicio.id_servicio}
              className="servicio-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="servicio-header">
                <h3>{servicio.nombre_servicio}</h3>
                {servicio.categoria && (
                  <span className="categoria-badge">{servicio.categoria}</span>
                )}
              </div>

              <p className="servicio-descripcion">{servicio.descripcion}</p>

              <div className="servicio-details">
                {servicio.duracion && (
                  <div className="detail-item">
                    <span className="detail-icon"></span>
                    <span>{servicio.duracion} min</span>
                  </div>
                )}
                {servicio.requiere_equipo && (
                  <div className="servicio-detail-item">
                    <span className="detail-icon" aria-hidden="true">⚙️</span>
                    <span>Requiere equipo especial</span>
                  </div>
                )}
              </div>

              <div className="servicio-footer">
                <div className="precio-container">
                  <span className="precio-label">Precio</span>
                  <span className="servicio-precio">Bs. {Number(servicio.precio_base).toFixed(2)}</span>
                </div>
                <button
                  className="btn-reservar"
                  onClick={() => abrirReserva(servicio)}
                  disabled={servicio.estado_servicio !== 'activo'}
                >
                  {servicio.estado_servicio === 'activo' ? 'Reservar' : 'No disponible'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CatalogoServicios;
