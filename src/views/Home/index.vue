<script setup lang="ts">
import { Dialog, DialogDescription, DialogPanel, DialogTitle } from '@headlessui/vue'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import backgroundImage from '@/assets/images/background.jpg'
import closeIcon from '@/assets/images/lottery/close.png'
import winBg from '@/assets/images/lottery/win-bg.png'
import useStore from '@/store'
import HeaderTitle from './components/HeaderTitle/index.vue'
import OptionButton from './components/OptionsButton/index.vue'
import PrizeList from './components/PrizeList/index.vue'
import { useViewModel } from './useViewModel'
import 'vue-toast-notification/dist/theme-sugar.css'

const viewModel = useViewModel()
const { setDefaultPersonList, visible, title, luckyTargets, luckyTargetsColumns, handleClose, tableData, currentStatus, showCount, countText, stopLottery, containerRef, startLottery, continueLottery, quitLottery, isInitialDone, titleFont, titleFontSyncGlobal } = viewModel
const globalConfig = useStore().globalConfig

const { t } = useI18n()
const { getTopTitle: topTitle, getTextColor: textColor, getTextSize: textSize } = storeToRefs(globalConfig)

// 名单分列：人多时按列排布，避免单列过长
const listStyle = computed(() => ({
    gridTemplateColumns: `repeat(${luckyTargetsColumns.value}, minmax(0, 1fr))`,
}))
</script>

<template>
  <div class="home-page">
    <img :src="backgroundImage" class="page-bg" alt="">

    <HeaderTitle
      :table-data="tableData"
      :text-size="textSize"
      :text-color="textColor"
      :top-title="topTitle"
      :set-default-person-list="setDefaultPersonList"
      :is-initial-done="isInitialDone"
      :title-font="titleFont"
      :title-font-sync-global="titleFontSyncGlobal"
    />

    <!-- 抽奖卡片舞台 -->
    <div class="lottery-stage">
      <div class="lottery-frame">
        <div id="container" ref="containerRef" class="three-canvas" />
        <transition name="count-pop">
          <div v-if="showCount" class="count-mask">
            <div :key="countText" class="count-num">
              {{ countText }}
            </div>
          </div>
        </transition>
      </div>
    </div>

    <OptionButton
      v-if="!visible"
      :current-status="currentStatus"
      :table-data="tableData"
      :start-lottery="startLottery"
      :stop-lottery="stopLottery"
      :continue-lottery="continueLottery"
      :quit-lottery="quitLottery"
    />

    <PrizeList class="prize-layer" />

    <!-- 层级需高于操作按钮（#menu 为 z-index:100），否则中奖弹框出现时按钮会盖在弹框之上 -->
    <Dialog :open="visible" class="relative z-[200]" @close="handleClose">
      <div class="win-backdrop" aria-hidden="true" />
      <div class="win-wrapper">
        <DialogPanel class="win-panel" :style="{ backgroundImage: `url(${winBg})` }">
          <button class="win-close" type="button" aria-label="close" @click="handleClose">
            <img :src="closeIcon" alt="">
          </button>

          <div class="win-head">
            <p class="win-head__label">
              {{ t('data.luckyPrize') }}
            </p>
            <DialogTitle class="win-head__title">
              {{ title || t('data.prizeName') }}
            </DialogTitle>
          </div>

          <div class="win-list" :class="{ 'is-dense': luckyTargets.length > 5 }" :style="listStyle">
            <DialogDescription
              v-for="(item, index) in luckyTargets"
              :key="item.uid"
              class="win-item"
              :style="{ animationDelay: `${Math.min(index, 24) * 45}ms` }"
            >
              {{ item.uid }} {{ item.name }}
            </DialogDescription>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  </div>
</template>

<style lang="scss" scoped>
.home-page {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.page-bg {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  user-select: none;
  pointer-events: none;
}

/* 抽奖舞台：与设计稿 1440x900 下的 796x373 保持一致比例 */
.lottery-stage {
  position: absolute;
  z-index: 2;
  left: 50%;
  top: 29.6vh;
  transform: translateX(-50%);
  width: min(796px, 62vw);
  height: min(373px, 41.5vh);
}

.lottery-frame {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  background: #F0EAD4;
  border: 1px solid rgba(205, 184, 145, 0.75);
  box-shadow:
    inset 0 2px 10px rgba(150, 110, 55, 0.18),
    inset 0 -2px 10px rgba(150, 110, 55, 0.1),
    0 14px 34px rgba(130, 80, 25, 0.12);
  animation: frame-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@keyframes frame-in {
  0% {
    opacity: 0;
    transform: translateY(14px) scale(0.985);
  }

  100% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.three-canvas {
  width: 100%;
  height: 100%;

  :deep(canvas) {
    display: block;
    width: 100% !important;
    height: 100% !important;
  }
}

/* 倒计时 */
.count-mask {
  position: absolute;
  inset: 0;
  z-index: 9;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(60, 10, 10, 0.28);
  backdrop-filter: blur(1.5px);
}

.count-num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 152px;
  height: 152px;
  border-radius: 50%;
  font-size: 96px;
  font-weight: 800;
  color: #FFFFFF;
  text-shadow: 0 4px 16px rgba(120, 0, 0, 0.55);
  background: radial-gradient(circle at 50% 40%, #E02526 0%, #B70500 70%, #8E0400 100%);
  border: 5px solid #FFD875;
  box-shadow:
    0 0 0 6px rgba(255, 216, 117, 0.22),
    0 16px 40px rgba(120, 0, 0, 0.45);
  animation: count-pop-in 0.42s cubic-bezier(0.22, 1.4, 0.4, 1) both;
}

.count-pop-enter-active,
.count-pop-leave-active {
  transition: opacity 0.2s ease;
}

.count-pop-enter-from,
.count-pop-leave-to {
  opacity: 0;
}

@keyframes count-pop-in {
  0% {
    transform: scale(0.6);
    opacity: 0;
  }

  60% {
    transform: scale(1.08);
    opacity: 1;
  }

  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.prize-layer {
  position: absolute;
  left: 0;
  top: calc(29.6vh + 16px);
  z-index: 20;
  max-height: 56vh;
}

/* ---------------- 中奖弹窗 ---------------- */
.win-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(20, 0, 0, 0.26);
  backdrop-filter: blur(2px);
}

.win-wrapper {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.win-panel {
  position: relative;
  width: min(1146px, 80vw);
  max-height: 88vh;
  aspect-ratio: 1146 / 641;
  display: flex;
  flex-direction: column;
  padding: 0 6%;
  border-radius: 18px;
  border: 3px solid #FFD875;
  background-color: #FDF6E4;
  background-repeat: no-repeat;
  background-position: center;
  background-size: 100% 100%;
  box-shadow:
    0 0 0 1px rgba(186, 0, 13, 0.35),
    0 24px 70px rgba(90, 0, 0, 0.45);
  animation: win-panel-in 0.42s cubic-bezier(0.22, 1.2, 0.4, 1) both;
  overflow: hidden;
}

@keyframes win-panel-in {
  0% {
    opacity: 0;
    transform: scale(0.9) translateY(18px);
  }

  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.win-close {
  position: absolute;
  top: 6.5%;
  right: 3.9%;
  z-index: 5;
  width: clamp(24px, 2.1vw, 32px);
  height: clamp(24px, 2.1vw, 32px);
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  opacity: 0.62;
  transition: opacity 0.25s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);

  img {
    display: block;
    width: 100%;
    height: 100%;
  }

  &:hover {
    opacity: 1;
    transform: rotate(90deg) scale(1.06);
  }

  &:active {
    transform: rotate(90deg) scale(0.96);
  }
}

.win-head {
  flex: none;
  padding-top: 8.1%;
  text-align: center;
  color: #BD0511;

  &__label {
    margin: 0;
    font-size: clamp(16px, 2.08vw, 30px);
    line-height: 1.15;
    letter-spacing: 1px;
    font-weight: 500;
  }

  &__title {
    margin: 8px 0 0;
    font-size: clamp(22px, 3.05vw, 44px);
    line-height: 1.15;
    font-weight: 800;
    letter-spacing: 1px;
  }
}

.win-list {
  flex: 1;
  min-height: 0;
  margin-top: 5.85%;
  display: grid;
  align-content: start;
  /* 行高按内容计算，避免人数超出弹窗高度时行被压成 0 高导致文字消失 */
  grid-auto-rows: min-content;
  column-gap: 2%;
  row-gap: 2.05em;
  overflow-y: auto;
  overflow-x: hidden;
  padding-bottom: 4%;
  font-size: clamp(14px, 1.7vw, 24px);
  color: #333333;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(186, 0, 13, 0.35);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }
}

.win-item {
  min-height: 1.15em;
  text-align: center;
  line-height: 1.15;
  letter-spacing: 1px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  animation: win-item-in 0.4s ease both;
}

/* 人数较多时收紧行距，尽量在一屏内看全 */
.win-list.is-dense {
  row-gap: 1.15em;
  font-size: clamp(13px, 1.5vw, 21px);
}

@keyframes win-item-in {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }

  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
