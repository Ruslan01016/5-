<template>
  <div class="contrast-checker-new">
    <h2>🎯 Контраст и Гармония (WCAG)</h2>
    
    <div class="selection-grid">
      <div class="color-control">
        <h4>Цвет A (Текст)</h4>
        <input type="color" v-model="colorA" class="color-circle" :style="{ backgroundColor: colorA }">
        <input type="text" v-model="colorA" class="hex-input">
      </div>
      
      <div class="color-control">
        <h4>Цвет B (Фон/База)</h4>
        <input type="color" v-model="colorB" class="color-circle" :style="{ backgroundColor: colorB }">
        <input type="text" v-model="colorB" class="hex-input">
      </div>
    </div>
    
    <div class="status-summary" :style="{ backgroundColor: colorB, color: colorA }">
        <div class="contrast-area">
            <h4>Статус Контрастности:</h4>
            <div class="status-box">
                <span class="ratio">{{ contrastResult.ratio }} : 1</span>
                
                <p :class="{'ok': contrastResult.normalAA}">AA (4.5:1) 
                    <span v-if="contrastResult.normalAA">✅</span>
                    <span v-else>❌</span>
                </p>
                <p :class="{'ok': contrastResult.normalAAA}">AAA (7.0:1) 
                    <span v-if="contrastResult.normalAAA">✅</span>
                    <span v-else>❌</span>
                </p>
            </div>
        </div>

        <div class="harmony-area">
            <h4>Статус Гармонии:</h4>
            <div class="status-box">
                <p class="harmony-label">Комбинация цветов:</p>
                <p class="harmony-result">
                    <span v-if="isHarmonious">✅ {{ harmonyType }}</span>
                    <span v-else>⚠️ Слабая гармония</span>
                </p>
            </div>
        </div>
    </div>
    
    <div class="preview-area" :style="{ backgroundColor: colorB, color: colorA }">
        <h3>Заголовок: Пример крупного текста</h3>
        <p>
            Это образец обычного текста, чтобы визуально проверить читаемость.
        </p>
    </div>
  </div>
</template>

<script>
import { checkContrast, getComplementaryColor } from '@/utils/colorLogic';
import { colord, extend } from "colord";
import harmonies from "colord/plugins/harmonies";
extend([harmonies]);

export default {
    props: {
      initialColorA: String,
      initialColorB: String,
    },
    data() {
      return {
        colorA: this.initialColorA || '#000000', // Цвет текста
        colorB: this.initialColorB || '#FFFFFF', // Цвет фона
        contrastResult: { ratio: 0, normalAA: false, normalAAA: false },
      };
    },
    computed: {
        // Проверяем, являются ли цвета комплементарными или аналогичными
        isHarmonious() {
            // Если цвета комплементарны (противоположны)
            const complement = getComplementaryColor(this.colorB);
            if (colord(this.colorA).isEqual(complement)) {
                return true;
            }
            
            // Если цвета аналогичны (рядом)
            const analogous = colord(this.colorB).harmonies('analogous').map(c => c.toHex());
            if (analogous.some(c => colord(this.colorA).isEqual(c))) {
                 return true;
            }

            return false;
        },
        harmonyType() {
            const complement = getComplementaryColor(this.colorB);
            if (colord(this.colorA).isEqual(complement)) return 'Комплементарная';
            if (this.isHarmonious) return 'Аналогичная / Монохромная';
            return 'Нет явной гармонии';
        }
    },
    watch: {
      colorA: 'runCheck',
      colorB: 'runCheck',
    },
    mounted() {
        this.runCheck();
    },
    methods: {
      runCheck() {
        this.contrastResult = checkContrast(this.colorA, this.colorB);
      }
    }
};
</script>

<style scoped>
.contrast-checker-new {
    padding: 30px;
    background: #f7f9fc;
    border-radius: 12px;
}
.selection-grid {
    display: flex;
    justify-content: space-around;
    margin-bottom: 25px;
}
.color-control {
    display: flex;
    flex-direction: column;align-items: center;
    gap: 10px;
}
.color-circle {
    -webkit-appearance: none;
    -moz-appearance: none;
    appearance: none;
    width: 80px;
    height: 80px;
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 0;
    border-radius: 50%;
    box-shadow: 0 0 0 5px white, 0 0 0 6px #ddd;
    transition: all 0.2s;
}
.color-circle:hover { transform: scale(1.05); }

.hex-input {
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 6px;
    text-align: center;
    width: 100px;
}

/* Summary and Results */
.status-summary {
    display: flex;
    justify-content: space-around;
    padding: 20px;
    border-radius: 8px;
    margin-bottom: 25px;
    border: 1px solid #ddd;
}
.contrast-area, .harmony-area {
    flex: 1;
    padding: 0 10px;
}
.status-box {
    margin-top: 10px;
    font-size: 1.1rem;
}
.ratio { 
    font-weight: bold; 
    font-size: 1.5rem;
    color: inherit; /* Используем цвет текста */
}
.ok { color: #28a745; font-weight: bold; }
.fail { color: #dc3545; font-weight: bold; }

.harmony-result { font-weight: bold; font-size: 1.2rem; }
.harmony-result span { font-size: 1.2rem; }

/* Preview */
.preview-area {
    padding: 30px;
    border-radius: 8px;
    font-size: 16px;
    line-height: 1.5;
    text-align: center;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}
.preview-area h3 { font-size: 24px; margin-bottom: 5px; }
</style>