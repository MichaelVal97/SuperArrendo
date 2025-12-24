import React, { useState } from 'react';
import useAlmacenUsuarios from '../store/almacenUsuarios';

const ModalAutenticacion = ({ mostrar, onCerrar }) => {
    const [tab, setTab] = useState('login'); // 'login' o 'registro'
    const [error, setError] = useState('');
    const { registrar, iniciarSesion } = useAlmacenUsuarios();

    const [datosLogin, setDatosLogin] = useState({
        email: '',
        password: ''
    });

    const [datosRegistro, setDatosRegistro] = useState({
        nombre: '',
        email: '',
        password: '',
        rol: 'cliente'
    });

    if (!mostrar) return null;

    const manejarLogin = async (e) => {
        e.preventDefault();
        setError('');

        const resultado = await iniciarSesion(datosLogin);

        if (resultado.exito) {
            onCerrar();
            setDatosLogin({ email: '', password: '' });
        } else {
            setError(resultado.mensaje);
        }
    };

    const manejarRegistro = async (e) => {
        e.preventDefault();
        setError('');

        const resultado = await registrar(datosRegistro);

        if (resultado.exito) {
            onCerrar();
            setDatosRegistro({ nombre: '', email: '', password: '', rol: 'cliente' });
        } else {
            setError(resultado.mensaje);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">
                        {tab === 'login' ? 'Iniciar Sesión' : 'Registrarse'}
                    </h2>
                    <button
                        onClick={onCerrar}
                        className="text-gray-500 hover:text-gray-700"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex mb-6 border-b">
                    <button
                        onClick={() => { setTab('login'); setError(''); }}
                        className={`flex-1 py-2 ${tab === 'login' ? 'border-b-2 border-cyan-600 text-cyan-600 font-bold' : 'text-gray-500'}`}
                    >
                        Iniciar Sesión
                    </button>
                    <button
                        onClick={() => { setTab('registro'); setError(''); }}
                        className={`flex-1 py-2 ${tab === 'registro' ? 'border-b-2 border-cyan-600 text-cyan-600 font-bold' : 'text-gray-500'}`}
                    >
                        Registrarse
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                        {error}
                    </div>
                )}

                {/* Formulario de Login */}
                {tab === 'login' && (
                    <form onSubmit={manejarLogin}>
                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2">Email</label>
                            <input
                                type="email"
                                value={datosLogin.email}
                                onChange={(e) => setDatosLogin({ ...datosLogin, email: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                placeholder="tu@email.com"
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-gray-700 font-bold mb-2">Contraseña</label>
                            <input
                                type="password"
                                value={datosLogin.password}
                                onChange={(e) => setDatosLogin({ ...datosLogin, password: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-slate-600 to-cyan-600 text-white font-bold py-3 px-4 rounded-lg hover:from-slate-700 hover:to-cyan-700 transition"
                        >
                            Iniciar Sesión
                        </button>
                    </form>
                )}

                {/* Formulario de Registro */}
                {tab === 'registro' && (
                    <form onSubmit={manejarRegistro}>
                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2">Nombre Completo</label>
                            <input
                                type="text"
                                value={datosRegistro.nombre}
                                onChange={(e) => setDatosRegistro({ ...datosRegistro, nombre: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                placeholder="Juan Pérez"
                            />
                        </div>

                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2">Email</label>
                            <input
                                type="email"
                                value={datosRegistro.email}
                                onChange={(e) => setDatosRegistro({ ...datosRegistro, email: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                placeholder="tu@email.com"
                            />
                        </div>

                        <div className="mb-4">
                            <label className="block text-gray-700 font-bold mb-2">Contraseña</label>
                            <input
                                type="password"
                                value={datosRegistro.password}
                                onChange={(e) => setDatosRegistro({ ...datosRegistro, password: e.target.value })}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                                placeholder="••••••••"
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-gray-700 font-bold mb-2">Tipo de Cuenta</label>
                            <select
                                value={datosRegistro.rol}
                                onChange={(e) => setDatosRegistro({ ...datosRegistro, rol: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                            >
                                <option value="cliente">Cliente (Reservar propiedades)</option>
                                <option value="propietario">Propietario (Publicar propiedades)</option>
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-slate-600 to-cyan-600 text-white font-bold py-3 px-4 rounded-lg hover:from-slate-700 hover:to-cyan-700 transition"
                        >
                            Crear Cuenta
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ModalAutenticacion;
