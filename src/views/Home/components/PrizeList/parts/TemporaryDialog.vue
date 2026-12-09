<script setup lang='ts'>
import type { IImage, IPrizeConfig } from '@/types/storeType'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{
    changePersonCount: () => void
    selectPrize: (prize: IPrizeConfig) => void
    localImageList: IImage[]
    submitTemporaryPrize: () => void
    addTemporaryPrize: () => void
    submitData: (separatedNumber: any) => void
}>()
const { t } = useI18n()
const dialogRef = ref<HTMLDialogElement | null>(null)
const temporaryPrize = defineModel<IPrizeConfig>('temporaryPrize', { required: true })
const selectedPrize = defineModel<IPrizeConfig | null>('selectedPrize', { required: true })

function showDialog() {
    dialogRef.value?.showModal()
}
function closeDialog() {
    dialogRef.value?.close()
}
function handleConfirm() {
    // 信息不完整时父级会给出提示，此时不关闭弹框
    props.submitTemporaryPrize()
    if (temporaryPrize.value.name && temporaryPrize.value.count) {
        closeDialog()
    }
}
defineExpose({
    showDialog,
})
</script>

<template>
  <EditSeparateDialog
    :total-number="selectedPrize?.count" :separated-number="selectedPrize?.separateCount.countList"
    @submit-data="submitData"
  />
  <dialog ref="dialogRef" class="temp-modal modal">
    <div class="temp-dialog">
      <header class="temp-dialog__head">
        <h3 class="temp-dialog__title">
          {{ t('dialog.titleTemporary') }}
        </h3>
        <button class="temp-dialog__close" type="button" aria-label="close" @click="closeDialog">
          ×
        </button>
      </header>

      <div class="temp-dialog__body">
        <div class="temp-field">
          <span class="temp-field__label">{{ t('table.prizeName') }}</span>
          <input
            v-model="temporaryPrize.name" type="text" :placeholder="t('placeHolder.name')"
            class="temp-input"
          >
        </div>
        <div class="temp-field">
          <span class="temp-field__label">{{ t('table.fullParticipation') }}</span>
          <label class="temp-switch">
            <input v-model="temporaryPrize.isAll" type="checkbox" class="temp-switch__input">
            <span class="temp-switch__track"><span class="temp-switch__dot" /></span>
          </label>
        </div>
        <div class="temp-field">
          <span class="temp-field__label">{{ t('table.setLuckyNumber') }}</span>
          <input
            v-model="temporaryPrize.count" type="number" :placeholder="t('placeHolder.winnerCount')"
            class="temp-input" @change="changePersonCount"
          >
        </div>
        <div class="temp-field">
          <span class="temp-field__label">{{ t('table.luckyPeopleNumber') }}</span>
          <input
            v-model="temporaryPrize.isUsedCount" disabled type="number" :placeholder="t('placeHolder.winnerCount')"
            class="temp-input"
          >
        </div>
        <div v-if="temporaryPrize.separateCount" class="temp-field">
          <span class="temp-field__label">{{ t('table.onceNumber') }}</span>
          <div class="temp-field__control" @click="selectPrize(temporaryPrize)">
            <ul v-if="temporaryPrize.separateCount.countList.length" class="temp-chips">
              <li
                v-for="se in temporaryPrize.separateCount.countList"
                :key="se.id" class="temp-chip tooltip"
                :data-tip="`${t('tooltip.doneCount') + se.isUsedCount}/${se.count}`"
              >
                <div class="temp-chip__bar" :style="{ width: `${se.isUsedCount * 100 / se.count}%` }" />
                <span class="temp-chip__text">{{ se.count }}</span>
              </li>
            </ul>
            <button v-else class="temp-btn temp-btn--ghost temp-btn--sm" type="button" @click.stop="selectPrize(temporaryPrize)">
              {{ t('button.setting') }}
            </button>
          </div>
        </div>
        <div class="temp-field">
          <span class="temp-field__label">{{ t('table.image') }}</span>
          <select v-model="temporaryPrize.picture" class="temp-input temp-select">
            <option v-if="temporaryPrize.picture.id" :value="{ id: '', name: '', url: '' }">
              ❌
            </option>
            <option disabled selected>
              {{ t('table.selectPicture') }}
            </option>
            <option v-for="picItem in localImageList" :key="picItem.id" class="w-auto" :value="picItem">
              {{ picItem.name }}
            </option>
          </select>
        </div>
      </div>

      <footer class="temp-dialog__foot">
        <button class="temp-btn temp-btn--ghost" type="button" @click="closeDialog">
          {{ t('button.cancel') }}
        </button>
        <button class="temp-btn temp-btn--primary" type="button" @click="handleConfirm">
          {{ t('button.confirm') }}
        </button>
      </footer>
    </div>
  </dialog>
</template>

<style lang="scss">
/* 临时抽奖弹框：对齐首页新春红金风格 */
.temp-modal {
    background: transparent;

    &::backdrop {
        background: rgba(30, 0, 0, 0.35);
        backdrop-filter: blur(2px);
    }
}

.temp-dialog {
    width: min(520px, 92vw);
    padding: 20px 24px 18px;
    border-radius: 18px;
    border: 2px solid #E6C68C;
    background: linear-gradient(180deg, #FFFDF5 0%, #FFF6E3 100%);
    color: #3B2A1E;
    box-shadow:
        0 0 0 1px rgba(186, 0, 13, 0.14),
        inset 0 1px 0 #FFFFFF,
        0 24px 60px rgba(90, 0, 0, 0.36);
    animation: temp-dialog-in 0.28s cubic-bezier(0.22, 1.2, 0.4, 1) both;
}

@keyframes temp-dialog-in {
    0% {
        opacity: 0;
        transform: translateY(12px) scale(0.96);
    }

    100% {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

.temp-dialog__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 12px;
    margin-bottom: 16px;
    border-bottom: 1px solid rgba(230, 198, 140, 0.8);
}

.temp-dialog__title {
    margin: 0;
    font-size: 18px;
    font-weight: 800;
    letter-spacing: 1px;
    color: #BD0511;
}

.temp-dialog__close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    padding: 0 0 2px;
    font-size: 18px;
    line-height: 1;
    color: #A9703F;
    background: #FFFDF7;
    border: 1px solid rgba(217, 174, 106, 0.9);
    border-radius: 50%;
    cursor: pointer;
    transition: transform 0.2s ease, color 0.2s ease, border-color 0.2s ease;

    &:hover {
        color: #B00810;
        border-color: #D9111B;
        transform: rotate(90deg);
    }
}

.temp-dialog__body {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.temp-field {
    display: flex;
    align-items: center;
    gap: 12px;
}

.temp-field__label {
    flex: none;
    /* 文案不换行：按最长标签「设置中奖人数」留够宽度 */
    width: 124px;
    text-align: right;
    font-size: 13px;
    line-height: 1.3;
    white-space: nowrap;
    color: #8A5A2B;
}

.temp-field__control {
    flex: 1;
    min-width: 0;
    cursor: pointer;
}

.temp-input {
    flex: 1;
    min-width: 0;
    height: 34px;
    padding: 0 10px;
    font-size: 13px;
    color: #3B2A1E;
    background: #FFFFFF;
    border: 1px solid rgba(217, 174, 106, 0.9);
    border-radius: 10px;
    outline: none;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &::placeholder {
        color: #C0A98C;
    }

    &:focus {
        border-color: #D9111B;
        box-shadow: 0 0 0 3px rgba(217, 17, 27, 0.12);
    }

    &:disabled {
        color: #A9703F;
        background: #F8EEDF;
        cursor: not-allowed;
    }
}

.temp-select {
    padding-right: 6px;
    cursor: pointer;
}

/* 复选框开关 */
.temp-switch {
    position: relative;
    display: inline-flex;
    cursor: pointer;

    &__input {
        position: absolute;
        inset: 0;
        opacity: 0;
        cursor: pointer;
    }

    &__track {
        display: inline-block;
        width: 40px;
        height: 22px;
        border-radius: 999px;
        background: #EADCC8;
        border: 1px solid rgba(217, 174, 106, 0.9);
        transition: background 0.24s ease, border-color 0.24s ease;
    }

    &__dot {
        display: block;
        width: 16px;
        height: 16px;
        margin: 2px;
        border-radius: 50%;
        background: #FFFFFF;
        box-shadow: 0 1px 3px rgba(140, 80, 30, 0.35);
        transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }

    &__input:checked + &__track {
        background: linear-gradient(180deg, #E02526, #B70500);
        border-color: #C9A05C;
    }

    &__input:checked + &__track &__dot {
        transform: translateX(18px);
    }
}

/* 分批小格 */
.temp-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.temp-chip {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 34px;
    height: 26px;
    overflow: hidden;
    font-size: 12px;
    color: #8A5A2B;
    background: #FFFDF7;
    border: 1px solid rgba(217, 174, 106, 0.9);
    border-radius: 8px;
}

.temp-chip__bar {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    background: rgba(245, 178, 78, 0.45);
}

.temp-chip__text {
    position: relative;
    z-index: 1;
    font-weight: 600;
}

/* 底部按钮 */
.temp-dialog__foot {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 18px;
}

.temp-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 88px;
    height: 36px;
    padding: 0 20px;
    font-size: 14px;
    font-weight: 700;
    letter-spacing: 1px;
    border-radius: 999px;
    cursor: pointer;
    outline: none;
    transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, filter 0.22s ease;

    &:hover {
        transform: translateY(-2px);
    }

    &:active {
        transform: translateY(0) scale(0.98);
    }

    &--primary {
        color: #FFF5DC;
        border: 1.5px solid #FFD875;
        background: linear-gradient(180deg, #E02526 0%, #C00508 55%, #A8030A 100%);
        text-shadow: 0 1px 3px rgba(120, 0, 0, 0.4);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.32), 0 8px 20px rgba(150, 20, 20, 0.28);

        &:hover {
            filter: brightness(1.05);
            box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.36), 0 12px 26px rgba(200, 30, 30, 0.36);
        }
    }

    &--ghost {
        color: #B00810;
        border: 1.5px solid rgba(217, 174, 106, 0.95);
        background: linear-gradient(180deg, #FFFEF8, #FBF0DC);
        box-shadow: inset 0 1px 0 #FFFFFF, 0 6px 16px rgba(150, 90, 30, 0.16);

        &:hover {
            color: #8E060C;
            box-shadow: inset 0 1px 0 #FFFFFF, 0 10px 22px rgba(150, 90, 30, 0.24);
        }
    }

    &--sm {
        min-width: 0;
        height: 28px;
        padding: 0 14px;
        font-size: 12px;
    }
}
</style>
