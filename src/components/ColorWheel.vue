<template>
  <div class="color-wheel-container">
    <h3>Base Color</h3>
    <div class="color-picker-wrapper">
      <input type="color" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" class="color-input">
      
      <div class="color-display" :style="{ backgroundColor: modelValue }">
        <span :style="{ color: getContrastScore(modelValue) }">{{ modelValue.toUpperCase() }}</span>
      </div>
    </div>
    <p>Select the color you want to base your palette on.</p>
  </div>
</template>

<script setup>
import { getContrastScore } from '@/utils/colorLogic';

const props = defineProps({
  modelValue: String
});

const emit = defineEmits(['update:modelValue']);

</script>

<style scoped>
.color-wheel-container {
  padding: 20px;
  background: #f8f8f8;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}
h3 { margin-bottom: 15px; }
.color-picker-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
}

.color-input {
  /* Стилизация для имитации "кнопки" круга */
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
  overflow: hidden;
  box-shadow: 0 0 0 5px white, 0 0 0 6px #ddd;
}
.color-input::-webkit-color-swatch-wrapper { padding: 0; }
.color-input::-webkit-color-swatch { border: none; }

.color-display {
  width: 120px;
  height: 40px;
  line-height: 40px;
  border-radius: 8px;
  font-weight: bold;
  font-family: monospace;
}
</style>