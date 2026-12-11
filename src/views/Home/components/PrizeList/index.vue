<script setup lang='ts'>
import { ref } from 'vue'
import OfficialPrizeList from './parts/OfficialPrizeList/index.vue'
import OperationButton from './parts/OperationButton.vue'
import TemporaryDialog from './parts/TemporaryDialog.vue'
import TemporaryList from './parts/TemporaryList.vue'
import { usePrizeList } from './usePrizeList'

// 正在抽奖时禁止编辑/新增临时奖（未抽奖或已抽完才可操作）
const props = withDefaults(defineProps<{ isDrawing?: boolean }>(), { isDrawing: false })

const temporaryPrizeRef = ref()
const {
    temporaryPrize,
    changePersonCount,
    selectPrize,
    localImageList,
    addTemporaryPrize,
    submitTemporaryPrize,
    submitData,
    deleteTemporaryPrize,
    temporaryWinnerCount,
    prizeShow,
    currentPrize,
    localPrizeList,
    isMobile,
    selectedPrize,
} = usePrizeList(temporaryPrizeRef, () => props.isDrawing)
</script>

<template>
  <div v-if="localPrizeList.length" class="flex h-full items-center overflow-hidden">
    <TemporaryDialog
      ref="temporaryPrizeRef"
      v-model:temporary-prize="temporaryPrize"
      v-model:selected-prize="selectedPrize"
      :change-person-count="changePersonCount"
      :select-prize="selectPrize"
      :local-image-list="localImageList"
      :add-temporary-prize="addTemporaryPrize"
      :submit-temporary-prize="submitTemporaryPrize"
      :submit-data="submitData"
    />
    <div class="h-full">
      <TemporaryList
        v-if="temporaryPrize.isShow"
        :temporary-prize="temporaryPrize"
        :temporary-winner-count="temporaryWinnerCount"
        :is-drawing="props.isDrawing"
        :add-temporary-prize="addTemporaryPrize"
        :delete-temporary-prize="deleteTemporaryPrize"
      />
      <OfficialPrizeList
        v-show="!temporaryPrize.isShow"
        v-model:prize-show="prizeShow"
        :temporary-prize-show="temporaryPrize.isShow"
        :local-prize-list="localPrizeList"
        :current-prize="currentPrize"
        :is-mobile="isMobile"
        :is-drawing="props.isDrawing"
        :add-temporary-prize="addTemporaryPrize"
      />
    </div>
    <OperationButton
      v-if="!temporaryPrize.isShow" v-model:prize-show="prizeShow"
      :is-drawing="props.isDrawing" :add-temporary-prize="addTemporaryPrize"
    />
  </div>
</template>

<style lang='scss' scoped>
@use "./index.scss";
</style>
