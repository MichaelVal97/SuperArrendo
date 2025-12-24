import { create } from 'zustand';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

const useAlmacenAlojamientos = create((set) => ({
    alojamientos: [],
    estaCargando: false,
    error: null,
    reservaActual: null, // ID del alojamiento reservado
    terminoBusqueda: '', // Término de búsqueda

    // Obtener todas las propiedades
    obtenerAlojamientos: async () => {
        set({ estaCargando: true, error: null });
        try {
            const respuesta = await axios.get(`${API_URL}/stays`);
            set({ alojamientos: respuesta.data, estaCargando: false });
        } catch (error) {
            set({
                error: 'Error al cargar las propiedades',
                estaCargando: false
            });
            console.error('Error al obtener propiedades:', error);
        }
    },

    // Agregar una nueva propiedad
    agregarAlojamiento: async (datosAlojamiento, token) => {
        set({ estaCargando: true, error: null });
        try {
            const respuesta = await axios.post(`${API_URL}/stays`, datosAlojamiento, {
                headers: token ? { Authorization: `Bearer ${token}` } : {}
            });
            set((estado) => ({
                alojamientos: [...estado.alojamientos, respuesta.data],
                estaCargando: false
            }));
            return respuesta.data;
        } catch (error) {
            set({
                error: 'Error al crear la propiedad',
                estaCargando: false
            });
            console.error('Error al agregar propiedad:', error);
            throw error;
        }
    },

    reservas: [], // Array de objetos { id: uuid, stayId: int, ... }

    // Reservar un alojamiento (crear borrador)
    reservarAlojamiento: (alojamiento) => {
        set((state) => {
            // Verificar si ya existe un borrador para este alojamiento
            const existe = state.reservas.find(r => r.stayId === alojamiento.id && r.status === 'draft');
            if (existe) return state;

            // Encontrar habitación por defecto (la de menor precio)
            const defaultRoom = alojamiento.room_types?.sort((a, b) => a.price - b.price)[0];

            const nuevaReserva = {
                id: Date.now().toString(), // ID temporal
                stayId: alojamiento.id,
                roomId: defaultRoom?.id,
                roomName: defaultRoom?.name || 'Estándar',
                pricePerNight: defaultRoom?.price || alojamiento.price,
                guests: 1,
                startDate: '',
                endDate: '',
                status: 'draft' // draft | confirmed
            };

            return { reservas: [...state.reservas, nuevaReserva] };
        });
    },

    // Actualizar detalles de una reserva
    actualizarReserva: (reservaId, cambios) => {
        set((state) => ({
            reservas: state.reservas.map(r =>
                r.id === reservaId ? { ...r, ...cambios } : r
            )
        }));
    },

    // Cancelar/Eliminar reserva
    cancelarReserva: (reservaId) => {
        set((state) => ({
            reservas: state.reservas.filter(r => r.id !== reservaId)
        }));
    },

    // Establecer término de búsqueda
    setTerminoBusqueda: (termino) => {
        set({ terminoBusqueda: termino });
    },
}));

export default useAlmacenAlojamientos;
