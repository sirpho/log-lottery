<script setup lang='ts'>
import type { IPersonConfig, IPrizeConfig } from '@/types/storeType'
import { Grip } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import { useI18n } from 'vue-i18n'
import CustomDialog from '@/components/Dialog/index.vue'
import { HoverTip } from '@/components/index'
import EditSeparateDialog from '@/components/NumberSeparate/EditSeparateDialog.vue'
import PageHeader from '@/components/PageHeader/index.vue'
import DesignatedPersonSelect from './DesignatedPersonSelect.vue'
import { usePrizeConfig } from './usePrizeConfig'

const {
    addPrize,
    resetDefault,
    requestDeleteAll,
    deleteAllPending,
    confirmDeleteAll,
    closeDeleteAll,
    requestDeletePrize,
    deleteTargetPrize,
    deleteTargetWinnerCount,
    confirmDeletePrize,
    closeDeletePrize,
    prizeList,
    currentPrize,
    selectedPrize,
    submitData,
    changePrizePerson,
    changePrizeStatus,
    cancelUsedPrize,
    cancelUsedWinnerCount,
    confirmCancelUsed,
    closeCancelUsed,
    selectPrize,
    localImageList,
    getAllPersonList,
    isDesignatedDisabled,
    handleDesignatedChange,
} = usePrizeConfig()
const { t } = useI18n()

// 取消「已抽取」的二次确认弹框
const cancelUsedDialogRef = ref()
watch(cancelUsedPrize, (prize) => {
    if (prize) {
        cancelUsedDialogRef.value?.showDialog()
    }
})
const cancelUsedDesc = computed(() => {
    const prize = cancelUsedPrize.value
    if (!prize) {
        return ''
    }
    const count = cancelUsedWinnerCount.value
    if (count > 0) {
        return t('dialog.dialogCancelPrizeUsed', { prize: prize.name, count })
    }

    return t('dialog.dialogCancelPrizeUsedEmpty')
})

// 删除奖项的二次确认弹框
const deletePrizeDialogRef = ref()
watch(deleteTargetPrize, (prize) => {
    if (prize) {
        deletePrizeDialogRef.value?.showDialog()
    }
})
const deletePrizeDesc = computed(() => {
    const prize = deleteTargetPrize.value
    if (!prize) {
        return ''
    }
    const count = deleteTargetWinnerCount.value
    if (count > 0) {
        return t('dialog.dialogDeletePrize', { prize: prize.name, count })
    }

    return t('dialog.dialogDeletePrizeEmpty', { prize: prize.name })
})

// 删除全部奖项的二次确认弹框
const deleteAllDialogRef = ref()
watch(deleteAllPending, (pending) => {
    if (pending) {
        deleteAllDialogRef.value?.showDialog()
    }
})

// 内定人员变更：先落库到奖项上，再交给 composable 校验（同奖项去重、跨奖项冲突、已中奖）
function changeDesignatedList(item: IPrizeConfig, value: IPersonConfig[]) {
    item.designatedList = value
    handleDesignatedChange(item)
}
</script>

<template>
  <div>
    <CustomDialog
      ref="cancelUsedDialogRef"
      :title="t('dialog.titleTip')"
      :desc="cancelUsedDesc"
      :cancel-func="closeCancelUsed"
      :submit-func="confirmCancelUsed"
    />
    <CustomDialog
      ref="deletePrizeDialogRef"
      :title="t('dialog.titleTip')"
      :desc="deletePrizeDesc"
      :cancel-func="closeDeletePrize"
      :submit-func="confirmDeletePrize"
    />
    <CustomDialog
      ref="deleteAllDialogRef"
      :title="t('dialog.titleTip')"
      :desc="t('dialog.dialogDeleteAllPrize')"
      :cancel-func="closeDeleteAll"
      :submit-func="confirmDeleteAll"
    />
    <PageHeader :title="t('viewTitle.prizeManagement')">
      <template #buttons>
        <div class="flex w-full gap-3">
          <button class="btn btn-info btn-sm" @click="addPrize">
            {{ t('button.add') }}
          </button>
          <button class="btn btn-info btn-sm" @click="resetDefault">
            {{ t('button.resetDefault') }}
          </button>
          <button class="btn btn-error btn-sm" @click="requestDeleteAll">
            {{ t('button.allDelete') }}
          </button>
        </div>
      </template>
      <template #alerts>
        <div role="alert" class="w-full my-4 alert alert-info">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="w-6 h-6 stroke-current shrink-0">
            <path
              stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>{{ t('dialog.tipResetPrize') }}</span>
        </div>
      </template>
    </PageHeader>
    <VueDraggable
      v-model="prizeList"
      :animation="150"
      handle=".handle"
      class="p-0 m-0"
    >
      <div
        v-for="item in prizeList" :key="item.id" class="flex items-center justify-center gap-10 py-5"
        :class="currentPrize.id === item.id ? 'border border-dotted rounded-xl' : null"
      >
        <label class="flex items-center justify-center max-w-xs px-2 handle form-control">
          <Grip class="w-10 h-10 cursor-move handle" />
        </label>
        <label class="w-1/2 max-w-xs form-control">
          <div class="label">
            <span class="label-text">{{ t('table.prizeName') }}</span>
          </div>
          <input
            v-model="item.name" type="text" :placeholder="t('placeHolder.name')"
            class="w-full max-w-xs input-sm input input-bordered"
          >
        </label>
        <label class="flex items-center w-1/2 max-w-xs gap-2 form-control">
          <div class="label">
            <span class="label-text">{{ t('table.fullParticipation') }}</span>
          </div>
          <input
            type="checkbox" :checked="item.isAll" class="border-solid checkbox checkbox-secondary border"
            @change="item.isAll = !item.isAll"
          >
        </label>
        <label class="w-1/2 max-w-2xl form-control">
          <div class="label">
            <span class="label-text">{{ t('table.numberParticipants') }}</span>
          </div>
          <input
            v-model="item.count" type="number" :placeholder="t('placeHolder.winnerCount')" class="w-full max-w-xs p-0 m-0 input-sm input input-bordered"
            @change="changePrizePerson(item)"
          >
          <div class="tooltip tooltip-bottom w-full" :data-tip="`${t('table.isDone') + item.isUsedCount}/${item.count}`">
            <progress class="progress w-full" :value="item.isUsedCount" :max="item.count" />
          </div>
        </label>
        <label class="flex items-center w-1/2 max-w-xs gap-2 form-control">
          <div class="label">
            <span class="label-text">{{ t('table.isDone') }}</span>
          </div>
          <input
            type="checkbox" :checked="item.isUsed" class="border-solid checkbox checkbox-secondary border"
            @click.prevent="changePrizeStatus(item)"
          >
        </label>
        <label class="w-full max-w-xs form-control">
          <div class="label">
            <span class="label-text">{{ t('table.image') }}</span>
          </div>
          <select v-model="item.picture" class="truncate select select-warning select-sm">
            <option v-if="item.picture.id" :value="{ id: '', name: '', url: '' }">❌</option>
            <option disabled selected>{{ t('table.selectPicture') }}</option>
            <option v-for="picItem in localImageList" :key="picItem.id" :title="picItem.name" class="w-full max-w-full" :value="picItem">
              <span class="truncate w-option-xs">{{ picItem.name }}</span>
            </option>
          </select>
        </label>
        <label v-if="item.separateCount" class="w-full max-w-xs form-control">
          <div class="label">
            <span class="label-text">{{ t('table.onceNumber') }}</span>
            <HoverTip
              :tip="t('tooltip.onceNumberMax')"
            />
          </div>

          <div class="flex justify-start w-full h-full" @click="selectPrize(item)">
            <ul
              v-if="item.separateCount.countList.length"
              class="flex flex-wrap w-full h-full gap-1 p-0 pt-1 m-0 cursor-pointer"
            >
              <li
                v-for="se in item.separateCount.countList"
                :key="se.id" class="relative flex items-center justify-center w-8 h-8 bg-slate-600/60 separated"
              >
                <div
                  class="flex items-center justify-center w-full h-full tooltip"
                  :data-tip="`${t('tooltip.doneCount') + se.isUsedCount}/${se.count}`"
                >
                  <div
                    class="absolute left-0 z-50 h-full bg-blue-300/80"
                    :style="`width:${se.isUsedCount * 100 / se.count}%`"
                  />
                  <span>{{ se.count }}</span>
                </div>
              </li>
            </ul>
            <button v-else class="btn btn-secondary btn-xs">{{ t('button.setting') }}</button>
          </div>
        </label>
        <label class="w-full max-w-xs form-control">
          <div class="label">
            <span class="label-text">{{ t('table.designatedPerson') }}</span>
          </div>
          <DesignatedPersonSelect
            :model-value="item.designatedList || []"
            :persons="getAllPersonList"
            :is-person-disabled="(person: IPersonConfig) => isDesignatedDisabled(item, person)"
            @update:model-value="(value: IPersonConfig[]) => changeDesignatedList(item, value)"
          />
        </label>
        <label class="w-full max-w-xs form-control">
          <div class="label">
            <span class="label-text">{{ t('table.operation') }}</span>
          </div>
          <div class="flex gap-2">
            <button class="btn btn-error btn-xs" @click="requestDeletePrize(item)">{{ t('button.delete') }}</button>
          </div>
        </label>
      </div>
    </VueDraggable>
    <EditSeparateDialog
      :total-number="selectedPrize?.count" :separated-number="selectedPrize?.separateCount.countList"
      @submit-data="submitData"
    />
  </div>
</template>

<style lang='scss' scoped></style>
