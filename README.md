- **Backend**: FastAPI + Pydantic
- **Frontend**: React + Zustand + Axios + Tailwind CSS

## Instalación y Ejecución

### Backend

1. Navegar a la carpeta del backend:
```bash
cd backend
```

2. Crear y activar entorno:
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

3. Instalar dependencias:
```bash
pip install fastapi uvicorn pydantic python-multipart
```

4. Ejecutar el servidor:
```bash
uvicorn main:app --reload
```

El backend estará disponible en: `http://localhost:8000`

### Frontend

1. Navegar a la carpeta del frontend:
```bash
cd frontend
```

2. Instalar dependencias:
```bash
npm install
```

3. Ejecutar el servidor de desarrollo:
```bash
npm run dev
```

El frontend estará disponible en: `http://localhost:5173`

## Uso de la Aplicación

1. Asegurarse que backend y frontend estén ejecutándose
2. Abre el navegador en `http://localhost:5173`
3. Usa el botón "Agregar Nueva Propiedad" para crear nuevos alojamientos
4. Haz clic en "Reservar" para seleccionar una propiedad (se mostrará en el panel derecho)

## Endpoints de la API

- `GET /stays` - Listar todos los alojamientos
- `POST /stays` - Crear un nuevo alojamiento


