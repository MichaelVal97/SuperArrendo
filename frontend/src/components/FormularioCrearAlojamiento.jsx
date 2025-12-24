import React, { useState } from 'react';
import useAlmacenAlojamientos from '../store/almacenAlojamientos';
import useAlmacenUsuarios from '../store/almacenUsuarios';

const FormularioCrearAlojamiento = () => {
    const { agregarAlojamiento } = useAlmacenAlojamientos();
    const { token } = useAlmacenUsuarios();

    const [datosFormulario, setDatosFormulario] = useState({
        name: '',
        location: '',
        image_url: '',
        amenities: [],
        room_types: [{ id: '1', name: 'Estándar', price: 100000, capacity: 2 }] // Mínimo una habitación
    });
    const [mostrarExito, setMostrarExito] = useState(false);
    const [error, setError] = useState('');

    const manejarCambio = (e) => {
        const { name, value } = e.target;
        setDatosFormulario(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const manejarEnvio = async (e) => {
        e.preventDefault();
        setError('');

        try {
            // Calcular precio base (el de la habitación más barata)
            const basePrice = Math.min(...datosFormulario.room_types.map(r => r.price));

            await agregarAlojamiento({
                ...datosFormulario,
                price: basePrice
            }, token);

            // Resetear formulario
            setDatosFormulario({
                name: '',
                location: '',
                image_url: '',
                amenities: [],
                room_types: [{ id: '1', name: 'Estándar', price: 100000, capacity: 2 }]
            });

            // Mostrar mensaje de éxito
            setMostrarExito(true);
            setTimeout(() => setMostrarExito(false), 3000);

        } catch (err) {
            console.error('Error al crear la propiedad:', err);
            setError(err.response?.data?.detail || 'Error al crear la propiedad');
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <svg
                    className="w-7 h-7 mr-3 text-cyan-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                >
                    <path
                        fillRule="evenodd"
                        d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                        clipRule="evenodd"
                    />
                </svg>
                Agregar Nueva Propiedad
            </h2>

            {mostrarExito && (
                <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-4 animate-pulse">
                    ¡Propiedad agregada exitosamente!
                </div>
            )}

            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
                    {error}
                </div>
            )}

            <form onSubmit={manejarEnvio} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Nombre de la Propiedad
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={datosFormulario.name}
                            onChange={manejarCambio}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                            placeholder="Ej: Apartamento céntrico"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Ubicación
                        </label>
                        <input
                            type="text"
                            name="location"
                            value={datosFormulario.location}
                            onChange={manejarCambio}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                            placeholder="Ej: Barcelona, España"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        URL de la Imagen
                    </label>
                    <input
                        type="url"
                        name="image_url"
                        value={datosFormulario.image_url}
                        onChange={manejarCambio}
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                        placeholder="https://ejemplo.com/imagen.jpg"
                    />
                </div>

                {/* Sección de Comodidades (Amenities) */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Comodidades
                    </label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                        {['WiFi', 'Piscina', 'Aire Acondicionado', 'Cocina', 'Estacionamiento', 'TV', 'Balcón', 'Vista al mar'].map(amenity => (
                            <label key={amenity} className="flex items-center space-x-2 p-2 border rounded cursor-pointer hover:bg-gray-50">
                                <input
                                    type="checkbox"
                                    checked={datosFormulario.amenities.includes(amenity)}
                                    onChange={(e) => {
                                        const actual = [...datosFormulario.amenities];
                                        if (e.target.checked) setDatosFormulario({ ...datosFormulario, amenities: [...actual, amenity] });
                                        else setDatosFormulario({ ...datosFormulario, amenities: actual.filter(a => a !== amenity) });
                                    }}
                                    className="text-cyan-600 focus:ring-cyan-500 rounded"
                                />
                                <span>{amenity}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Sección de Tipos de Habitación */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                        <label className="block text-sm font-bold text-gray-800">
                            Tipos de Habitación Disponibles
                        </label>
                    </div>

                    <div className="space-y-3 mb-4">
                        {datosFormulario.room_types.map((room, index) => (
                            <div key={index} className="grid grid-cols-12 gap-2 items-center bg-white p-2 rounded border">
                                <div className="col-span-10 text-sm">
                                    <span className="font-bold">{room.name}</span>
                                    <span className="mx-2 text-gray-300">|</span>
                                    <span>${room.price.toLocaleString()}</span>
                                    <span className="mx-2 text-gray-300">|</span>
                                    <span>{room.capacity} pers.</span>
                                </div>
                                <div className="col-span-2 text-right">
                                    {datosFormulario.room_types.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const nuevos = datosFormulario.room_types.filter((_, i) => i !== index);
                                                setDatosFormulario({ ...datosFormulario, room_types: nuevos });
                                            }}
                                            className="text-red-500 hover:text-red-700 text-xs font-bold"
                                        >
                                            Eliminar
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                        <input
                            placeholder="Nombre (ej. Suite)"
                            className="text-sm px-3 py-2 border rounded"
                            id="newRoomName"
                        />
                        <input
                            type="number"
                            placeholder="Precio"
                            className="text-sm px-3 py-2 border rounded"
                            id="newRoomPrice"
                        />
                        <div className="flex gap-2">
                            <input
                                type="number"
                                placeholder="Cap."
                                className="text-sm px-3 py-2 border rounded w-full"
                                id="newRoomCapacity"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    const name = document.getElementById('newRoomName').value;
                                    const price = document.getElementById('newRoomPrice').value;
                                    const capacity = document.getElementById('newRoomCapacity').value;
                                    if (name && price && capacity) {
                                        setDatosFormulario({
                                            ...datosFormulario,
                                            room_types: [...datosFormulario.room_types, {
                                                id: Date.now().toString(),
                                                name,
                                                price: parseFloat(price),
                                                capacity: parseInt(capacity)
                                            }]
                                        });
                                        document.getElementById('newRoomName').value = '';
                                        document.getElementById('newRoomPrice').value = '';
                                        document.getElementById('newRoomCapacity').value = '';
                                    }
                                }}
                                className="bg-cyan-600 text-white px-3 py-1 rounded text-sm font-bold hover:bg-cyan-700"
                            >
                                +
                            </button>
                        </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">* El precio base del alojamiento será el de la habitación más económica.</p>
                </div>

                <div className="pt-2">
                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-slate-600 to-cyan-600 text-white font-bold py-3 px-6 rounded-lg hover:from-slate-700 hover:to-cyan-700 transform transition duration-200 hover:scale-105 shadow-lg"
                    >
                        Publicar Propiedad Completa
                    </button>
                </div>
            </form>
        </div>
    );
};

export default FormularioCrearAlojamiento;
