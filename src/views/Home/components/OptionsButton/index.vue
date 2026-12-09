<script setup lang='ts'>
import { toRefs } from 'vue'
import btnCream from '@/assets/images/lottery/btn-cream.png'
import btnRed from '@/assets/images/lottery/btn-red.png'
import { LotteryStatus } from '@/views/Home/type'

interface Props {
    currentStatus: LotteryStatus
    tableData: any[]
    /** 停止倒计时（3-2-1）中：按钮置为不可点击，等本轮抽完才可再操作 */
    isStopping?: boolean
    startLottery: () => void
    stopLottery: () => void
    continueLottery: () => void
    quitLottery: () => void
}
const props = defineProps<Props>()

const { currentStatus, isStopping, startLottery, stopLottery, continueLottery, quitLottery } = toRefs(props)
</script>

<template>
  <div id="menu">
    <transition name="lottery-btn" mode="out-in">
      <!-- 待抽奖：开始抽奖 -->
      <div v-if="currentStatus === LotteryStatus.ready" key="ready" class="lottery-btn-group">
        <button
          class="lottery-btn lottery-btn--primary"
          type="button"
          :style="{ backgroundImage: `url(${btnRed})` }"
          @click="startLottery"
        >
          <span class="lottery-btn__text">开始抽奖</span>
        </button>
      </div>

      <!-- 抽奖中：点击停止 -->
      <div v-else-if="currentStatus === LotteryStatus.running" key="running" class="lottery-btn-group">
        <button
          class="lottery-btn lottery-btn--ghost is-running"
          :class="{ 'is-locked': isStopping }"
          type="button"
          :disabled="isStopping"
          :style="{ backgroundImage: `url(${btnCream})` }"
          @click="stopLottery"
        >
          <span class="lottery-btn__text">{{ isStopping ? '抽取中…' : '抽取幸运儿' }}</span>
        </button>
      </div>

      <!-- 抽奖结束：继续 / 取消 -->
      <div v-else-if="currentStatus === LotteryStatus.end" key="end" class="lottery-btn-group">
        <button
          class="lottery-btn lottery-btn--primary"
          type="button"
          :style="{ backgroundImage: `url(${btnRed})` }"
          @click="continueLottery"
        >
          <span class="lottery-btn__text">继续</span>
        </button>
        <button
          class="lottery-btn lottery-btn--ghost"
          type="button"
          :style="{ backgroundImage: `url(${btnCream})` }"
          @click="quitLottery"
        >
          <span class="lottery-btn__text">取消</span>
        </button>
      </div>
    </transition>
  </div>
</template>

<style scoped lang="scss">
@use './index.scss';
</style>
