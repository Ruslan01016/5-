<template>
  <div 
    class="color-card" 
    :style="{ backgroundColor: color.hex }"
    :class="{ 'is-locked': color.locked }"
  >
    <div class="content">
      <div class="actions">
        <button class="btn-icon" @click.stop="$emit('remove')" title="Remove" v-if="canRemove">
          <XIcon size="18" :stroke="textColor" />
        </button>
        <button class="btn-icon" @click.stop="$emit('toggle-lock')" title="Lock/Unlock">
          <LockIcon v-if="color.locked" size="18" :stroke="textColor" />
          <UnlockIcon v-else size="18" :stroke="textColor" />
        </button>
      </div>

      <div class="info" @click="copyColor">
        <span class="hex" :style="{ color: textColor }">{{ color.hex.toUpperCase() }}</span>
        <span class="name" :style="{ color: textColor }">{{ colorName }}</span>
        <span v-if="copied" class="copied-badge">Copied!</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { LockIcon, UnlockIcon, XIcon } from 'lucide-vue-next';
import { colord } from 'colord';
import { getColorName } from '@/utils/colorLogic';

const props = defineProps(['color', 'canRemove']);
const emit = defineEmits(['toggle-lock', 'remove']);

const copied = ref(false);

const textColor = computed(() => 
  colord(props.color.hex).isDark() ? '#FFF' : '#000'
);

const colorName = computed(() => getColorName(props.color.hex));

const copyColor = async () => {
  await navigator.clipboard.writeText(props.color.hex);
  copied.value = true;
  setTimeout(() => copied.value = false, 1500);
};
</script>

<style scoped>
.color-card {
  height: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transition: flex 0.3s ease, background-color 0.4s ease;
  position: relative;
  min-height: 300px;
}

/* Hover Effect: карточка расширяется */
.color-card:hover {
  flex: 1.5; 
}

.content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s ease;
}

.color-card:hover .content,
.color-card.is-locked .content {
  opacity: 1;
  transform: translateY(0);
}

.actions {
  display: flex;
  gap: 10px;
}

.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  opacity: 0.6;
  transition: opacity 0.2s;
}
.btn-icon:hover { opacity: 1; }

.info {
  text-align: center;
  cursor: pointer;
  position: relative;
}

.hex {
  font-family: 'Courier New', monospace;
  font-weight: bold;
  font-size: 1.5rem;
  display: block;
}

.name {
  font-size: 0.9rem;
  opacity: 0.8;
}

.copied-badge {
  position: absolute;
  top: -30px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0,0,0,0.7);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8rem;
}
</style>