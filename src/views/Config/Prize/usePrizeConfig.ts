import type { IPersonConfig, IPrizeConfig } from '@/types/storeType'
import localforage from 'localforage'
import { cloneDeep } from 'lodash-es'
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import { useToast } from 'vue-toast-notification'
import i18n from '@/locales/i18n'
import useStore from '@/store'

export function usePrizeConfig() {
    const toast = useToast()
    const imageDbStore = localforage.createInstance({
        name: 'imgStore',
    })
    const prizeConfig = useStore().prizeConfig
    const personConfig = useStore().personConfig
    const globalConfig = useStore().globalConfig
    // 人员名单是异步从 IndexedDB 读进来的，必须用 storeToRefs 保持响应式：
    // 直接取值会拿到读取完成前的空数组快照，导致「内定人员」下拉框一直是空的
    const { getAllPersonList } = storeToRefs(personConfig)
    const { getPrizeConfig: localPrizeList, getCurrentPrize: currentPrize } = storeToRefs(prizeConfig)

    const { getImageList: localImageList } = storeToRefs(globalConfig)
    const imgList = ref<any[]>([])

    const prizeList = ref(cloneDeep(localPrizeList.value))
    const selectedPrize = ref<IPrizeConfig | null>()
    // 等待二次确认取消「已抽取」的奖项，null 表示当前没有待确认的操作
    const cancelUsedPrize = ref<IPrizeConfig | null>(null)
    // 等待二次确认删除的奖项
    const deleteTargetPrize = ref<IPrizeConfig | null>(null)

    // 该奖项当前的中奖人数，删除时会一并清空
    const deleteTargetWinnerCount = computed(() => {
        const prize = deleteTargetPrize.value
        if (!prize) {
            return 0
        }
        const targetId = String(prize.id)

        return personConfig.getAllPersonList.filter(person =>
            (person.prizeId || []).some(id => String(id) === targetId),
        ).length
    })

    // 该奖项当前的中奖人数：取消「已抽取」会把这些记录一并清空，弹框里提示给用户
    const cancelUsedWinnerCount = computed(() => {
        const prize = cancelUsedPrize.value
        if (!prize) {
            return 0
        }
        const targetId = String(prize.id)

        return personConfig.getAllPersonList.filter(person =>
            (person.prizeId || []).some(id => String(id) === targetId),
        ).length
    })

    // 已经被「不可重复中奖且未抽完」的奖项内定的记录：人员 id -> 对应奖项列表
    // 一次算好，避免每个下拉选项都去遍历所有奖项（人员多时选项成千上万）
    const designatedByPerson = computed(() => {
        const map = new Map<string, IPrizeConfig[]>()
        for (const prize of prizeList.value) {
            if (prize.isAll || prize.isUsed) {
                continue
            }
            for (const person of prize.designatedList || []) {
                const personId = String(person.id)
                const record = map.get(personId)
                if (record) {
                    record.push(prize)
                }
                else {
                    map.set(personId, [prize])
                }
            }
        }

        return map
    })

    // 判断某个人能否被设置为该奖项的内定人员
    // 规则：不可重复中奖的奖项（未勾选「全员参与」）之间，内定人员不能是同一人；已中过奖的人也不能再内定
    function isDesignatedDisabled(item: IPrizeConfig, person: IPersonConfig) {
        // 全员参与的奖项允许重复中奖，不做限制
        if (item.isAll) {
            return false
        }
        if (person.isWin) {
            return true
        }

        return (designatedByPerson.value.get(String(person.id)) || []).some(prize => prize.id !== item.id)
    }

    // 内定人员变更后校验：同一奖项内去重；不可重复中奖的奖项之间不能重复
    function handleDesignatedChange(item: IPrizeConfig) {
        const designatedList: IPersonConfig[] = item.designatedList || []
        const acceptedList: IPersonConfig[] = []
        const usedIds = new Set<string>()
        let message = ''
        for (const person of designatedList) {
            const personId = String(person.id)
            // 同一奖项内重复选择，直接去重
            if (usedIds.has(personId)) {
                message = message || i18n.global.t('error.designatedDuplicate')
                continue
            }
            usedIds.add(personId)
            if (!item.isAll) {
                // 与其它不可重复中奖的奖项冲突
                const conflictPrize = (designatedByPerson.value.get(personId) || []).find(prize => prize.id !== item.id)
                if (conflictPrize) {
                    message = i18n.global.t('error.designatedConflict', { name: person.name, prize: conflictPrize.name })
                    continue
                }
                // 已经中过奖
                if (person.isWin) {
                    message = i18n.global.t('error.designatedAlreadyWon', {
                        name: person.name,
                        prize: (person.prizeName || []).join('、'),
                    })
                    continue
                }
            }
            acceptedList.push(person)
        }
        if (acceptedList.length !== designatedList.length) {
            item.designatedList = acceptedList
            toast.warning(message)
        }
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

    function changePrizeStatus(item: IPrizeConfig) {
        // 取消「已抽取」会清空该奖项的中奖记录且无法恢复，先记下待确认的奖项，由弹框二次确认
        if (item.isUsed) {
            cancelUsedPrize.value = item

            return
        }
        item.isUsedCount = item.count
        item.separateCount.countList = []
        item.isUsed = true
    }

    // 关闭「取消已抽取」确认弹框，不做任何改动（勾选状态保持原样）
    function closeCancelUsed() {
        cancelUsedPrize.value = null
    }

    // 确认取消「已抽取」：同时撤销该奖项的中奖记录，否则中奖名单、抽奖池里会残留这批人
    function confirmCancelUsed() {
        const item = cancelUsedPrize.value
        cancelUsedPrize.value = null
        if (!item) {
            return
        }
        const affectedCount = personConfig.removePrizeWinners(item.id)
        item.isUsed = false
        item.isUsedCount = 0
        item.separateCount.countList = []
        if (affectedCount > 0) {
            toast.info(i18n.global.t('error.cancelPrizeUsed', { count: affectedCount }))
        }
    }

    function changePrizePerson(item: IPrizeConfig) {
        let indexPrize = -1
        for (let i = 0; i < prizeList.value.length; i++) {
            if (prizeList.value[i].id === item.id) {
                indexPrize = i
                break
            }
        }
        if (indexPrize > -1) {
            prizeList.value[indexPrize].separateCount.countList = []
            prizeList.value[indexPrize].isUsed ? prizeList.value[indexPrize].isUsedCount = prizeList.value[indexPrize].count : prizeList.value[indexPrize].isUsedCount = 0
        }
    }
    function submitData(value: any) {
        selectedPrize.value!.separateCount.countList = value
        selectedPrize.value = null
    }

    async function getImageDbStore() {
        const keys = await imageDbStore.keys()
        if (keys.length > 0) {
            imageDbStore.iterate((value, key) => {
                imgList.value.push({
                    key,
                    value,
                })
            })
        }
    }

    // 删除奖项是破坏性操作：先二次确认，确认后连同该奖项的中奖记录一起撤销
    function requestDeletePrize(item: IPrizeConfig) {
        deleteTargetPrize.value = item
    }
    function closeDeletePrize() {
        deleteTargetPrize.value = null
    }
    function confirmDeletePrize() {
        const item = deleteTargetPrize.value
        deleteTargetPrize.value = null
        if (!item) {
            return
        }
        // 中奖人员回到未中奖名单，释放他们占用的名额
        const affectedCount = personConfig.removePrizeWinners(item.id)
        prizeList.value = prizeList.value.filter(prizeItem => String(prizeItem.id) !== String(item.id))
        // 当前抽取的奖项被删除时切到其它奖项
        if (String(currentPrize.value?.id) === String(item.id)) {
            const nextPrize = prizeList.value.find(prizeItem => !prizeItem.isUsed) || prizeList.value[0]
            if (nextPrize) {
                prizeConfig.setCurrentPrize(nextPrize)
            }
        }
        if (affectedCount > 0) {
            toast.success(i18n.global.t('error.deletePrizeWithWinners', { count: affectedCount }))
        }
        else {
            toast.success(i18n.global.t('error.deleteSuccess'))
        }
    }

    // 删除全部奖项同样需要确认，并撤销这些奖项的中奖记录
    const deleteAllPending = ref(false)
    function requestDeleteAll() {
        deleteAllPending.value = true
    }
    function closeDeleteAll() {
        deleteAllPending.value = false
    }
    function confirmDeleteAll() {
        deleteAllPending.value = false
        for (const prizeItem of prizeList.value) {
            personConfig.removePrizeWinners(prizeItem.id)
        }
        prizeList.value = []
        toast.success(i18n.global.t('error.deleteSuccess'))
    }
    function addPrize() {
        const defaultPrizeCOnfig: IPrizeConfig = {
            id: new Date().getTime().toString(),
            name: i18n.global.t('data.prizeName'),
            sort: 0,
            isAll: false,
            count: 1,
            isUsedCount: 0,
            picture: {
                id: '',
                name: '',
                url: '',
            },
            separateCount: {
                enable: false,
                countList: [],
            },
            desc: '',
            isUsed: false,
            isShow: true,
            frequency: 1,
            designatedList: [],
        }
        prizeList.value.push(defaultPrizeCOnfig)
        toast.success(i18n.global.t('error.success'))
    }
    function resetDefault() {
        prizeConfig.resetDefault()
        prizeList.value = cloneDeep(localPrizeList.value)
        toast.success(i18n.global.t('error.success'))
    }
    onMounted(() => {
        getImageDbStore()
    })
    watch(() => prizeList.value, (val: IPrizeConfig[]) => {
        prizeConfig.setPrizeConfig(val)
    }, { deep: true })

    return {
        addPrize,
        resetDefault,
        isDesignatedDisabled,
        handleDesignatedChange,
        requestDeletePrize,
        deleteTargetPrize,
        deleteTargetWinnerCount,
        confirmDeletePrize,
        closeDeletePrize,
        requestDeleteAll,
        deleteAllPending,
        confirmDeleteAll,
        closeDeleteAll,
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
    }
}
