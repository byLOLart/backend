# 🚀 Guía de Despliegue en Render + MongoDB Atlas

## Paso 1: Crear Base de Datos en MongoDB Atlas (GRATIS)

### 1.1 Crear cuenta
1. Ir a https://www.mongodb.com/atlas
2. Click en "Try Free"
3. Registrarse con Google o email

### 1.2 Crear Cluster
1. Click en "Build a Database"
2. Elegir **M0 FREE** (Shared)
3. Seleccionar región cercana (ej: Sao Paulo)
4. Nombre del cluster: `ClusterVentas`
5. Click en "Create"

### 1.3 Configurar Acceso
1. **Database Access** (menú izquierdo):
   - Click "Add New Database User"
   - Username: `admin`
   - Password: (crear una segura, ej: `MiClave123!`)
   - Role: "Read and write to any database"
   - Click "Add User"

2. **Network Access** (menú izquierdo):
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

### 1.4 Obtener Connection String
1. Click en "Connect" en tu cluster
2. Elegir "Connect your application"
3. Copiar la URL, se ve así:
```
mongodb+srv://admin:<password>@clusterventas.xxxxx.mongodb.net/?retryWrites=true&w=majority
```
4. Reemplazar `<password>` con tu contraseña real

---

## Paso 2: Desplegar API en Render (GRATIS)

### 2.1 Subir código a GitHub
1. Crear repositorio en GitHub
2. Subir la carpeta `backend/`:
```bash
cd backend
git init
git add .
git commit -m "API ventas celulares"
git remote add origin https://github.com/TU_USUARIO/api-ventas.git
git push -u origin main
```

### 2.2 Crear Web Service en Render
1. Ir a https://render.com
2. Registrarse con GitHub
3. Click en "New" → "Web Service"
4. Conectar con tu repositorio de GitHub
5. Configurar:
   - **Name**: `api-ventas-celulares`
   - **Region**: Ohio o más cercano
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`

### 2.3 Agregar Variable de Entorno
1. En el dashboard de Render, ir a "Environment"
2. Agregar:
   - **Key**: `MONGODB_URI`
   - **Value**: (pegar tu connection string de MongoDB Atlas)
   
```
mongodb+srv://admin:TuClave123@clusterventas.xxxxx.mongodb.net/tienda_celulares?retryWrites=true&w=majority
```

3. Click "Save Changes"
4. La API se desplegará automáticamente

### 2.4 Obtener URL de tu API
Una vez desplegado, tendrás una URL como:
```
https://api-ventas-celulares.onrender.com
```

---

## Paso 3: Configurar App Android

En `RetrofitClient.kt`, cambiar la URL:

```kotlin
// ANTES (local):
private const val BASE_URL = "http://10.0.2.2:3000/api/"

// DESPUÉS (producción):
private const val BASE_URL = "https://api-ventas-celulares.onrender.com/api/"
```

---

## Paso 4: Agregar Datos de Prueba

### Opción A: Desde MongoDB Compass
1. Conectar a Atlas con tu connection string
2. Ir a `tienda_celulares` → `celulars`
3. Click "Add Data" → "Insert Document"
4. Pegar JSON de ejemplo

### Opción B: Desde la App
¡Simplemente usa la app para agregar celulares! 📱

### Opción C: Con Postman/curl
```bash
curl -X POST https://api-ventas-celulares.onrender.com/api/celulares \
  -H "Content-Type: application/json" \
  -d '{
    "marca": "Samsung",
    "modelo": "Galaxy A54",
    "precio": 1299,
    "stock": 10,
    "descripcion": "Gama media excelente"
  }'
```

---

## ⚠️ Notas Importantes

### Render Free Tier
- El servidor se "duerme" después de 15 min de inactividad
- La primera petición tarda ~30 segundos en despertar
- Gratis = Sin costo, pero con limitaciones

### MongoDB Atlas Free Tier
- 512 MB de almacenamiento
- Suficiente para ~10,000 celulares
- Perfecto para aprender y proyectos pequeños

---

## 🧪 Probar la API

Una vez desplegada, probar en el navegador:
```
https://api-ventas-celulares.onrender.com/
https://api-ventas-celulares.onrender.com/api/celulares
```

---

## 📱 Resumen de URLs

| Servicio | URL |
|----------|-----|
| MongoDB Atlas | mongodb+srv://... (connection string) |
| API en Render | https://api-ventas-celulares.onrender.com |
| Endpoints | /api/celulares, /api/ventas |

¡Listo! Tu app Android ahora puede conectarse desde cualquier lugar. 🎉
