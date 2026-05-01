import './style.css';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY || 'TU_API_KEY_AQUI'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

class CineExplore {
  constructor() {
    this.mediaType = 'movie'; // 'movie' o 'tv'
    this.movies = [];
    this.currentPage = 1;
    this.isLoading = false;
    this.hasMore = true;
    
    this.filters = {
      query: '',
      genre: '',
      yearFrom: '',
      yearTo: '',
      rating: 0,
      sortBy: 'popularity.desc',
      hideAsian: false
    };

    this.init();
  }

  async init() {
    this.initElements();
    this.initEventListeners();
    await this.fetchGenres();
    this.fetchData(true);
  }

  initElements() {
    this.grid = document.getElementById('movie-grid');
    this.searchInput = document.getElementById('search-input');
    this.genreFilter = document.getElementById('genre-filter');
    this.yearFrom = document.getElementById('year-from');
    this.yearTo = document.getElementById('year-to');
    this.sortFilter = document.getElementById('sort-filter');
    this.ratingFilter = document.getElementById('rating-filter');
    this.ratingValue = document.getElementById('rating-value');
    this.resultsInfo = document.getElementById('results-info');
    this.detailsOverlay = document.getElementById('details-overlay');
    this.typeBtns = document.querySelectorAll('.type-btn');
    this.hideAsianToggle = document.getElementById('hide-asian');
  }

  initEventListeners() {
    // Selector Película / Serie
    this.typeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.typeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.mediaType = btn.dataset.type;
        this.fetchGenres(); // Actualizar géneros según tipo
        this.fetchData(true);
      });
    });

    // Buscador con debounce
    let timer;
    this.searchInput.addEventListener('input', (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        this.filters.query = e.target.value;
        this.fetchData(true);
      }, 500);
    });

    // Filtros
    this.genreFilter.addEventListener('change', (e) => {
      this.filters.genre = e.target.value;
      this.fetchData(true);
    });

    this.yearFrom.addEventListener('input', (e) => {
      this.filters.yearFrom = e.target.value;
      if (e.target.value.length === 4 || e.target.value === '') {
        this.fetchData(true);
      }
    });

    this.yearTo.addEventListener('input', (e) => {
      this.filters.yearTo = e.target.value;
      if (e.target.value.length === 4 || e.target.value === '') {
        this.fetchData(true);
      }
    });

    this.sortFilter.addEventListener('change', (e) => {
      this.filters.sortBy = e.target.value;
      this.fetchData(true);
    });

    this.ratingFilter.addEventListener('input', (e) => {
      this.filters.rating = e.target.value;
      this.ratingValue.textContent = `${parseFloat(e.target.value).toFixed(1)}+`;
      this.fetchData(true);
    });
    
    this.hideAsianToggle.addEventListener('change', (e) => {
      this.filters.hideAsian = e.target.checked;
      this.fetchData(true);
    });

    // Infinite Scroll
    this.grid.addEventListener('scroll', () => {
      if (this.isLoading || !this.hasMore) return;
      const { scrollTop, scrollHeight, clientHeight } = this.grid;
      if (scrollTop + clientHeight >= scrollHeight - 1000) {
        this.fetchData(false);
      }
    });

    // Cerrar modal
    this.detailsOverlay.addEventListener('click', () => {
      this.detailsOverlay.style.display = 'none';
    });
  }

  async fetchGenres() {
    try {
      const res = await fetch(`${BASE_URL}/genre/${this.mediaType}/list?api_key=${API_KEY}&language=es-ES`);
      const data = await res.json();
      this.genreFilter.innerHTML = '<option value="">Todos los géneros</option>';
      data.genres.forEach(genre => {
        const opt = document.createElement('option');
        opt.value = genre.id;
        opt.textContent = genre.name;
        this.genreFilter.appendChild(opt);
      });
    } catch (e) { console.error(e); }
  }

  async fetchData(reset = false) {
    if (this.isLoading) return;
    this.isLoading = true;

    if (reset) {
      this.currentPage = 1;
      this.grid.innerHTML = '';
      this.hasMore = true;
      this.resultsInfo.textContent = 'Buscando en la base de datos...';
    }

    try {
      let url;
      const lang = 'language=es-ES';
      const common = `api_key=${API_KEY}&${lang}&page=${this.currentPage}`;

      if (this.filters.query) {
        url = `${BASE_URL}/search/${this.mediaType}?${common}&query=${encodeURIComponent(this.filters.query)}`;
      } else {
        let sortParam = this.filters.sortBy;
        // Ajustar parámetro de orden para series
        if (this.mediaType === 'tv' && sortParam.includes('release_date')) {
          sortParam = sortParam.replace('release_date', 'first_air_date');
        }

        url = `${BASE_URL}/discover/${this.mediaType}?${common}&sort_by=${sortParam}`;
        if (this.filters.genre) url += `&with_genres=${this.filters.genre}`;
        if (this.filters.rating) url += `&vote_average.gte=${this.filters.rating}`;
        
        if (this.filters.yearFrom) {
          const param = this.mediaType === 'movie' ? 'primary_release_date.gte' : 'first_air_date.gte';
          url += `&${param}=${this.filters.yearFrom}-01-01`;
        }
        if (this.filters.yearTo) {
          const param = this.mediaType === 'movie' ? 'primary_release_date.lte' : 'first_air_date.lte';
          url += `&${param}=${this.filters.yearTo}-12-31`;
        }
      }

      const res = await fetch(url);
      const data = await res.json();

      if (data.results && data.results.length > 0) {
        this.renderItems(data.results);
        this.currentPage++;
        if (this.currentPage > data.total_pages) this.hasMore = false;
        this.resultsInfo.textContent = `Mostrando resultados para ${this.mediaType === 'movie' ? 'Películas' : 'Series'}`;
      } else if (reset) {
        this.grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding-top: 50px; color: var(--text-dim);">No se encontró nada con esos filtros.</div>';
        this.hasMore = false;
        this.resultsInfo.textContent = 'Sin resultados';
      }
    } catch (e) {
      console.error(e);
      this.resultsInfo.textContent = 'Error de conexión / API Key';
    } finally {
      this.isLoading = false;
    }
  }

  renderItems(items) {
    const asianLangs = ['zh', 'ja', 'ko', 'cn'];
    const cjkRegex = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff66-\uff9f\uac00-\ud7af]/;

    let renderedCount = 0;

    items.forEach(item => {
      if (!item.poster_path) return;

      const title = item.title || item.name;
      const overview = item.overview || '';
      const lang = item.original_language;

      // Filtro de contenido asiático
      if (this.filters.hideAsian) {
        const isAsianLang = asianLangs.includes(lang);
        const hasAsianChars = cjkRegex.test(title) || cjkRegex.test(overview);
        
        if (isAsianLang || hasAsianChars) {
          return; // Saltar este item
        }
      }

      renderedCount++;
      const date = item.release_date || item.first_air_date;
      const year = date ? date.split('-')[0] : 'N/A';

      const card = document.createElement('div');
      card.className = 'movie-card';

      card.innerHTML = `
        <div class="poster-container">
          <img src="${IMAGE_BASE_URL}${item.poster_path}" alt="${title}" class="movie-poster" loading="lazy">
          <div class="movie-rating-badge">★ ${item.vote_average.toFixed(1)}</div>
        </div>
        <div class="movie-card-info">
          <div class="movie-card-title">${title}</div>
          <div class="movie-card-year">${year} • ${this.mediaType === 'movie' ? 'Película' : 'Serie'}</div>
        </div>
      `;

      card.addEventListener('click', () => this.showDetails(item.id));
      this.grid.appendChild(card);
    });

    // Si hemos filtrado todo y hay más páginas, intentamos cargar la siguiente automáticamente
    if (renderedCount === 0 && this.hasMore && items.length > 0) {
      this.fetchData(false);
      return;
    }

    if (this.hasMore) {
      // Indicador de carga sutil
      const loader = document.createElement('div');
      loader.id = 'infinite-loader';
      loader.style.cssText = 'grid-column: 1/-1; height: 50px;';
      const oldLoader = document.getElementById('infinite-loader');
      if (oldLoader) oldLoader.remove();
      this.grid.appendChild(loader);
    }
  }

  async showDetails(id) {
    this.detailsOverlay.style.display = 'flex';
    this.detailsOverlay.innerHTML = '<div style="color:var(--accent)">Cargando...</div>';

    try {
      const res = await fetch(`${BASE_URL}/${this.mediaType}/${id}?api_key=${API_KEY}&language=es-ES&append_to_response=credits`);
      const data = await res.json();

      const title = data.title || data.name;
      const overview = data.overview || 'Sin descripción.';
      const poster = data.poster_path ? `${IMAGE_BASE_URL}${data.poster_path}` : '';
      
      this.detailsOverlay.innerHTML = `
        <div style="max-width: 900px; background:#101014; border-radius:15px; display:flex; overflow:hidden; border:1px solid #202025; position:relative;">
          <button style="position:absolute; top:20px; right:20px; background:none; border:none; color:white; font-size:24px; cursor:pointer;">✕</button>
          <img src="${poster}" style="width:350px; object-fit:cover;">
          <div style="padding:40px; flex:1;">
            <h1 style="font-size:32px; margin-bottom:15px;">${title}</h1>
            <p style="color:var(--accent); font-weight:600; margin-bottom:20px;">★ ${data.vote_average.toFixed(1)} / 10</p>
            <p style="line-height:1.6; color:var(--text-dim); margin-bottom:30px;">${overview}</p>
            <div style="font-size:14px;">
              <p><strong>Géneros:</strong> ${data.genres.map(g => g.name).join(', ')}</p>
            </div>
          </div>
        </div>
      `;
    } catch (e) { console.error(e); }
  }
}

new CineExplore();
