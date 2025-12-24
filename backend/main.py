from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import secrets

app = FastAPI(title="SuperArrendo API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Usuario(BaseModel):
    id: Optional[int] = None
    nombre: str
    email: str
    password: str
    rol: str

class RegistroRequest(BaseModel):
    nombre: str
    email: str
    password: str
    rol: str

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    token: str
    usuario: dict

class RoomType(BaseModel):
    id: str
    name: str
    price: float
    capacity: int

class Stay(BaseModel):
    id: Optional[int] = None
    name: str
    price: float
    location: str
    image_url: str
    propietario_id: Optional[int] = None
    amenities: List[str] = []
    rating: float = 4.5
    room_types: List[RoomType] = []

usuarios_db: List[Usuario] = []
next_user_id = 1
tokens_activos: dict = {}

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

def obtener_usuario_por_token(token: str) -> Optional[Usuario]:
    if token not in tokens_activos:
        return None
    user_id = tokens_activos[token]
    return next((u for u in usuarios_db if u.id == user_id), None)

@app.post("/register", response_model=LoginResponse, status_code=201)
def registrar_usuario(datos: RegistroRequest):
    global next_user_id
    
    if datos.rol not in ["cliente", "propietario"]:
        raise HTTPException(status_code=400, detail="Rol inválido")
    
    if any(u.email == datos.email for u in usuarios_db):
        raise HTTPException(status_code=400, detail="Email ya registrado")
    
    nuevo_usuario = Usuario(
        id=next_user_id,
        nombre=datos.nombre,
        email=datos.email,
        password=datos.password,
        rol=datos.rol
    )
    next_user_id += 1
    usuarios_db.append(nuevo_usuario)
    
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
    usuario = next((u for u in usuarios_db if u.email == datos.email), None)
    
    if not usuario or usuario.password != datos.password:
        raise HTTPException(status_code=401, detail="Credenciales inválidas")
    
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
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "")
        if token in tokens_activos:
            del tokens_activos[token]
    return {"message": "Sesión cerrada"}

@app.get("/")
def read_root():
    return {"message": "SuperArrendo API v2.0.0"}

@app.get("/stays", response_model=List[Stay])
def get_stays(q: Optional[str] = None):
    if q:
        query_lower = q.lower()
        return [
            stay for stay in stays_db
            if query_lower in stay.name.lower() or query_lower in stay.location.lower()
        ]
    return stays_db

@app.post("/stays", response_model=Stay, status_code=201)
def create_stay(stay: Stay, authorization: Optional[str] = Header(None)):
    global next_id
    
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Autenticación requerida")
    
    token = authorization.replace("Bearer ", "")
    usuario = obtener_usuario_por_token(token)
    
    if not usuario or usuario.rol != "propietario":
        raise HTTPException(status_code=403, detail="Permisos insuficientes")
    
    stay.id = next_id
    stay.propietario_id = usuario.id
    next_id += 1
    
    stays_db.append(stay)
    return stay
