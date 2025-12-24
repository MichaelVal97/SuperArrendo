import React, { useEffect, useState, useMemo } from 'react';
import useAlmacenAlojamientos from '../store/almacenAlojamientos';
import TarjetaAlojamiento from './TarjetaAlojamiento';

const ListaAlojamientos = () => {
    const { alojamientos, estaCargando, error, obtenerAlojamientos, terminoBusqueda } = useAlmacenAlojamientos();

    // Estados para filtros
    const [filtroRating, setFiltroRating] = useState(0);
    const [filtroAmenidades, setFiltroAmenidades] = useState([]);
    const [mostrarFiltros, setMostrarFiltros] = useState(false);

    useEffect(() => {
        obtenerAlojamientos();
    }, []);

    // Extraer todas las amenidades únicas
    const todasAmenidades = useMemo(() => {
        const setAmenidades = new Set();
        alojamientos.forEach(a => {
            if (a.amenities) {
                a.amenities.forEach(amenity => setAmenidades.add(amenity));
            }
        });
        return Array.from(setAmenidades).sort();
    }, [alojamientos]);

    const toggleAmenidad = (amenidad) => {
        setFiltroAmenidades(prev =>
            prev.includes(amenidad)
                ? prev.filter(a => a !== amenidad)
                : [...prev, amenidad]
        );
    };

    // Lógica de filtrado combinada
    const alojamientosFiltrados = useMemo(() => {
        return alojamientos.filter(a => {
            // Filtro por texto
            const coincideTexto = !terminoBusqueda ||
                a.name.toLowerCase().includes(terminoBusqueda.toLowerCase()) ||
                a.location.toLowerCase().includes(terminoBusqueda.toLowerCase());

            // Filtro por rating
            const coincideRating = !filtroRating || (a.rating || 0) >= filtroRating;

            // Filtro por amenidades (debe tener TODAS las seleccionadas)
            const coincideAmenidades = filtroAmenidades.length === 0 ||
                filtroAmenidades.every(filtro => a.amenities?.includes(filtro));

            return coincideTexto && coincideRating && coincideAmenidades;
        });
    }, [alojamientos, terminoBusqueda, filtroRating, filtroAmenidades]);

    if (estaCargando) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-cyan-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg" role="alert">
                <p className="font-bold">Error</p>
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div>
            {/* Barra de Filtros */}
            <div className="mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold text-gray-700 flex items-center">
                        <svg className="w-5 h-5 mr-2 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                        </svg>
                        Filtros
                    </h3>
                    <button
                        onClick={() => setMostrarFiltros(!mostrarFiltros)}
                        className="text-sm text-cyan-600 font-medium hover:underline"
                    >
                        {mostrarFiltros ? 'Ocultar filtros' : 'Mostrar filtros'}
                    </button>
                </div>

                {mostrarFiltros && (
                    <div className="animate-fade-in-down mt-4 space-y-4">
                        {/* Filtro por Rating */}
                        <div>
                            <span className="text-sm text-gray-600 font-medium block mb-2">Calificación mínima:</span>
                            <div className="flex gap-2">
                                {[0, 3, 4, 4.5].map(rating => (
                                    <button
                                        key={rating}
                                        onClick={() => setFiltroRating(rating)}
                                        className={`px-3 py-1 rounded-full text-sm border transition ${filtroRating === rating
                                                ? 'bg-cyan-100 border-cyan-300 text-cyan-700 font-semibold'
                                                : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                                            }`}
                                    >
                                        {rating === 0 ? 'Todas' : `${rating}+ ★`}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Filtro por Amenidades */}
                        <div>
                            <span className="text-sm text-gray-600 font-medium block mb-2">Comodidades:</span>
                            <div className="flex flex-wrap gap-2">
                                {todasAmenidades.map(amenidad => (
                                    <button
                                        key={amenidad}
                                        onClick={() => toggleAmenidad(amenidad)}
                                        className={`px-3 py-1 rounded-full text-xs border transition flex items-center ${filtroAmenidades.includes(amenidad)
                                                ? 'bg-blue-100 border-blue-300 text-blue-700 font-semibold'
                                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        {filtroAmenidades.includes(amenidad) && (
                                            <span className="mr-1">✓</span>
                                        )}
                                        {amenidad}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Resumen de resultados */}
                        <div className="text-xs text-gray-500 pt-2 border-t mt-2">
                            Mostrando {alojamientosFiltrados.length} resultados
                        </div>
                    </div>
                )}
            </div>

            {alojamientosFiltrados.length === 0 ? (
                <div className="bg-gradient-to-r from-slate-100 to-cyan-100 border border-cyan-300 text-slate-800 px-8 py-12 rounded-xl text-center">
                    <svg
                        className="w-20 h-20 mx-auto mb-4 text-cyan-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                        />
                    </svg>
                    <p className="text-xl font-semibold mb-2">
                        No se encontraron propiedades
                    </p>
                    <p className="text-cyan-700">
                        Intenta ajustar tus filtros de búsqueda
                    </p>
                    <button
                        onClick={() => {
                            setFiltroAmenidades([]);
                            setFiltroRating(0);
                        }}
                        className="mt-4 text-sm text-cyan-600 font-bold underline"
                    >
                        Limpiar filtros
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    {alojamientosFiltrados.map((alojamiento) => (
                        <TarjetaAlojamiento key={alojamiento.id} alojamiento={alojamiento} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ListaAlojamientos;
