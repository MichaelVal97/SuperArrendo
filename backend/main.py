from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import secrets

app = FastAPI(title="SuperArrendo API", version="2.0.0")

# Configuración de CORS para permitir conexión con el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # URL del frontend React
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== MODELOS ====================

# Modelo Usuario
class Usuario(BaseModel):
    id: Optional[int] = None
    nombre: str
    email: str
    password: str  # En producción usar hash
    rol: str  # "cliente" o "propietario"

class RegistroRequest(BaseModel):
    nombre: str
    email: str
    password: str
    rol: str  # "cliente" o "propietario"

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    token: str
    usuario: dict

# Modelo Tipo de Habitación
class RoomType(BaseModel):
    id: str  # ID único tipo UUID o simple
    name: str # "Simple", "Doble", "Suite"
    price: float
    capacity: int # Número de personas

# Modelo Stay (con propietario)
class Stay(BaseModel):
    id: Optional[int] = None
    name: str
    price: float # Precio base (referencia)
    location: str
    image_url: str
    propietario_id: Optional[int] = None
    amenities: List[str] = []  # Comodidades: WiFi, Piscina, etc.
    rating: float = 4.5  # Calificación de 0 a 5
    room_types: List[RoomType] = [] # Tipos de habitaciones disponibles

# ==================== ALMACENAMIENTO ====================

# Usuarios en memoria
usuarios_db: List[Usuario] = []
next_user_id = 1

# Tokens activos {token: user_id}
tokens_activos: dict = {}

# Propiedades en memoria
stays_db: List[Stay] = [
    Stay(
        id=1,
        name="Apartamento moderno en el centro de Barcelona",
        price=380000.0,
        location="Barcelona, España",
        image_url="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
        propietario_id=None,
        amenities=["WiFi", "Aire acondicionado", "Cocina", "TV", "Balcón"],
        rating=4.8,
        room_types=[
            RoomType(id="r1a", name="Habitación Estándar", price=380000.0, capacity=2),
            RoomType(id="r1b", name="Suite con Vista", price=550000.0, capacity=4)
        ]
    ),
    Stay(
        id=2,
        name="Casa de playa con vista al mar",
        price=600000.0,
        location="Cancún, México",
        image_url="https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800",
        propietario_id=None,
        amenities=["WiFi", "Piscina", "Estacionamiento", "Vista al mar", "Jardín"],
        rating=4.9,
        room_types=[
            RoomType(id="r2a", name="Villa Completa", price=600000.0, capacity=6),
            RoomType(id="r2b", name="Bungalow Privado", price=450000.0, capacity=2)
        ]
    ),
    Stay(
        id=3,
        name="Loft acogedor en Madrid",
        price=300000.0,
        location="Madrid, España",
        image_url="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
        propietario_id=None,
        amenities=["WiFi", "Calefacción", "Cocina", "Desayuno incluido"],
        rating=4.6,
        room_types=[
            RoomType(id="r3a", name="Loft Entero", price=300000.0, capacity=2)
        ]
    ),
]
next_id = 4

# ==================== FUNCIONES AUXILIARES ====================

def obtener_usuario_por_token(token: str) -> Optional[Usuario]:
    """Obtener usuario a partir del token"""
    if token not in tokens_activos:
        return None
    user_id = tokens_activos[token]
    return next((u for u in usuarios_db if u.id == user_id), None)

# ==================== ENDPOINTS DE AUTENTICACIÓN ====================

@app.post("/register", response_model=LoginResponse, status_code=201)
def registrar_usuario(datos: RegistroRequest):
    """Registrar un nuevo usuario"""
    global next_user_id
    
    # Validar que el rol sea válido
    if datos.rol not in ["cliente", "propietario"]:
        raise HTTPException(status_code=400, detail="Rol debe ser 'cliente' o 'propietario'")
    
    # Verificar que el email no exista
    if any(u.email == datos.email for u in usuarios_db):
        raise HTTPException(status_code=400, detail="El email ya está registrado")
    
    # Crear usuario
    nuevo_usuario = Usuario(
        id=next_user_id,
        nombre=datos.nombre,
        email=datos.email,
        password=datos.password,  # En producción: hashear
        rol=datos.rol
    )
    next_user_id += 1
    usuarios_db.append(nuevo_usuario)
    
    # Generar token y autenticar
    token = secrets.token_urlsafe(32)
    tokens_activos[token] = nuevo_usuario.id
    
    return LoginResponse(
        token=token,
        usuario={
            "id": nuevo_usuario.id,
            "nombre": nuevo_usuario.nombre,
            "email": nuevo_usuario.email,
            "rol": nuevo_usuario.rol
        }
    )

@app.post("/login", response_model=LoginResponse)
def iniciar_sesion(datos: LoginRequest):
    """Iniciar sesión"""
    # Buscar usuario por email
    usuario = next((u for u in usuarios_db if u.email == datos.email), None)
    
    if not usuario or usuario.password != datos.password:
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    
    # Generar token
    token = secrets.token_urlsafe(32)
    tokens_activos[token] = usuario.id
    
    return LoginResponse(
        token=token,
        usuario={
            "id": usuario.id,
            "nombre": usuario.nombre,
            "email": usuario.email,
            "rol": usuario.rol
        }
    )

@app.get("/users/me")
def obtener_usuario_actual(authorization: Optional[str] = Header(None)):
    """Obtener información del usuario actual"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="No autenticado")
    
    token = authorization.replace("Bearer ", "")
    usuario = obtener_usuario_por_token(token)
    
    if not usuario:
        raise HTTPException(status_code=401, detail="Token inválido")
    
    return {
        "id": usuario.id,
        "nombre": usuario.nombre,
        "email": usuario.email,
        "rol": usuario.rol
    }

@app.post("/logout")
def cerrar_sesion(authorization: Optional[str] = Header(None)):
    """Cerrar sesión"""
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "")
        if token in tokens_activos:
            del tokens_activos[token]
    
    return {"message": "Sesión cerrada"}

# ==================== ENDPOINTS DE PROPIEDADES ====================

@app.get("/")
def read_root():
    return {
        "message": "Bienvenido a SuperArrendo API",
        "version": "2.0.0",
        "endpoints": {
            "POST /register": "Registrar usuario",
            "POST /login": "Iniciar sesión",
            "GET /users/me": "Obtener usuario actual",
            "GET /stays": "Obtener todas las propiedades",
            "GET /stays/search": "Buscar propiedades",
            "POST /stays": "Crear una nueva propiedad (solo propietarios)"
        }
    }

@app.get("/stays", response_model=List[Stay])
def get_stays(q: Optional[str] = None):
    """Obtener todas las propiedades de alojamiento (con búsqueda opcional)"""
    if q:
        # Filtrar por nombre o ubicación
        query_lower = q.lower()
        return [
            stay for stay in stays_db
            if query_lower in stay.name.lower() or query_lower in stay.location.lower()
        ]
    return stays_db

@app.post("/stays", response_model=Stay, status_code=201)
def create_stay(stay: Stay, authorization: Optional[str] = Header(None)):
    """Crear una nueva propiedad de alojamiento (solo propietarios)"""
    global next_id
    
    # Verificar autenticación
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Debe iniciar sesión")
    
    token = authorization.replace("Bearer ", "")
    usuario = obtener_usuario_por_token(token)
    
    if not usuario:
        raise HTTPException(status_code=401, detail="Token inválido")
    
    # Verificar que sea propietario
    if usuario.rol != "propietario":
        raise HTTPException(status_code=403, detail="Solo los propietarios pueden crear propiedades")
    
    # Asignar ID y propietario
    stay.id = next_id
    stay.propietario_id = usuario.id
    next_id += 1
    
    # Agregar a la base de datos
    stays_db.append(stay)
    
    return stay
