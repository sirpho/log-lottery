<script setup lang='ts'>
import type { CSSProperties } from 'vue'
import { computed, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const props = defineProps<Props>()

interface Props {
    titleColor: string
    topTitle: string
    tableData: any[]
    isInitialDone: boolean
    titleFont: string
    titleFontSyncGlobal: boolean
}

const router = useRouter()
const { tableData } = toRefs(props)
const { t } = useI18n()

// 是否配置了自定义标题颜色（默认 #00000000 / transparent 视为未配置）
const isCustomColor = computed(() => {
    const color = (props.titleColor || '').toLowerCase().replace(/\s/g, '')
    return !!color && color !== '#00000000' && color !== 'rgba(0,0,0,0)' && color !== 'transparent'
})

const titleStyle = computed(() => {
    const style: CSSProperties = {}
    if (isCustomColor.value) {
        style.color = props.titleColor
    }
    if (!props.titleFontSyncGlobal && props.titleFont) {
        style.fontFamily = props.titleFont
    }
    return style
})
</script>

<template>
  <div class="title-layer">
    <h1 v-if="isInitialDone" class="lottery-title" :style="titleStyle">
      {{ topTitle || t('data.defaultTitle') }}
    </h1>

    <div v-if="isInitialDone" class="title-actions">
      <button
        v-if="tableData.length <= 0" class="import-btn" type="button"
        @click="router.push('config')"
      >
        <svg class="import-btn__icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 3v10m0 0 3.6-3.6M12 13l-3.6-3.6M4.5 16.5v1.7A2.8 2.8 0 0 0 7.3 21h9.4a2.8 2.8 0 0 0 2.8-2.8v-1.7"
            fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"
          />
        </svg>
        <span class="import-btn__text">{{ t('button.noInfoAndImport') }}</span>
      </button>
    </div>
    <!-- 加载中 -->
    <div v-else class="flex gap-3 items-center">
      <span class="loading loading-spinner loading-xl" />
      <span>{{ t('button.loading') }}</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.title-layer {
  position: absolute;
  z-index: 10;
  left: 50%;
  top: 0;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;

  > * {
    pointer-events: auto;
  }
}

/* 默认标题样式（设计稿）：奶油底 + 金色描边的胶囊，红色加粗标题 */
.lottery-title {
  margin: clamp(72px, 15.8vh, 152px) 0 0;
  padding: 0.22em 0.95em;
  border: max(2px, 0.084em) solid #FFC97E;
  border-radius: 999px;
  background: #FEE3B6;
  font-size: clamp(22px, 2.5vw, 36px);
  font-weight: 700;
  letter-spacing: 1px;
  line-height: 1.2;
  color: #E4201F;
  text-align: center;
  white-space: nowrap;
  animation: title-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes title-in {
  0% {
    opacity: 0;
    transform: translateY(-10px);
    letter-spacing: 6px;
  }

  100% {
    opacity: 1;
    transform: translateY(0);
    letter-spacing: 1px;
  }
}

/* 空名单引导按钮：与首页红金风格保持一致 */
.title-actions {
  margin-top: clamp(12px, 2vh, 20px);
  display: flex;
  justify-content: center;
  animation: title-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.15s both;
}

.import-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 12px 34px;
  border: 2px solid #FFD875;
  border-radius: 999px;
  background: linear-gradient(180deg, #E02526 0%, #C00508 55%, #A8030A 100%);
  color: #FFF5DC;
  font-size: clamp(15px, 1.15vw, 19px);
  font-weight: 700;
  letter-spacing: 1.5px;
  line-height: 1.2;
  cursor: pointer;
  outline: none;
  -webkit-tap-highlight-color: transparent;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.35),
    0 10px 24px rgba(150, 20, 20, 0.28);
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, filter 0.24s ease;

  &__icon {
    width: 1.15em;
    height: 1.15em;
    flex: none;
  }

  &__text {
    white-space: nowrap;
    text-shadow: 0 1px 3px rgba(120, 0, 0, 0.4);
  }

  &:hover {
    transform: translateY(-2px);
    filter: brightness(1.05);
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.4),
      0 14px 30px rgba(200, 30, 30, 0.38),
      0 0 0 4px rgba(255, 216, 117, 0.16);
  }

  &:active {
    transform: translateY(0) scale(0.985);
    filter: brightness(0.97);
  }

  &:focus-visible {
    outline: 2px solid rgba(255, 214, 128, 0.9);
    outline-offset: 3px;
  }
}
</style>
