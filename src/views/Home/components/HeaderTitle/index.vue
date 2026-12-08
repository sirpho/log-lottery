<script setup lang='ts'>
import type { CSSProperties } from 'vue'
import { computed, toRefs } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'

const props = defineProps<Props>()

interface Props {
    textSize: number
    textColor: string
    topTitle: string
    tableData: any[]
    setDefaultPersonList: () => void
    isInitialDone: boolean
    titleFont: string
    titleFontSyncGlobal: boolean
}

const router = useRouter()
const { tableData, setDefaultPersonList } = toRefs(props)
const { t } = useI18n()

// 是否配置了自定义标题颜色（默认 #00000000 视为未配置）
const isCustomColor = computed(() => {
    const color = (props.textColor || '').toLowerCase().replace(/\s/g, '')
    return !!color && color !== '#00000000' && color !== 'rgba(0,0,0,0)' && color !== 'transparent'
})

const titleStyle = computed(() => {
    const style: CSSProperties = {}
    if (isCustomColor.value) {
        style.color = props.textColor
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
      {{ topTitle }}
    </h1>

    <div v-if="isInitialDone" class="flex gap-3">
      <button
        v-if="tableData.length <= 0" class="cursor-pointer btn btn-outline btn-secondary btn-lg"
        @click="router.push('config')"
      >
        {{ t('button.noInfoAndImport') }}
      </button>
      <button
        v-if="tableData.length <= 0" class="cursor-pointer btn btn-outline btn-secondary btn-lg"
        @click="setDefaultPersonList"
      >
        {{ t('button.useDefault') }}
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

.lottery-title {
  margin: clamp(72px, 14.5vh, 140px) 0 0;
  font-size: clamp(30px, 3.35vw, 48px);
  font-weight: 600;
  letter-spacing: 2px;
  line-height: 1.2;
  color: #212334;
  text-align: center;
  white-space: nowrap;
  animation: title-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes title-in {
  0% {
    opacity: 0;
    transform: translateY(-10px);
    letter-spacing: 10px;
  }

  100% {
    opacity: 1;
    transform: translateY(0);
    letter-spacing: 2px;
  }
}
</style>
