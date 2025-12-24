import React from 'react';
import useAlmacenAlojamientos from '../store/almacenAlojamientos';
import useAlmacenUsuarios from '../store/almacenUsuarios';

// Componente individual para cada reserva
const ReservaItem = ({ reserva, alojamiento, onCancel, onUpdate }) => {
    // Si no hay alojamiento (data inconsistente), no renderizar
    if (!alojamiento) return null;

    const cambiarFecha = (campo, valor) => {
        onUpdate(reserva.id, { [campo]: valor });
    };

    const cambiarHabitacion = (e) => {
        const roomTypeId = e.target.value;
        const room = alojamiento.room_types.find(r => r.id === roomTypeId);

        onUpdate(reserva.id, {
            roomId: roomTypeId,
            roomName: room.name,
            pricePerNight: room.price
        });
    };

    const cambiarHuespedes = (e) => {
        onUpdate(reserva.id, { guests: parseInt(e.target.value) });
    };

    const confirmarReserva = () => {
        if (!reserva.startDate || !reserva.endDate) {
            alert("Por favor selecciona las fechas");
            return;
        }
        onUpdate(reserva.id, { status: 'confirmed' });
    };

    const editarReserva = () => {
        onUpdate(reserva.id, { status: 'draft' });
    };

    // Cálculos
    const calcularNoches = () => {
        if (!reserva.startDate || !reserva.endDate) return 0;
        const inicio = new Date(reserva.startDate);
        const fin = new Date(reserva.endDate);
        const diferencia = fin - inicio;
        const noches = Math.ceil(diferencia / (1000 * 60 * 60 * 24));
        return noches > 0 ? noches : 0;
    };

    const noches = calcularNoches();
    const precioTotal = reserva.pricePerNight * noches;
    const estaConfirmada = reserva.status === 'confirmed';

    return (
        <div className={`border rounded-xl p-5 mb-4 transition-all duration-300 ${estaConfirmada
            ? 'bg-green-50 border-green-200'
            : 'bg-white border-gray-200 hover:shadow-md'
            }`}>
            {/* Encabezado de la Reserva */}
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h4 className="font-bold text-gray-800 text-lg">{alojamiento.name}</h4>
                    <p className="text-sm text-gray-500">{alojamiento.location}</p>
                    {estaConfirmada && (
                        <span className="inline-block mt-1 bg-green-100 text-green-700 text-xs font-bold px-2 py-0.5 rounded-full">
                            Reserva Confirmada ✓
                        </span>
                    )}
                </div>
                {!estaConfirmada ? (
                    <button
                        onClick={() => onCancel(reserva.id)}
                        className="text-gray-400 hover:text-red-500 transition"
                        title="Eliminar"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                ) : (
                    <button
                        onClick={editarReserva}
                        className="text-blue-600 hover:text-blue-800 text-sm font-semibold underline"
                    >
                        Editar
                    </button>
                )}
            </div>

            {/* Cuerpo de la Reserva */}
            <div className="space-y-4">
                {/* Selección de Tipo de Habitación */}
                <div>
                    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                        Tipo de Habitación
                    </label>
                    {estaConfirmada ? (
                        <p className="font-medium text-gray-800">{reserva.roomName}</p>
                    ) : (
                        <select
                            value={reserva.roomId || ''}
                            onChange={cambiarHabitacion}
                            className="w-full text-sm border-gray-300 rounded-lg shadow-sm focus:border-cyan-500 focus:ring focus:ring-cyan-200"
                        >
                            {alojamiento.room_types?.map(room => (
                                <option key={room.id} value={room.id}>
                                    {room.name} - ${room.price.toLocaleString('es-CO')}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                {/* Fechas y Huéspedes */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2 sm:col-span-1">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                            Fechas
                        </label>
                        {estaConfirmada ? (
                            <p className="text-sm text-gray-800">
                                {reserva.startDate} <span className="text-gray-400">→</span> {reserva.endDate}
                            </p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <input
                                    type="date"
                                    value={reserva.startDate}
                                    onChange={(e) => cambiarFecha('startDate', e.target.value)}
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full text-sm border-gray-300 rounded-lg"
                                />
                                <input
                                    type="date"
                                    value={reserva.endDate}
                                    onChange={(e) => cambiarFecha('endDate', e.target.value)}
                                    min={reserva.startDate || new Date().toISOString().split('T')[0]}
                                    className="w-full text-sm border-gray-300 rounded-lg"
                                />
                            </div>
                        )}
                    </div>

                    <div className="col-span-2 sm:col-span-1">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                            Huéspedes
                        </label>
                        {estaConfirmada ? (
                            <p className="text-sm text-gray-800">{reserva.guests} personas</p>
                        ) : (
                            <select
                                value={reserva.guests}
                                onChange={cambiarHuespedes}
                                className="w-full text-sm border-gray-300 rounded-lg"
                            >
                                {[1, 2, 3, 4, 5, 6].map(n => (
                                    <option key={n} value={n}>{n} persona{n > 1 ? 's' : ''}</option>
                                ))}
                            </select>
                        )}
                    </div>
                </div>

                {/* Resumen de Costos */}
                {noches > 0 && (
                    <div className="pt-3 border-t border-dashed border-gray-300">
                        <div className="flex justify-between items-center mb-1 text-sm text-gray-600">
                            <span>{noches} noche{noches > 1 ? 's' : ''} x ${reserva.pricePerNight.toLocaleString('es-CO')}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="font-bold text-gray-800">Total</span>
                            <span className="font-bold text-xl text-cyan-700">
                                ${precioTotal.toLocaleString('es-CO')}
                            </span>
                        </div>
                    </div>
                )}

                {/* Botón de Confirmación */}
                {!estaConfirmada && (
                    <button
                        onClick={confirmarReserva}
                        disabled={noches === 0}
                        className={`w-full py-2 px-4 rounded-lg font-bold text-white transition duration-200 mt-2 ${noches > 0
                                ? 'bg-cyan-600 hover:bg-cyan-700 shadow-md transform hover:-translate-y-0.5'
                                : 'bg-gray-300 cursor-not-allowed'
                            }`}
                    >
                        Confirmar Reserva
                    </button>
                )}
            </div>
        </div>
    );
};

const PanelReservaciones = () => {
    const { alojamientos, reservas, cancelarReserva, actualizarReserva } = useAlmacenAlojamientos();
    const { usuario, estaAutenticado } = useAlmacenUsuarios();

    const esCliente = estaAutenticado && usuario?.rol === 'cliente';

    return (
        <div className="bg-white rounded-xl shadow-xl p-6 sticky top-8 max-h-[calc(100vh-100px)] overflow-y-auto">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center border-b pb-4">
                <svg
                    className="w-6 h-6 mr-2 text-cyan-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                >
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                    <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                </svg>
                Mis Reservas ({reservas.length})
            </h3>

            {esCliente ? (
                reservas.length > 0 ? (
                    <div className="space-y-6">
                        {reservas.map(reserva => {
                            const alojamiento = alojamientos.find(a => a.id === reserva.stayId);
                            return (
                                <ReservaItem
                                    key={reserva.id}
                                    reserva={reserva}
                                    alojamiento={alojamiento}
                                    onCancel={cancelarReserva}
                                    onUpdate={actualizarReserva}
                                />
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-12 flex flex-col items-center justify-center text-gray-500">
                        <div className="bg-gray-100 p-4 rounded-full mb-4">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </div>
                        <p className="font-medium">Tu lista está vacía</p>
                        <p className="text-sm mt-1 text-gray-400">Explora propiedades y agrégalas aquí</p>
                    </div>
                )
            ) : (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                    <p className="text-blue-800 font-medium mb-2">Inicia sesión para reservar</p>
                    <p className="text-sm text-blue-600">Accede con tu cuenta de cliente para gestionar reservas.</p>
                </div>
            )}
        </div>
    );
};

export default PanelReservaciones;
