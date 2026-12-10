import type { IPrizeConfig } from '@/types/storeType'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref } from 'vue'
import { useToast } from 'vue-toast-notification'
import i18n from '@/locales/i18n'

import useStore from '@/store'

/**
 * @param temporaryPrizeRef 临时奖弹框实例
 * @param isDrawing 是否正在抽奖：抽奖中不允许编辑/新增临时奖（未抽奖、抽完奖才可操作）
 */
export function usePrizeList(temporaryPrizeRef: any, isDrawing?: () => boolean) {
    const toast = useToast()
    const prizeConfig = useStore().prizeConfig
    const personConfig = useStore().personConfig
    const globalConfig = useStore().globalConfig
    const system = useStore().system
    const {
        getPrizeConfig: localPrizeList,
        getCurrentPrize: currentPrize,
        getTemporaryPrize: temporaryPrize,
    } = storeToRefs(prizeConfig)
    const {
        getIsShowPrizeList: isShowPrizeList,
        getImageList: localImageList,
    }
        = storeToRefs(globalConfig)
    const { getIsMobile: isMobile } = storeToRefs(system)

    const selectedPrize = ref<IPrizeConfig | null>(null)
    const prizeShow = ref(structuredClone(isShowPrizeList.value))

    function addTemporaryPrize() {
        // 抽奖进行中禁止打开临时奖弹框（编辑与新增是同一个入口）
        if (isDrawing?.()) {
            toast.open({
                message: i18n.global.t('error.temporaryPrizeLocked'),
                type: 'warning',
                position: 'top-right',
                duration: 3000,
            })

            return
        }
        temporaryPrizeRef.value.showDialog()
    }

    // 临时奖项当前的中奖人数（删除时提示，确认后一并清空）
    const temporaryWinnerCount = computed(() => {
        const prizeId = temporaryPrize.value?.id
        if (!prizeId) {
            return 0
        }
        const targetId = String(prizeId)

        return personConfig.getAllPersonList.filter(person =>
            (person.prizeId || []).some(id => String(id) === targetId),
        ).length
    })

    function deleteTemporaryPrize() {
        const prizeId = temporaryPrize.value.id
        // 删除临时奖项：同步撤销它的中奖记录，让中奖人员回到未中奖名单
        if (prizeId) {
            personConfig.removePrizeWinners(prizeId)
        }
        temporaryPrize.value.isShow = false
        prizeConfig.setTemporaryPrize(temporaryPrize.value)
    }
    function submitTemporaryPrize() {
        if (!temporaryPrize.value.name || !temporaryPrize.value.count) {
            // eslint-disable-next-line no-alert
            alert(i18n.global.t('error.completeInformation'))
            return
        }
        temporaryPrize.value.isShow = true
        temporaryPrize.value.id = new Date().getTime().toString()
        prizeConfig.setCurrentPrize(temporaryPrize.value)
    }
    function selectPrize(item: IPrizeConfig) {
        selectedPrize.value = item
        selectedPrize.value.isUsedCount = 0
        selectedPrize.value.isUsed = false

        if (selectedPrize.value.separateCount.countList.length > 1) {
            return
        }
        selectedPrize.value.separateCount = {
            enable: true,
            countList: [
                {
                    id: '0',
                    count: item.count,
                    isUsedCount: 0,
                },
            ],
        }
    }
    function submitData(value: any) {
        selectedPrize.value!.separateCount.countList = value
        selectedPrize.value = null
    }
    function changePersonCount() {
        temporaryPrize.value.separateCount.countList = []
    }
    function setCurrentPrize() {
        for (let i = 0; i < localPrizeList.value.length; i++) {
            if (localPrizeList.value[i].isUsedCount < localPrizeList.value[i].count) {
                prizeConfig.setCurrentPrize(localPrizeList.value[i])

                return
            }
        }
    }
    onMounted(() => {
        setCurrentPrize()
    })

    return {
        temporaryPrize,
        changePersonCount,
        selectPrize,
        currentPrize,
        localImageList,
        addTemporaryPrize,
        submitTemporaryPrize,
        submitData,
        deleteTemporaryPrize,
        temporaryWinnerCount,
        prizeShow,
        localPrizeList,
        isMobile,
        selectedPrize,
    }
}
