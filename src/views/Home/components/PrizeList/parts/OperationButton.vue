<script setup lang='ts'>
import { useI18n } from 'vue-i18n'

defineProps<{
    /** 是否正在抽奖：抽奖中不允许新增临时奖 */
    isDrawing?: boolean
    addTemporaryPrize: () => void
}>()
const { t } = useI18n()
const prizeShow = defineModel('prizeShow', {
    type: Boolean,
    default: false,
})
</script>

<template>
  <transition name="prize-operate" :appear="true">
    <div class="prize-ops">
      <template v-if="prizeShow">
        <div class="tooltip tooltip-right" :data-tip="t('tooltip.prizeList')">
          <button class="prize-op-btn" type="button" @click="prizeShow = !prizeShow">
            <SvgIcon name="arrow_left" size="16px" />
          </button>
        </div>
        <div class="tooltip tooltip-right" :data-tip="isDrawing ? t('tooltip.temporaryLocked') : t('tooltip.addActivity')">
          <button class="prize-op-btn" type="button" :disabled="isDrawing" @click="addTemporaryPrize">
            <SvgIcon name="add" size="16px" />
          </button>
        </div>
      </template>
      <div v-else class="tooltip tooltip-right" :data-tip="t('tooltip.prizeList')">
        <button class="prize-op-btn" type="button" @click="prizeShow = !prizeShow">
          <SvgIcon name="arrow_right" size="16px" />
        </button>
      </div>
    </div>
  </transition>
</template>

<style scoped lang="scss">
.prize-ops {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-left: 10px;
}

.prize-op-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: #8A5A2B;
  background: linear-gradient(180deg, #FFFEF8, #FBF2E0);
  border: 1px solid #D9AE6A;
  box-shadow: 0 2px 8px rgba(150, 90, 30, 0.18);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease, color 0.2s ease;

  &:hover {
    transform: scale(1.1);
    color: #B00810;
    box-shadow: 0 4px 12px rgba(150, 90, 30, 0.28);
  }

  &:active {
    transform: scale(0.96);
  }

  /* 抽奖进行中：新增临时奖按钮置灰不可点 */
  &:disabled {
    opacity: 0.45;
    color: #B08E6C;
    cursor: not-allowed;
    transform: none;
    box-shadow: 0 2px 8px rgba(150, 90, 30, 0.12);
  }
}
</style>
