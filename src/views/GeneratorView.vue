<template>
  <div class="generator-container">
    
    <div class="palette-display">
      <ColorCard 
        v-for="(color, index) in colors" 
        :key="index"
        :color="color"
        :canRemove="colors.length > 3"
        @toggle-lock="toggleLock(index)"
        @remove="removeColor(index)"
      />
    </div>

    <div class="controls-wrapper">
    <div class="controls">
        
        <ColorWheel v-model="baseColor" />
        <ColorWheelDisplay :baseColor="baseColor" :palette="colors" />
        
        <div class="group settings">
            <label>Harmony Type:</label>
            <select v-model="mode">
                <option value="random">Random (Случайная)</option>
                <option value="analogous">Analogous (Аналогия)</option>
                <option value="complementary">Complementary (Противоположная)</option>
                <option disabled>Настроение</option>
                <option value="calm">Спокойная (Mood)</option>
                <option value="energetic">Энергичная (Mood)</option>
                <option value="professional">Профессиональная (Mood)</option>
            </select>
            
            <label>Size:</label>
            <select v-model.number="paletteSize">
                <option>3</option>
                <option>5</option>
                <option>7</option>
            </select>
        </div>

        <div class="group main-actions-consolidated">
            <button class="btn big-btn" @click="generate">
                Generate Palette (Space)
            </button>
            
            <div class="save-actions-group">
                <input 
                    type="text" 
                    v-model="paletteName" 
                    placeholder="Имя палитры (для сохранения)"
                    class="palette-name-input"
                >
                <button class="btn outline save-btn" @click="savePalette">💾 Save</button>
            </div>
        </div>
        
        <div class="group tools">
            <button class="btn outline" @click="showContrast = true">WCAG Check</button>
            <button class="btn outline" @click="showExport = true">Export CSS</button>
        </div>

    </div>
</div>

    <div v-if="showExport || showContrast" class="modal-overlay" @click.self="showExport = showContrast = false">
      <div class="modal">
        <ContrastChecker 
          v-if="showContrast" 
          :initial-color-a="colors[0].hex" 
          :initial-color-b="colors.length > 1 ? colors[colors.length - 1].hex : '#000000'"
        />
        
        <div v-if="showExport">
          <h3>Export CSS</h3>
          <textarea readonly :value="cssOutput"></textarea>
        </div>
        
        <button class="btn close-btn" @click="showExport = showContrast = false">Close</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue';
import ColorCard from '@/components/ColorCard.vue';
import ColorWheel from '@/components/ColorWheel.vue'; // Новый компонент
import ContrastChecker from '@/components/ContrastChecker.vue'; // Новый компонент
import { generatePaletteLogic, generateHex } from '@/utils/colorLogic';
import { moodPalettes } from '@/utils/moodPalettes';

// State
const colors = ref([]);
const mode = ref('random');
const paletteSize = ref(5);
const baseColor = ref(generateHex()); // Базовый цвет для колеса
const showExport = ref(false);
const showContrast = ref(false);
const paletteName = ref('');

// Actions
const generate = () => {
  if (moodPalettes[mode.value])
  {
    colors.value = moodPalettes[mode.value].map(hex => ({hex, locked: false}));
    paletteSize.value = colors.value.length;
    return;
  }
  colors.value = generatePaletteLogic(colors.value, paletteSize.value, mode.value, baseColor.value);
};

const toggleLock = (index) => {
  colors.value[index].locked = !colors.value[index].locked;
  // Если блокируем, делаем его новым baseColor (если не случайный режим)
  if (colors.value[index].locked && mode.value !== 'random') {
    baseColor.value = colors.value[index].hex;
  }
};

const removeColor = (index) => {
  if (colors.value.length > 3) {
    colors.value.splice(index, 1);
    paletteSize.value = colors.value.length;
  }
};

const savePalette = () => {
    if (colors.value.length === 0) return;

    const library = JSON.parse(localStorage.getItem('colorPalettes') || '[]');

    const newPalette = {
        id: Date.now(),
        name: paletteName.value || `Палитра от ${new Date().toLocaleDateString()}`, 
        colors: colors.value.map(c => c.hex), // Сохраняем только HEX
        createdAt: new Date().toISOString(),
        isFavorite: false // Флаг избранного
    };

    library.push(newPalette);
    // ВАЖНО: Мы меняем ключ localStorage с 'paletteLibrary' на 'colorPalettes'
    localStorage.setItem('colorPalettes', JSON.stringify(library));

    paletteName.value = ''; // Очистка поля
    alert(`Палитра '${newPalette.name}' сохранена!`);
};



// Computed CSS Export
const cssOutput = computed(() => {
  return `/* CSS Variables */\n:root {\n` + 
    colors.value.map((c, i) => `--color-${i + 1}: ${c.hex};`).join('\n') + 
    `\n}\n\n/* Tailwind Config (Example) */\ncolors: { \n  'primary': '${colors.value[0].hex}',\n  'secondary': '${colors.value[1]?.hex || '#cccccc'}',\n  // ...\n}`;
});

// Watchers & Hooks
watch([paletteSize, mode, baseColor], () => generate()); 

const handleKeydown = (e) => {
  if (e.code === 'Space' && !showExport.value && !showContrast.value) {
    e.preventDefault();
    generate();
  }
};

onMounted(() => {
    // --- ЛОГИКА ЗАГРУЗКИ ДЛЯ РЕДАКТИРОВАНИЯ ---
    const editPaletteJson = sessionStorage.getItem('editPalette');
    const editPaletteName = sessionStorage.getItem('editPaletteName');

    if (editPaletteJson) {
        try {
            // Преобразуем сохраненные HEX-ы обратно в объекты { hex, locked: false }
            const hexes = JSON.parse(editPaletteJson);
            colors.value = hexes.map(hex => ({ hex, locked: false }));

            paletteName.value = editPaletteName; 

            sessionStorage.removeItem('editPalette'); 
            sessionStorage.removeItem('editPaletteName');

            alert(`Палитра '${paletteName.value}' загружена для редактирования.`);
        } catch (e) {
            console.error('Ошибка при загрузке палитры для редактирования:', e);
        }
    } else {
        // ... (Существующая логика загрузки или генерации при первом запуске)
    }

    window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => window.removeEventListener('keydown', handleKeydown));

watch(colors, (newVal) => {
  localStorage.setItem('currentPalette', JSON.stringify(newVal));
}, { deep: true });
</script>

<style scoped>
.generator-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 60px); 
}

.palette-display {
  flex: 1;
  display: flex;
  width: 100%;
}

.controls-wrapper {
    background: #fff;
    border-top: 1px solid #eee;
}

.controls {
    /* Главное изменение: выравнивание и распределение */
    display: flex;
    justify-content: space-around; /* Равномерное распределение */
    align-items: center; /* Выравнивание по центру */
    padding: 20px 40px;
    gap: 20px;
}

.group {
  display: flex;
  flex-direction: column; 
  gap: 12px; /* Увеличили отступы для красоты */
  align-items: flex-start;
  padding: 10px 0;
}

/* 3. Main Actions Consolidation Styling */
.main-actions-consolidated {
    align-self: center; /* Центрируем всю группу */
}

.save-actions-group {
    display: flex;
    gap: 8px; /* Горизонтальное расположение поля и кнопки сохранения */
    align-items: center;
}

.palette-name-input {
    padding: 8px 12px;
    border: 1px solid #ccc;
    border-radius: 6px;
    width: 180px; /* Фиксированная ширина */
    font-size: 1rem;
    transition: border-color 0.2s;
}
.palette-name-input:focus {
    border-color: #3b82f6;
    outline: none;
}
.save-btn {
    flex-shrink: 0; /* Не сжимать кнопку */
}

/* 4. Tools and Buttons */
.group.tools {
    align-self: center;
    border-left: 1px solid #eee;
    padding-left: 20px;
}
.settings select {
    padding: 8px;
    border-radius: 6px;
    border: 1px solid #ddd;
    width: 180px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  background: #000;
  color: #fff;
}

.btn.outline {
  background: #fff;
  border: 1px solid #ddd;
  color: #333;
}
.btn.outline:hover {
    background: #f7f7f7;
}

.big-btn {
  font-size: 1.1rem;
  padding: 12px 30px;
  background: #3b82f6;
}
.big-btn:hover {
    background: #2563eb;
}

/* Modal Styles - Оставляем как есть */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}
.modal {
  background: white;
  padding: 30px;
  border-radius: 12px;
  width: 650px; 
}
.close-btn {
    margin-top: 20px;
    width: 100%;
}
textarea {
  width: 100%;
  height: 200px;
  margin: 15px 0;
  font-family: monospace;
  padding: 10px;
  border: 1px solid #eee;
}
</style>