# Cine Explorer 🎬

Cine Explorer es una aplicación de escritorio ultra-moderna y premium diseñada para el descubrimiento masivo de películas y series. Utiliza la API de TMDB para ofrecer una experiencia fluida con scroll infinito, filtros avanzados y un diseño inspirado en plataformas de streaming de alta gama.

## ✨ Características Principales

- **Buscador Global**: Encuentra cualquier título instantáneamente.
- **Filtros Avanzados**:
  - **Tipo de Contenido**: Cambia entre Películas y Series.
  - **Géneros Dinámicos**: Filtros que se adaptan al tipo de contenido.
  - **Rango de Años**: Filtra producciones por periodos específicos.
  - **Puntuación Mínima**: Controla la calidad de lo que ves.
  - **Filtro Regional (Novedad)**: Opción para ocultar producciones asiáticas (Japón, China, Corea) mediante detección de idioma y caracteres.
- **Scroll Infinito**: Navegación ininterrumpida a través de miles de resultados.
- **Detalles Premium**: Modal con información completa, posters en alta resolución y sinopsis.
- **Orden Personalizado**: Clasifica por popularidad, fecha de estreno o valoración.

## 🚀 Tecnologías Utilizadas

- **Electron**: Framework para aplicaciones de escritorio multiplataforma.
- **Vite**: Herramienta de construcción rápida para el frontend.
- **Vanilla JS & CSS**: Lógica y estilos optimizados para máximo rendimiento.
- **TMDB API**: Fuente de datos cinematográficos de clase mundial.

## 🛠️ Instalación y Uso

1. **Clonar el repositorio**:
   ```bash
   git clone [URL_DEL_REPO]
   cd cine-explorer
   ```

2. **Instalar dependencias**:
   ```bash
   npm install
   ```

3. **Configurar la API Key**:
   Crea un archivo `.env` en la raíz con tu API Key de TMDB:
   ```env
   VITE_TMDB_API_KEY=tu_api_key_aqui
   ```

4. **Ejecutar en desarrollo**:
   ```bash
   npm run dev
   ```

5. **Compilar para producción**:
   ```bash
   npm run build
   ```

## 🧹 Limpieza del Proyecto

Este proyecto ha sido organizado y limpiado para su distribución. Los archivos temporales, carpetas de compilación antiguas y dependencias no necesarias han sido eliminados de la rama principal para garantizar un inicio limpio.

---
Desarrollado con ❤️ para amantes del cine.
