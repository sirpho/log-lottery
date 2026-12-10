<script setup lang="ts">
import type { IPersonConfig } from '@/types/storeType'
import { Check, ChevronDown } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

/**
 * 内定人员多选控件
 *
 * 原来用的是原生 `<select multiple size="1">`：Chrome 会渲染成带「选择了 N 项」的
 * 自定义下拉（appearance: base-select），但 Firefox/Safari 会退化成只有一行高的列表框，
 * 没有箭头、没有已选提示，基本没法用。这里改成自绘的弹出式多选，各浏览器表现一致，
 * 顺带支持姓名/工号搜索（人员多时可用）。
 */
const props = defineProps<{
    modelValue: IPersonConfig[]
    persons: IPersonConfig[]
    /** 该人员是否不可被选（其它奖项已内定 / 已中奖） */
    isPersonDisabled: (person: IPersonConfig) => boolean
}>()

const emit = defineEmits<{
    'update:modelValue': [value: IPersonConfig[]]
}>()

const { t } = useI18n()
const open = ref(false)
const keyword = ref('')
// 一次性渲染太多选项会卡（人员可能上千），超出部分靠搜索缩小范围
const MAX_RENDER = 200

const selectedIds = computed(() => new Set((props.modelValue || []).map(person => String(person.id))))

const filteredPersons = computed(() => {
    const kw = keyword.value.trim().toLowerCase()
    if (!kw) {
        return props.persons
    }

    return props.persons.filter(person => `${person.name || ''}${person.uid || ''}`.toLowerCase().includes(kw))
})

const visiblePersons = computed(() => filteredPersons.value.slice(0, MAX_RENDER))
const selectedCount = computed(() => (props.modelValue || []).length)

const summary = computed(() => {
    const list = props.modelValue || []
    if (!list.length) {
        return ''
    }
    // 选得少直接显示姓名，多了只显示人数，避免把输入框撑开
    if (list.length <= 2) {
        return list.map(person => person.name).join('、')
    }

    return t('table.designatedSelected', { count: list.length })
})

function isSelected(person: IPersonConfig) {
    return selectedIds.value.has(String(person.id))
}

function isLocked(person: IPersonConfig) {
    // 已选中的人永远可以取消（即使它已被别的奖项内定，也要能删掉）
    return !isSelected(person) && props.isPersonDisabled(person)
}

function disabledReason(person: IPersonConfig) {
    return person.isWin ? t('table.designatedWon') : t('table.designatedLocked')
}

function togglePerson(person: IPersonConfig) {
    if (isLocked(person)) {
        return
    }
    const id = String(person.id)
    const next = [...(props.modelValue || [])]
    const index = next.findIndex(item => String(item.id) === id)
    if (index > -1) {
        next.splice(index, 1)
    }
    else {
        next.push(person)
    }
    emit('update:modelValue', next)
}

function clearAll() {
    emit('update:modelValue', [])
}

// 关闭后清空搜索词，下次打开是完整列表
watch(open, (value) => {
    if (!value) {
        keyword.value = ''
    }
})
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <button
        type="button"
        class="flex h-8 w-full items-center justify-between gap-2 rounded-field border border-warning/60 bg-base-100 px-3 text-sm text-base-content transition-colors hover:border-warning"
      >
        <span class="truncate" :class="summary ? '' : 'opacity-60'">
          {{ summary || t('table.designatedPlaceholder') }}
        </span>
        <ChevronDown class="size-4 shrink-0 opacity-70" />
      </button>
    </PopoverTrigger>

    <PopoverContent align="start" class="w-72 border-base-300 bg-base-100 p-2 text-base-content shadow-xl">
      <div class="flex flex-col gap-2">
        <input
          v-model="keyword" type="text" class="input input-sm w-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
          :placeholder="t('table.designatedSearch')" @keydown.stop
        >

        <ul class="m-0 max-h-60 list-none overflow-y-auto p-0">
          <li v-for="person in visiblePersons" :key="person.id">
            <button
              type="button"
              class="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-base-200 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent"
              :disabled="isLocked(person)" @click="togglePerson(person)"
            >
              <span
                class="flex size-4 shrink-0 items-center justify-center rounded border"
                :class="isSelected(person) ? 'border-primary bg-primary text-primary-content' : 'border-base-content/30'"
              >
                <Check v-if="isSelected(person)" class="size-3" />
              </span>
              <span class="truncate">{{ person.name }}</span>
              <span v-if="isLocked(person)" class="ml-auto shrink-0 text-xs opacity-60">{{ disabledReason(person) }}</span>
              <span v-else class="ml-auto shrink-0 text-xs opacity-40">{{ person.uid }}</span>
            </button>
          </li>
          <li v-if="!visiblePersons.length" class="px-2 py-4 text-center text-xs opacity-60">
            {{ t('table.designatedEmpty') }}
          </li>
        </ul>

        <p v-if="filteredPersons.length > MAX_RENDER" class="m-0 text-xs opacity-60">
          {{ t('table.designatedLimit', { count: MAX_RENDER }) }}
        </p>

        <div class="flex items-center justify-between border-t border-base-content/10 pt-2 text-xs">
          <span class="opacity-70">{{ t('table.designatedSelected', { count: selectedCount }) }}</span>
          <button type="button" class="btn btn-ghost btn-xs" :disabled="!selectedCount" @click="clearAll">
            {{ t('table.designatedClear') }}
          </button>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
