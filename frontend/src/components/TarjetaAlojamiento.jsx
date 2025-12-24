import React from 'react';
import useAlmacenAlojamientos from '../store/almacenAlojamientos';
import useAlmacenUsuarios from '../store/almacenUsuarios';

const TarjetaAlojamiento = ({ alojamiento }) => {
    const { reservas, reservarAlojamiento } = useAlmacenAlojamientos();
    const { usuario, estaAutenticado } = useAlmacenUsuarios();

    // Verificar si ya está en lista (por ID de alojamiento)
    const estaReservado = reservas.some(r => r.stayId === alojamiento.id);

    const manejarReserva = () => {
        if (!estaAutenticado || usuario?.rol !== 'cliente') {
            return;
        }
        reservarAlojamiento(alojamiento);
    };

    const puedeReservar = estaAutenticado && usuario?.rol === 'cliente';

    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden transform transition duration-300 hover:scale-105 hover:shadow-2xl flex flex-col h-full">
            <div className="relative h-48 overflow-hidden">
                <img
                    src={alojamiento.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500'}
                    alt={alojamiento.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500';
                    }}
                />
                <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full shadow-md">
                    <span className="text-lg font-bold text-cyan-700">
                        ${alojamiento.price.toLocaleString('es-CO')}
                    </span>
                    <span className="text-sm text-gray-600">/noche</span>
                </div>
            </div>

            <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-gray-800 leading-tight">
                        {alojamiento.name}
                    </h3>
                    <div className="flex items-center bg-yellow-100 px-2 py-1 rounded text-sm">
                        <span className="text-yellow-500 mr-1">★</span>
                        <span className="font-bold text-gray-700">{alojamiento.rating || 4.5}</span>
                    </div>
                </div>

                <div className="flex items-center text-gray-600 mb-3">
                    <svg className="w-4 h-4 mr-2 text-cyan-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-sm">{alojamiento.location}</span>
                </div>

                {/* Comodidades */}
                <div className="mb-4 text-xs text-gray-500 flex flex-wrap gap-2">
                    {alojamiento.amenities?.slice(0, 3).map((amenity, index) => (
                        <span key={index} className="bg-gray-100 px-2 py-1 rounded-full">
                            {amenity}
                        </span>
                    ))}
                    {alojamiento.amenities?.length > 3 && (
                        <span className="px-2 py-1">
                            +{alojamiento.amenities.length - 3} más
                        </span>
                    )}
                </div>

                <div className="mt-auto">
                    {puedeReservar ? (
                        <button
                            onClick={manejarReserva}
                            disabled={estaReservado}
                            className={`w-full font-bold py-2 px-4 rounded-lg transition duration-200 ${estaReservado
                                ? 'bg-green-100 text-green-700 cursor-default'
                                : 'bg-cyan-600 hover:bg-cyan-700 text-white'
                                }`}
                        >
                            {estaReservado ? '✓ En tu lista' : 'Reservar'}
                        </button>
                    ) : (
                        <div className="w-full text-center py-2 px-4 bg-gray-200 text-gray-500 rounded-lg cursor-not-allowed text-sm">
                            {estaAutenticado ? 'Solo clientes pueden reservar' : 'Inicia sesión para reservar'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TarjetaAlojamiento;
