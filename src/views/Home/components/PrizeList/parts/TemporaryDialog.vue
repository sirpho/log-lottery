<script setup lang='ts'>
import type { IImage, IPrizeConfig } from '@/types/storeType'
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

defineProps<{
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
defineExpose({
    showDialog,
    closed,
})
</script>

<template>
  <EditSeparateDialog
    :total-number="selectedPrize?.count" :separated-number="selectedPrize?.separateCount.countList"
    @submit-data="submitData"
  />
  <dialog id="my_modal_1" ref="dialogRef" class="border-none modal">
    <div class="modal-box max-w-md">
      <h3 class="text-lg font-bold">
        {{ t('dialog.titleTemporary') }}
      </h3>
      <div class="flex flex-col gap-4 pt-4">
        <div class="flex items-center gap-3">
          <span class="w-28 shrink-0 text-sm leading-tight text-right">{{ t('table.prizeName') }}</span>
          <input
            v-model="temporaryPrize.name" type="text" :placeholder="t('placeHolder.name')"
            class="w-full input-sm input input-bordered"
          >
        </div>
        <div class="flex items-center gap-3">
          <span class="w-28 shrink-0 text-sm leading-tight text-right">{{ t('table.fullParticipation') }}</span>
          <input
            v-model="temporaryPrize.isAll" type="checkbox"
            class="border-solid checkbox checkbox-secondary checkbox-sm border"
          >
        </div>
        <div class="flex items-center gap-3">
          <span class="w-28 shrink-0 text-sm leading-tight text-right">{{ t('table.setLuckyNumber') }}</span>
          <input
            v-model="temporaryPrize.count" type="number" :placeholder="t('placeHolder.winnerCount')"
            class="w-full input-sm input input-bordered"
            @change="changePersonCount"
          >
        </div>
        <div class="flex items-center gap-3">
          <span class="w-28 shrink-0 text-sm leading-tight text-right">{{ t('table.luckyPeopleNumber') }}</span>
          <input
            v-model="temporaryPrize.isUsedCount" disabled type="number" :placeholder="t('placeHolder.winnerCount')"
            class="w-full input-sm input input-bordered"
          >
        </div>
        <div v-if="temporaryPrize.separateCount" class="flex items-center gap-3">
          <span class="w-28 shrink-0 text-sm leading-tight text-right">{{ t('table.onceNumber') }}</span>
          <div class="flex-1 min-w-0" @click="selectPrize(temporaryPrize)">
            <ul
              v-if="temporaryPrize.separateCount.countList.length"
              class="flex flex-wrap gap-1 p-0 m-0 cursor-pointer"
            >
              <li
                v-for="se in temporaryPrize.separateCount.countList"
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
        </div>
        <div class="flex items-center gap-3">
          <span class="w-28 shrink-0 text-sm leading-tight text-right">{{ t('table.image') }}</span>
          <select v-model="temporaryPrize.picture" class="w-full select select-warning select-sm">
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
      <div class="modal-action">
        <form method="dialog" class="flex gap-3">
          <button class="btn btn-primary btn-sm" @click="submitTemporaryPrize">
            {{ t('button.confirm') }}
          </button>
          <button class="btn btn-sm">
            {{ t('button.cancel') }}
          </button>
        </form>
      </div>
    </div>
  </dialog>
</template>

<style scoped>

</style>
