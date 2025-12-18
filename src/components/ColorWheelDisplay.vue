<template>
  <div class="color-wheel-wrapper">
    <h4>Графическое представление гармонии:</h4>
    <div class="color-wheel-container">
      <div class="wheel-center" :style="{ backgroundColor: baseColor }">
        BASE ({{ baseColor }})
      </div>
      
      <div 
        v-for="(color, index) in palette" 
        :key="index"
        class="wheel-segment"
        :style="segmentStyle(index, palette.length, color.hex)"
      >
        {{ color.hex }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  // Важно: в палитре теперь объекты { hex: '#...', locked: false }
  props: {
    baseColor: String,
    palette: Array 
  },
  methods: {
    segmentStyle(index, total, color) {
      // Распределяем сегменты равномерно по кругу
      const angle = (360 / total) * index;
      const rotation = angle - 90; // Для горизонтального старта
      
      return {
        backgroundColor: color,
        transform: `rotate(${rotation}deg) translate(80px) rotate(-${rotation}deg)`
      };
    }
  }
};
</script>

<style scoped>
.color-wheel-wrapper {
  text-align: center;
  margin-top: 20px;
}
.color-wheel-container {
  position: relative;
  width: 200px;
  height: 200px;
  margin: 20px auto;
  border-radius: 50%;
  /* Визуализация цветового круга */
  background: conic-gradient(
    red 0deg, orange 60deg, yellow 120deg, green 180deg, 
    blue 240deg, purple 300deg, red 360deg
  );
}
.wheel-center {
  position: absolute;
  top: 50%; left: 50%;
  width: 70px; height: 70px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  justify-content: center;
  align-items: center;
  color: #fff;
  font-size: 8px;
  text-shadow: 1px 1px 2px #000;
  z-index: 10;
  border: 4px solid #fff;
}
.wheel-segment {
  position: absolute;
  top: 50%; left: 50%;
  width: 60px; height: 20px;
  line-height: 20px;
  border-radius: 5px;
  text-align: center;
  font-size: 8px;
  text-shadow: 1px 1px 2px #000;
  color: #fff;
  border: 1px solid #000;
  transform-origin: 0 0; 
  transition: all 0.5s ease-in-out;
}
</style>