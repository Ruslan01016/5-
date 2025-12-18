<template>
  <div class="library-container">
    <h2>📚 Моя Библиотека Палитр ({{ filteredLibrary.length }} / {{ library.length }})</h2>
    
    <div class="library-controls">
      <input 
        type="text" 
        v-model="searchTerm" 
        placeholder="Поиск по названию..."
        class="search-input"
      >
      <select v-model="filterMode" class="filter-select">
        <option value="all">Все палитры</option>
        <option value="favorite">Избранное ⭐</option>
      </select>
    </div>

    <div class="palette-grid">
      <div v-for="palette in filteredLibrary" :key="palette.id" class="palette-item">
        <div class="palette-header">
            <h3>{{ palette.name }}</h3>
            <span class="date">{{ new Date(palette.createdAt).toLocaleDateString() }}</span>
        </div>
        
        <div class="color-swatches">
            <div 
                v-for="color in palette.colors" 
                :key="color" 
                :style="{ backgroundColor: color }"
                class="swatch"
                :title="color"
            ></div>
        </div>

        <div class="palette-actions">
          <button @click="toggleFavorite(palette.id)" class="btn favorite-btn">
            {{ palette.isFavorite ? '★ В избранном' : '☆ В избранное' }}
          </button>
          <button @click="editPalette(palette)" class="btn edit-btn">✏️ Редактировать</button>
          <button @click="deletePalette(palette.id)" class="btn delete-btn">🗑️ Удалить</button>
        </div>
      </div>
      <p v-if="filteredLibrary.length === 0" class="no-results">
        Нет сохраненных палитр, соответствующих вашему запросу.
      </p>
    </div>
  </div>
</template>

<script>
// Предполагается, что у вас установлен vue-router
import { useRouter } from 'vue-router'; 

export default {
    setup() {
        const router = useRouter();
        return { router };
    },
    data() {
        return {
            library: [],
            searchTerm: '', // Поисковый запрос
            filterMode: 'all', // all | favorite
        };
    },
    computed: {
        filteredLibrary() {
            let filtered = this.library;

            // 1. Фильтр по Избранному
            if (this.filterMode === 'favorite') {
                filtered = filtered.filter(p => p.isFavorite);
            }

            // 2. Поиск по имени
            if (this.searchTerm) {
                const lowerSearch = this.searchTerm.toLowerCase();
                filtered = filtered.filter(p => 
                    p.name && p.name.toLowerCase().includes(lowerSearch)
                );
            }
            
            return filtered;
        }
    },
    methods: {
        loadLibrary() {
            // Используем ключ 'colorPalettes' для сохранения/загрузки
            this.library = JSON.parse(localStorage.getItem('colorPalettes') || '[]');
        },
        toggleFavorite(paletteId) {
            const paletteIndex = this.library.findIndex(p => p.id === paletteId);
            if (paletteIndex !== -1) {
                this.library[paletteIndex].isFavorite = !this.library[paletteIndex].isFavorite;
                localStorage.setItem('colorPalettes', JSON.stringify(this.library));
            }
        },
        editPalette(palette) {
            // 1. Сохраняем цвета и имя во временное хранилище (sessionStorage)
            sessionStorage.setItem('editPalette', JSON.stringify(palette.colors));
            sessionStorage.setItem('editPaletteName', palette.name);
            
            // 2. Переход на страницу генератора
            // Используем this.router, полученный из setup()
            this.router.push({ name: 'generator' }); 
        },
        deletePalette(paletteId) {
            if (confirm('Вы уверены, что хотите удалить эту палитру?')) {
                this.library = this.library.filter(p => p.id !== paletteId);
                localStorage.setItem('colorPalettes', JSON.stringify(this.library));
            }
        }
    },
    mounted() {
        this.loadLibrary();
    }
}
</script>

<style scoped>
.library-container { 
    padding: 20px; 
    max-width: 1200px;
    margin: 0 auto;
}
h2 { 
    border-bottom: 2px solid #eee;
    padding-bottom: 10px;
    margin-bottom: 20px;
}
.library-controls { 
    display: flex; 
    gap: 10px; 
    margin-bottom: 20px; 
}
.search-input, .filter-select { 
    padding: 8px 12px; 
    border: 1px solid #ddd; 
    border-radius: 6px; 
    font-size: 1rem;
}
.search-input { flex-grow: 1; }

.palette-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
}
.palette-item {
    border: 1px solid #e0e0e0;
    padding: 15px;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.05);
    background: #fff;
    transition: transform 0.2s;
}
.palette-item:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 12px rgba(0,0,0,0.1);
}
.palette-header { 
    display: flex; 
    justify-content: space-between; 
    align-items: center; 
    margin-bottom: 10px; 
}
.palette-header h3 { 
    font-size: 1.1rem; 
    margin: 0; 
    font-weight: 600;
}
.date { font-size: 0.8rem; color: #777; }

.color-swatches { 
    display: flex; 
    margin-bottom: 15px; 
    border-radius: 4px; 
    overflow: hidden; 
}
.swatch { 
    flex-grow: 1; 
    height: 50px; 
    min-width: 0; /* Для корректного flex-grow */
}

.palette-actions {
    display: flex;
    gap: 8px;
}
.btn {
    padding: 6px 12px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 0.85rem;
    transition: background-color 0.2s;
}
.favorite-btn { background-color: #fce38a; color: #333; }
.favorite-btn:hover { background-color: #f7d853; }
.edit-btn { background-color: #e6f7ff; color: #007bff; }
.edit-btn:hover { background-color: #c0e7ff; }
.delete-btn { background-color: #ffe6e6; color: #dc3545; }
.delete-btn:hover { background-color: #ffcccc; }

.no-results {
    grid-column: 1 / -1;
    text-align: center;
    padding: 50px;
    color: #999;
}
</style>