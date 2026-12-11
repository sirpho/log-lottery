<script setup lang='ts'>
import type { IPrizeConfig } from '@/types/storeType'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toast-notification'
import defaultPrizeImage from '@/assets/images/龙.png'
import i18n from '@/locales/i18n'
import useStore from '@/store'
import { useGsap } from './useGsap'

const props = defineProps<{
    isMobile: boolean
    localPrizeList: IPrizeConfig[]
    currentPrize: IPrizeConfig
    temporaryPrizeShow: boolean
    /** 是否正在抽奖：抽奖中不允许切换当前奖项 */
    isDrawing?: boolean
    addTemporaryPrize: () => void
}>()

const prizeShow = defineModel<boolean>('prizeShow')
const scrollContainerRef = ref<any>(null)
const ulContainerRef = ref<any>(null)
const isScroll = ref(false)
const liRefs = ref([])

const { t } = useI18n()
const toast = useToast()
const prizeConfig = useStore().prizeConfig

const {
    showUpButton,
    showDownButton,
    handleScroll,
} = useGsap(scrollContainerRef, liRefs, isScroll, prizeShow, props.temporaryPrizeShow)

// 获取ulContainerRef的高度
function getUlContainerHeight() {
    if (ulContainerRef.value) {
        return ulContainerRef.value.offsetHeight
    }
    return 0
}
// 获取scrollContainerRef的高度
function getScrollContainerHeight() {
    if (scrollContainerRef.value) {
        return scrollContainerRef.value.offsetHeight
    }
    return 0
}

function getIsScroll() {
    const ulHeight = getUlContainerHeight()
    const scrollHeight = getScrollContainerHeight()
    if (ulHeight > scrollHeight + 20) {
        isScroll.value = true
    }
    else {
        isScroll.value = false
        if (scrollContainerRef.value) {
            scrollContainerRef.value.style.height = `${ulHeight}px`
        }
    }
}

// 徽标文案：已抽满 -> 已满；当前奖项 -> 当前；其余 -> 待抽
function getBadge(item: IPrizeConfig) {
    if (item.isUsed || item.isUsedCount >= item.count) {
        return { type: 'full', text: t('data.prizeFull') }
    }
    if (props.currentPrize?.id === item.id) {
        return { type: 'current', text: t('data.prizeCurrent') }
    }
    return { type: 'waiting', text: t('data.prizeWaiting') }
}

// 进度百分比
function getPercent(item: IPrizeConfig) {
    if (!item.count) {
        return 0
    }
    return Math.min(100, Math.round((item.isUsedCount / item.count) * 100))
}

const isCurrent = (item: IPrizeConfig) => props.currentPrize?.id === item.id

// 抽奖进行中：除当前奖项外的卡片不允许切换（置灰 + 不可点提示）
const isSwitchLocked = (item: IPrizeConfig) => Boolean(props.isDrawing) && !isCurrent(item)

// 点击切换当前抽取奖项（已抽满的奖项、抽奖进行中的奖项不可切换）
function handleSelectPrize(item: IPrizeConfig) {
    if (item.isUsed || item.isUsedCount >= item.count) {
        return
    }
    if (isCurrent(item)) {
        return
    }
    // 抽奖进行中禁止切换奖项，否则会打乱本轮抽奖的奖项与人员池
    if (props.isDrawing) {
        toast.open({
            message: i18n.global.t('error.prizeSwitchLocked'),
            type: 'warning',
            position: 'top-right',
            duration: 3000,
        })

        return
    }
    prizeConfig.setCurrentPrize(item)
}

const totalCount = computed(() => props.localPrizeList.filter(item => item.isShow).length)

watch([prizeShow, () => props.temporaryPrizeShow, totalCount], (val) => {
    if (!val[0]) {
        return
    }
    setTimeout(() => {
        getIsScroll()
    }, 0)
}, { immediate: true })
</script>

<template>
  <transition name="prize-list" class="h-full" :appear="true">
    <div v-show="prizeShow && !isMobile && !temporaryPrizeShow" class="prize-panel-wrap">
      <div class="prize-panel">
        <!-- 顶部滚动按钮 -->
        <div v-if="isScroll" class="prize-scroll-btn prize-scroll-btn--up">
          <button v-show="showUpButton" class="prize-round-btn" type="button" @click="handleScroll(-150)">
            <SvgIcon name="chevron-up" size="18px" />
          </button>
        </div>

        <div ref="scrollContainerRef" class="prize-scroll">
          <ul ref="ulContainerRef" class="prize-ul">
            <li
              v-for="item in localPrizeList"
              v-show="item.isShow"
              ref="liRefs"
              :key="item.id"
              class="prize-item"
              :class="{
                'is-current': isCurrent(item),
                'is-used': item.isUsed || item.isUsedCount >= item.count,
                'is-locked': isSwitchLocked(item),
              }"
              :title="isSwitchLocked(item) ? t('tooltip.prizeSwitchLocked') : ''"
              @click="handleSelectPrize(item)"
            >
              <figure class="prize-thumb">
                <ImageSync v-if="item.picture.url" :img-item="item.picture" />
                <img v-else :src="defaultPrizeImage" alt="Prize">
              </figure>

              <div class="prize-info">
                <div class="prize-head">
                  <span class="prize-name" :title="item.name">{{ item.name }}</span>
                  <span class="prize-badge" :class="`prize-badge--${getBadge(item).type}`">
                    {{ getBadge(item).text }}
                  </span>
                </div>
                <div class="prize-progress">
                  <div class="prize-progress__fill" :style="{ width: `${getPercent(item)}%` }" />
                  <span class="prize-progress__text">{{ item.isUsedCount }}/{{ item.count }}</span>
                </div>
              </div>
            </li>
          </ul>
        </div>

        <!-- 底部滚动按钮 -->
        <div v-if="isScroll" class="prize-scroll-btn prize-scroll-btn--down">
          <button v-show="showDownButton" class="prize-round-btn" type="button" @click="handleScroll(150)">
            <SvgIcon name="chevron-down" size="18px" />
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<style lang="scss">
@use "../prize-card";
</style>
