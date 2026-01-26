# MovieMatch Frontend 🎬

Frontend moderno para una aplicación de matching de películas, construido con React, TypeScript, Vite y Tailwind CSS.

## Características

- 🔐 Autenticación con JWT
- 🎬 Exploración de películas (populares, próximas, búsqueda)
- ⭐ Sistema de favoritos
- 💑 Gestión de matches entre usuarios
- 🎨 Interfaz moderna con Tailwind CSS
- ⚡ Rendimiento optimizado con Vite

## Tecnologías

- **React 18** - Librería UI
- **TypeScript** - Tipado seguro
- **Vite** - Build tool rápido
- **React Router** - Enrutamiento
- **Zustand** - Gestión de estado
- **Axios** - HTTP client
- **Tailwind CSS** - Estilos

## Instalación

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd front-movie
```

### 2. Instalar dependencias
```bash
npm install
```

### 3. Configurar variables de entorno
```bash
cp .env.example .env
```

Edita `.env` con:
- `VITE_API_URL` - URL de tu backend (default: `http://localhost:3000/api`)

## Desarrollo

```bash
npm run dev
```

La aplicación se abrirá en `http://localhost:5173`

## Build para producción

```bash
npm run build
```

## Preview de producción

```bash
npm run preview
```

## Estructura de Carpetas

```
src/
├── components/          # Componentes React
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── Home.tsx
│   └── Favorites.tsx
├── services/            # Servicios API
│   └── api.ts
├── stores/              # Gestión de estado (Zustand)
│   └── authStore.ts
├── App.tsx              # Componente principal
├── main.tsx             # Punto de entrada
└── index.css            # Estilos globales
```

## Componentes Principales

### Login
- Formulario de inicio de sesión
- Validación de credenciales
- Redirección a Home si está autenticado

### Register
- Formulario de registro de usuario
- Validación de contraseñas
- Manejo de errores

### Home
- Exploración de películas populares y próximas
- Búsqueda de películas
- Gestión de favoritos
- Navegación a otros módulos

### Favorites
- Visualización de películas favoritas
- Opción para eliminar favoritos
- Vinculación con API

## Autenticación

El token JWT se almacena en `localStorage` con la clave `token`. Se agrega automáticamente en el header `Authorization` para todas las peticiones autenticadas.

## Variables de Entorno

```env
VITE_API_URL=http://localhost:3000/api
```

## Linting

```bash
npm run lint
```

## Scripts Disponibles

- `npm run dev` - Iniciar servidor de desarrollo
- `npm run build` - Compilar para producción
- `npm run preview` - Previsualizar build de producción
- `npm run lint` - Ejecutar ESLint

## Notas de Desarrollo

- El componente `ProtectedRoute` protege rutas que requieren autenticación
- El store de Zustand maneja la autenticación global
- Los servicios API están centralizados en `services/api.ts`
- Las imágenes se cargan desde TMDB Image CDN

## Compatibilidad

- Node.js 20.19+ o 22.12+
- Navegadores modernos que soportan ES2020+

## Licencia

ISC

## Autor

Alfonso
