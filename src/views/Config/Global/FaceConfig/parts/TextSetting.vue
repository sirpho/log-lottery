<script setup lang='ts'>
import { ColorPicker } from 'vue3-colorpicker'
import { useI18n } from 'vue-i18n'
import SelectFont from '../components/SelectFont.vue'
import 'vue3-colorpicker/style.css'

const { t } = useI18n()
const languageList = defineModel<any[]>('languageList')
const topTitleValue = defineModel<string>('topTitleValue', { default: '' })
const titleColorValue = defineModel<string>('titleColorValue', { default: '#E4201F' })
const languageValue = defineModel<string>('languageValue', { default: 'zh-CN' })
const textSizeValue = defineModel<number>('textSizeValue')
const currentFontValue = defineModel<string>('currentFontValue', { default: '', type: String })
const currentTitleFontValue = defineModel<string>('currentTitleFontValue', { default: '', type: String })
const titleFontSyncGlobalValue = defineModel<boolean>('titleFontSyncGlobalValue')

// 标题默认颜色（与设计稿一致）
const DEFAULT_TITLE_COLOR = '#E4201F'
</script>

<template>
  <fieldset class="p-4 border text-setting fieldset bg-base-200 border-base-300 rounded-box w-xs pb-10">
    <legend class="fieldset-legend">
      {{ t('table.textSetting') }}
    </legend>
    <label class="w-full max-w-xs form-control">
      <div class="label">
        <span class="label-text">{{ t('table.title') }}</span>
      </div>
      <input
        v-model="topTitleValue" type="text" :placeholder="t('placeHolder.enterTitle')"
        class="w-full max-w-xs input input-bordered"
      >
    </label>
    <div class="w-full max-w-xs mt-3 form-control">
      <div class="label flex items-center justify-between">
        <span class="label-text">{{ t('table.titleColor') }}</span>
        <button class="link link-hover text-xs" type="button" @click="titleColorValue = DEFAULT_TITLE_COLOR">
          {{ t('button.resetDefault') }}
        </button>
      </div>
      <div class="flex items-center gap-3 title-color-row">
        <ColorPicker v-model="titleColorValue" v-model:pure-color="titleColorValue" />
        <span class="text-xs opacity-60">{{ titleColorValue }}</span>
      </div>
    </div>
    <label class="w-full max-w-xs form-control mt-3">
      <div class="label">
        <span class="label-text">{{ t('table.textSize') }}</span>
      </div>
      <input
        v-model="textSizeValue" type="number" placeholder="Type here"
        class="w-full max-w-xs input input-bordered"
      >
    </label>
    <label class="w-full max-w-xs form-control mt-3">
      <div class="label">
        <span class="label-text">{{ t('table.globalFont') }}</span>
      </div>
      <SelectFont v-model:selected-font="currentFontValue" />
    </label>
    <label class="flex flex-row w-full max-w-xs mt-5 gap-10 form-control">
      <div class="w-3/4">
        <div class="label">
          <span class="label-text">{{ t('table.titleFont') }}</span>
        </div>
        <SelectFont v-model:selected-font="currentTitleFontValue" :disabled="titleFontSyncGlobalValue" />
      </div>
      <div class="flex flex-col gap-4">
        <div class="label">
          <span class="label-text">{{ t('table.syncGlobalFont') }}</span>
        </div>
        <input type="checkbox" :checked="titleFontSyncGlobalValue" class="border-solid checkbox checkbox-secondary border" @change="titleFontSyncGlobalValue = !titleFontSyncGlobalValue">
      </div>
    </label>
  </fieldset>
</template>

<style scoped>
/* 色块描边：避免深色标题色在深色卡片上不可见 */
.title-color-row :deep(.vc-color-wrap) {
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 8px;
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}
</style>
