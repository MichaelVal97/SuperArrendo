import React, { useState, useEffect } from 'react';
import FormularioCrearAlojamiento from './components/FormularioCrearAlojamiento';
import ListaAlojamientos from './components/ListaAlojamientos';
import PanelReservaciones from './components/PanelReservaciones';
import ModalAutenticacion from './components/ModalAutenticacion';
import BarraBusqueda from './components/BarraBusqueda';
import useAlmacenUsuarios from './store/almacenUsuarios';

function App() {
    const [mostrarFormulario, setMostrarFormulario] = useState(false);
    const [mostrarModal, setMostrarModal] = useState(false);
    const { usuario, estaAutenticado, inicializar, cerrarSesion } = useAlmacenUsuarios();

    // Inicializar sesión desde localStorage al cargar la app
    useEffect(() => {
        inicializar();
    }, [inicializar]);

    const esPropietario = estaAutenticado && usuario?.rol === 'propietario';

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
            {/* Encabezado */}
            <header className="bg-gradient-to-r from-slate-600 via-blue-600 to-cyan-600 text-white shadow-lg">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        {/* Logo y título */}
                        <div className="flex items-center">
                            <img
                                src="https://i.postimg.cc/DwY0tZww/Gemini_Generated_Image_597suv597suv597s_Photoroom.png"
                                alt="SuperArrendo Logo"
                                className="w-31 h-24 mr-4 object-contain"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                }}
                            />
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">SuperArrendo</h1>
                                <p className="text-blue-100 text-sm md:text-base">
                                    Tu plataforma de alojamiento ideal
                                </p>
                            </div>
                        </div>

                        {/* Barra de búsqueda (en pantallas medianas/grandes) */}
                        <div className="hidden md:block flex-1 max-w-md mx-8">
                            <BarraBusqueda />
                        </div>

                        {/* Usuario/Login */}
                        <div>
                            {estaAutenticado ? (
                                <div className="flex items-center gap-3">
                                    <div className="text-right hidden sm:block">
                                        <p className="font-semibold">{usuario.nombre}</p>
                                        <p className="text-xs text-blue-100">
                                            {usuario.rol === 'cliente' ? 'Cliente' : 'Propietario'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={cerrarSesion}
                                        className="bg-white text-slate-600 px-4 py-2 rounded-lg font-semibold hover:bg-slate-100 transition text-sm"
                                    >
                                        Cerrar Sesión
                                    </button>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setMostrarModal(true)}
                                    className="bg-white text-slate-600 px-6 py-2 rounded-lg font-semibold hover:bg-slate-100 transition"
                                >
                                    Iniciar Sesión
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Barra de búsqueda (móvil) */}
                    <div className="md:hidden mt-4">
                        <BarraBusqueda />
                    </div>
                </div>
            </header>

            {/* Contenido Principal */}
            <main className="container mx-auto px-4 py-8 max-w-7xl">
                {/* Botón para mostrar/ocultar formulario (solo propietarios) */}
                {esPropietario && (
                    <div className="mb-8 flex justify-center">
                        <button
                            onClick={() => setMostrarFormulario(!mostrarFormulario)}
                            className="bg-gradient-to-r from-slate-600 to-cyan-600 text-white font-bold py-3 px-8 rounded-lg hover:from-slate-700 hover:to-cyan-700 transform transition duration-200 hover:scale-105 shadow-lg flex items-center gap-2"
                        >
                            <svg
                                className="w-6 h-6"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            {mostrarFormulario ? 'Ocultar Formulario' : 'Agregar Nueva Propiedad'}
                        </button>
                    </div>
                )}

                {/* Formulario colapsable */}
                {mostrarFormulario && esPropietario && <FormularioCrearAlojamiento />}

                {/* Layout de dos columnas: propiedades y reservaciones */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Columna izquierda: Propiedades */}
                    <div className="lg:col-span-2">
                        <div className="mb-6">
                            <h2 className="text-3xl font-bold text-gray-800 mb-2">
                                Propiedades Disponibles
                            </h2>
                            <div className="h-1 w-32 bg-gradient-to-r from-slate-600 to-cyan-600 rounded-full"></div>
                        </div>
                        <ListaAlojamientos />
                    </div>

                    {/* Columna derecha: Panel de Reservaciones */}
                    <div className="lg:col-span-1">
                        <PanelReservaciones />
                    </div>
                </div>
            </main>

            {/* Pie de página simplificado */}
            <footer className="bg-slate-700 text-white mt-16 py-6">
                <div className="container mx-auto px-4 text-center">
                </div>
            </footer>

            {/* Modal de Autenticación */}
            <ModalAutenticacion
                mostrar={mostrarModal}
                onCerrar={() => setMostrarModal(false)}
            />
        </div>
    );
}

export default App;
