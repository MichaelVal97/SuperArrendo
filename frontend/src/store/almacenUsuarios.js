import { create } from 'zustand';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

const useAlmacenUsuarios = create((set, get) => ({
    usuario: null,
    token: null,
    estaAutenticado: false,

    // Inicializar desde localStorage
    inicializar: () => {
        const token = localStorage.getItem('token');
        const usuario = localStorage.getItem('usuario');

        if (token && usuario) {
            set({
                token,
                usuario: JSON.parse(usuario),
                estaAutenticado: true
            });
        }
    },

    // Registrar nuevo usuario
    registrar: async (datosRegistro) => {
        try {
            const respuesta = await axios.post(`${API_URL}/register`, datosRegistro);
            const { token, usuario } = respuesta.data;

            // Guardar en localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('usuario', JSON.stringify(usuario));

            set({
                token,
                usuario,
                estaAutenticado: true
            });

            return { exito: true };
        } catch (error) {
            console.error('Error al registrar:', error);
            return {
                exito: false,
                mensaje: error.response?.data?.detail || 'Error al registrar'
            };
        }
    },

    // Iniciar sesión
    iniciarSesion: async (datosLogin) => {
        try {
            const respuesta = await axios.post(`${API_URL}/login`, datosLogin);
            const { token, usuario } = respuesta.data;

            // Guardar en localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('usuario', JSON.stringify(usuario));

            set({
                token,
                usuario,
                estaAutenticado: true
            });

            return { exito: true };
        } catch (error) {
            console.error('Error al iniciar sesión:', error);
            return {
                exito: false,
                mensaje: error.response?.data?.detail || 'Credenciales inválidas'
            };
        }
    },

    // Cerrar sesión
    cerrarSesion: async () => {
        const { token } = get();

        try {
            if (token) {
                await axios.post(`${API_URL}/logout`, {}, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
        } catch (error) {
            console.error('Error al cerrar sesión:', error);
        }

        // Limpiar localStorage y estado
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');

        set({
            token: null,
            usuario: null,
            estaAutenticado: false
        });
    },

    // Obtener usuario actual (verificar token)
    obtenerUsuarioActual: async () => {
        const { token } = get();

        if (!token) return null;

        try {
            const respuesta = await axios.get(`${API_URL}/users/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            set({ usuario: respuesta.data });
            return respuesta.data;
        } catch (error) {
            console.error('Error al obtener usuario:', error);
            // Token inválido, cerrar sesión
            get().cerrarSesion();
            return null;
        }
    },
}));

export default useAlmacenUsuarios;
