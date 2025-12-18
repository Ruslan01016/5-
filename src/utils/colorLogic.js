import { colord, extend } from "colord";
import harmonies from "colord/plugins/harmonies";
import a11y from "colord/plugins/a11y";
import names from "colord/plugins/names";
// Удален ошибочный импорт hsv, так как он дублировал names. 
// Если нужен hsv плагин, раскомментируйте: import hsv from "colord/plugins/hsv";

// Подключаем плагины один раз
extend([harmonies, a11y, names]);

// --- Вспомогательные функции ---

export const generateHex = () => colord({
  r: Math.random() * 255,
  g: Math.random() * 255,
  b: Math.random() * 255,
}).toHex();

// Проверка контрастности для WCAG
export const checkContrast = (colorA, colorB) => {
    try {
        const ratio = colord(colorA).contrast(colorB);
        const ratioValue = parseFloat(ratio.toFixed(2));
        
        return { 
            ratio: ratioValue,
            // WCAG 2.1 Level AA (Normal Text >= 4.5)
            normalAA: ratioValue >= 4.5,
            // WCAG 2.1 Level AAA (Normal Text >= 7.0)
            normalAAA: ratioValue >= 7.0,
            // WCAG 2.1 Level AA (Large Text >= 3.0)
            largeAA: ratioValue >= 3.0,
        };
    } catch (e) {
        return { ratio: 'N/A', normalAA: false, normalAAA: false, largeAA: false };
    }
};

export const getContrastScore = (hex) => {
  return colord(hex).isDark() ? '#FFF' : '#000';
};

export const getColorName = (hex) => colord(hex).toName({ closest: true });

/**
 * Возвращает комплементарный цвет для базового цвета.
 */
export function getComplementaryColor(color) {
    const palette = colord(color).harmonies('complementary'); 
    return palette[1] ? palette[1].toHex() : color; // Берем второй цвет, так как первый - это база
}

// --- Основная логика генерации палитры ---

export const generatePaletteLogic = (currentColors, size, mode, baseHex) => {
    
    const base = colord(baseHex);
    let coreHarmonies = []; // Основные цвета гармонии (colord objects)

    // 1. Собираем основной набор цветов в зависимости от режима
    switch (mode) {
        case 'random':
            // Генерируем size случайных цветов
            for (let i = 0; i < size; i++) {
                coreHarmonies.push(colord(Math.random().toString(16).substr(-6)));
            }
            break;

        case 'monochromatic':
            // Используем готовый плагин для генерации оттенков
            coreHarmonies = base.monochromatic(size).all.map(hex => colord(hex));
            break;

        case 'complementary': // 2 цвета: Base + Complement
            coreHarmonies = [base, ...base.harmonies("complementary")].slice(0, 2);
            break;

        case 'triadic': // 3 цвета: Base + 2 Triads
            coreHarmonies = [base, ...base.harmonies("triadic")].slice(0, 3);
            break;

        case 'tetradic': // 4 цвета: Base + 3 Tetrads
            coreHarmonies = [base, ...base.harmonies("tetradic")].slice(0, 4);
            break;
            
        case 'analogous': // 3 цвета: Base + 2 Analogous
            coreHarmonies = [base, ...base.harmonies("analogous")].slice(0, 3);
            break;
            
        default:
            coreHarmonies = [base];
    }
    
    let newPaletteHex = coreHarmonies.map(c => c.toHex());
    
    // 2. Добавляем дополнительные оттенки/светлости для заполнения до размера 'size', если нужно
    while (newPaletteHex.length < size) {
        // Берем базовый цвет (или первый гармонический) и генерируем оттенок
        const colorToShade = coreHarmonies[newPaletteHex.length % coreHarmonies.length]; 
        
        // Чередуем: темнее, светлее
        const index = newPaletteHex.length;
        let newColor = index % 2 === 0 
            ? colorToShade.darken(0.1 + (index * 0.03)) 
            : colorToShade.lighten(0.1 + (index * 0.03));
            
        newPaletteHex.push(newColor.toHex());
    }

    // 3. Конвертируем HEX-массив в массив объектов { hex, locked }
    newPaletteHex = newPaletteHex.slice(0, size);

    return newPaletteHex.map((hex, index) => {
        // Сохраняем "заблокированный" статус для текущих цветов, если их HEX совпадает
        const isLocked = currentColors[index] && currentColors[index].locked && hex === currentColors[index].hex;
        return { hex, locked: isLocked };
    });
};