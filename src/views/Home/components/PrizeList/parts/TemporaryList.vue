<script setup lang='ts'>
import type { IPrizeConfig } from '@/types/storeType'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import defaultPrizeImage from '@/assets/images/龙.png'
import CustomDialog from '@/components/Dialog/index.vue'

const props = defineProps<{
    temporaryPrize: IPrizeConfig
    /** 临时奖当前的中奖人数，删除时提示用户会被一并清空 */
    temporaryWinnerCount?: number
    /** 是否正在抽奖：抽奖中临时奖不可编辑（也不能新增，见使用处） */
    isDrawing?: boolean
    addTemporaryPrize: () => void
    deleteTemporaryPrize: () => void
}>()

const { t } = useI18n()

// 删除临时奖是破坏性操作，先二次确认
const deleteDialogRef = ref()
const deleteDesc = computed(() => {
    const count = props.temporaryWinnerCount || 0
    if (count > 0) {
        return t('dialog.dialogDeleteTemporaryPrize', { prize: props.temporaryPrize.name, count })
    }

    return t('dialog.dialogDeleteTemporaryPrizeEmpty', { prize: props.temporaryPrize.name })
})

function requestDelete() {
    deleteDialogRef.value?.showDialog()
}
function confirmDelete() {
    props.deleteTemporaryPrize()
}

// 已抽完则整卡片进入置灰态，否则即为当前抽取奖项（与左侧正式奖项风格一致）
const isFull = computed(() => props.temporaryPrize.isUsed || props.temporaryPrize.isUsedCount >= props.temporaryPrize.count)

const percent = computed(() => {
    if (!props.temporaryPrize.count) {
        return 0
    }
    return Math.min(100, Math.round((props.temporaryPrize.isUsedCount / props.temporaryPrize.count) * 100))
})
</script>

<template>
  <CustomDialog
    ref="deleteDialogRef"
    :title="t('dialog.titleTip')"
    :desc="deleteDesc"
    :submit-func="confirmDelete"
  />
  <div class="prize-panel-wrap">
    <div class="prize-panel prize-panel--single">
      <ul class="prize-ul">
        <li
          class="prize-item is-temporary"
          :class="isFull ? 'is-used' : 'is-current'"
        >
          <figure class="prize-thumb">
            <ImageSync v-if="temporaryPrize.picture.url" :img-item="temporaryPrize.picture" />
            <img v-else :src="defaultPrizeImage" alt="Prize">
          </figure>

          <div class="prize-info">
            <div class="prize-head">
              <span class="prize-name" :title="temporaryPrize.name">{{ temporaryPrize.name }}</span>
              <span class="prize-badge" :class="isFull ? 'prize-badge--full' : 'prize-badge--current'">
                {{ isFull ? t('data.prizeFull') : t('data.prizeTemporary') }}
              </span>
            </div>
            <div class="prize-progress">
              <div class="prize-progress__fill" :style="{ width: `${percent}%` }" />
              <span class="prize-progress__text">{{ temporaryPrize.isUsedCount }}/{{ temporaryPrize.count }}</span>
            </div>
          </div>

          <div class="prize-item-actions">
            <div class="tooltip tooltip-left" :data-tip="isDrawing ? t('tooltip.temporaryLocked') : t('tooltip.edit')">
              <button class="prize-mini-btn" type="button" :disabled="isDrawing" @click.stop="addTemporaryPrize">
                <SvgIcon name="edit" size="11px" />
              </button>
            </div>
            <div class="tooltip tooltip-left" :data-tip="isDrawing ? t('tooltip.temporaryLocked') : t('tooltip.delete')">
              <button class="prize-mini-btn" type="button" :disabled="isDrawing" @click.stop="requestDelete">
                <SvgIcon name="delete" size="11px" />
              </button>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style lang="scss">
@use './prize-card';
</style>
