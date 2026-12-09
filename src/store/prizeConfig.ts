import type { IPersonConfig, IPrizeConfig } from '@/types/storeType'
import { cloneDeep } from 'lodash-es'
import { defineStore } from 'pinia'
import { defaultCurrentPrize, defaultPrizeList } from './data'

// 没有可抽奖项时的占位对象（isUsed 为 true，主页点开始会提示已抽完，不会抽到已删除的奖项）
function createEmptyPrize(): IPrizeConfig {
    return {
        id: '',
        name: '',
        sort: 0,
        isAll: false,
        count: 0,
        isUsedCount: 0,
        picture: { id: '-1', name: '', url: '' },
        separateCount: { enable: true, countList: [] },
        desc: '',
        isShow: false,
        isUsed: true,
        frequency: 1,
        designatedList: [],
    }
}

export const usePrizeConfig = defineStore('prize', {
    state() {
        return {
            prizeConfig: {
                prizeList: defaultPrizeList,
                currentPrize: defaultCurrentPrize,
                temporaryPrize: {
                    id: '',
                    name: '',
                    sort: 0,
                    isAll: false,
                    count: 1,
                    isUsedCount: 0,
                    picture: {
                        id: '-1',
                        name: '',
                        url: '',
                    },
                    separateCount: {
                        enable: true,
                        countList: [],
                    },
                    desc: '',
                    isShow: false,
                    isUsed: false,
                    frequency: 1,
                    designatedList: [],
                } as IPrizeConfig,
            },
        }
    },
    getters: {
    // 获取全部配置
        getPrizeConfigAll(state) {
            return state.prizeConfig
        },
        // 获取奖品列表
        getPrizeConfig(state) {
            return state.prizeConfig.prizeList
        },
        // 根据id获取配置
        getPrizeConfigById(state) {
            return (id: number | string) => {
                return state.prizeConfig.prizeList.find(item => item.id === id)
            }
        },
        // 获取当前奖项
        getCurrentPrize(state) {
            return state.prizeConfig.currentPrize
        },
        // 获取临时的奖项
        getTemporaryPrize(state) {
            return state.prizeConfig.temporaryPrize
        },

    },
    actions: {
    // 设置奖项
        setPrizeConfig(prizeList: IPrizeConfig[]) {
            this.prizeConfig.prizeList = prizeList
            // 奖项被全部删除后，当前奖项指向占位对象，避免主页仍按已删除的奖项抽奖
            if (prizeList.length === 0) {
                this.prizeConfig.currentPrize = createEmptyPrize()
            }
        },
        // 添加奖项
        addPrizeConfig(prizeConfigItem: IPrizeConfig) {
            this.prizeConfig.prizeList.push(prizeConfigItem)
        },
        // 删除奖项
        deletePrizeConfig(prizeConfigItemId: number | string) {
            const targetId = String(prizeConfigItemId)
            this.prizeConfig.prizeList = this.prizeConfig.prizeList.filter(item => String(item.id) !== targetId)
            // 删掉的正好是当前抽取的奖项时，切到一个未抽完的奖项，避免主页仍指向已删除的奖项
            if (String(this.prizeConfig.currentPrize?.id) === targetId) {
                const nextPrize = this.prizeConfig.prizeList.find(item => !item.isUsed) || this.prizeConfig.prizeList[0]
                this.setCurrentPrize(nextPrize || createEmptyPrize())
            }
        },
        // 更新奖项数据
        updatePrizeConfig(prizeConfigItem: IPrizeConfig) {
            const prizeListLength = this.prizeConfig.prizeList.length
            if (prizeConfigItem.isUsed && prizeListLength) {
                for (let i = 0; i < prizeListLength; i++) {
                    if (!this.prizeConfig.prizeList[i].isUsed) {
                        this.setCurrentPrize(this.prizeConfig.prizeList[i])
                        break
                    }
                }
            }
            else {
                return
            }
            this.resetTemporaryPrize()
        },
        // 删除全部奖项
        deleteAllPrizeConfig() {
            this.prizeConfig.prizeList = [] as IPrizeConfig[]
        },
        // 设置当前奖项
        setCurrentPrize(prizeConfigItem: IPrizeConfig) {
            this.prizeConfig.currentPrize = prizeConfigItem
        },
        // 设置临时奖项
        setTemporaryPrize(prizeItem: IPrizeConfig) {
            if (prizeItem.isShow === false) {
                for (let i = 0; i < this.prizeConfig.prizeList.length; i++) {
                    if (this.prizeConfig.prizeList[i].isUsed === false) {
                        this.setCurrentPrize(this.prizeConfig.prizeList[i])

                        break
                    }
                }
                this.resetTemporaryPrize()

                return
            }

            this.prizeConfig.temporaryPrize = prizeItem
        },
        // 重置临时奖项
        resetTemporaryPrize() {
            this.prizeConfig.temporaryPrize = {
                id: '',
                name: '',
                sort: 0,
                isAll: false,
                count: 1,
                isUsedCount: 0,
                picture: {
                    id: '-1',
                    name: '',
                    url: '',
                },
                separateCount: {
                    enable: true,
                    countList: [],
                },
                desc: '',
                isShow: false,
                isUsed: false,
                frequency: 1,
                designatedList: [],
            } as IPrizeConfig
        },
        // 重置所有配置
        resetDefault() {
            this.prizeConfig = {
                prizeList: defaultPrizeList,
                currentPrize: defaultCurrentPrize,
                temporaryPrize: {
                    id: '',
                    name: '',
                    sort: 0,
                    isAll: false,
                    count: 1,
                    isUsedCount: 0,
                    picture: {
                        id: '-1',
                        name: '',
                        url: '',
                    },
                    separateCount: {
                        enable: true,
                        countList: [],
                    },
                    desc: '',
                    isShow: false,
                    isUsed: false,
                    frequency: 1,
                    designatedList: [],
                } as IPrizeConfig,
            }
        },
        // 按实际中奖名单重新计算指定奖项的已抽取进度（删除中奖人员、移回未中奖名单后调用）
        // prizeIds: 受影响的奖项 id（只重算这些，避免覆盖其它奖项手动设置的「已抽取」）
        // personList: 变更后的全部人员名单
        syncUsedCountByWinners(prizeIds: string[], personList: IPersonConfig[]) {
            let isChanged = false
            for (const prizeId of prizeIds) {
                const prize = this.prizeConfig.prizeList.find(item => item.id === prizeId)
                if (!prize) {
                    continue
                }
                // 该奖项当前实际中奖人数
                const actualCount = personList.filter(person => person.isWin && person.prizeId?.includes(prizeId)).length
                const usedCount = Math.min(actualCount, prize.count)
                prize.isUsedCount = usedCount
                prize.isUsed = prize.count > 0 && usedCount >= prize.count
                // 分批进度按批次顺序回填
                let remaining = usedCount
                prize.separateCount?.countList?.forEach((separateItem) => {
                    const used = Math.max(0, Math.min(remaining, separateItem.count))
                    separateItem.isUsedCount = used
                    remaining -= used
                })
                isChanged = true
            }
            if (isChanged) {
                // 重新赋值以触发依赖刷新与本地持久化
                this.prizeConfig = cloneDeep(this.prizeConfig)
                // 让 currentPrize 重新指向列表中的对象，避免后续抽奖时改到游离副本
                const currentPrizeId = this.prizeConfig.currentPrize?.id
                const matchedPrize = this.prizeConfig.prizeList.find(item => item.id === currentPrizeId)
                if (matchedPrize) {
                    this.setCurrentPrize(matchedPrize)
                }
            }
        },
        // 清空中奖信息（人员名单里的中奖记录由 personConfig 清）
        clearPrize() {
            for (const item of this.prizeConfig.prizeList) {
                item.isUsed = false
                item.isUsedCount = 0
                // 分批进度必须一起清零：否则重置后仍被认为是「每批都抽完」，
                // 下次抽奖会一次抽完整个奖项（如 5/15/10 直接抽 30 人）
                item.separateCount?.countList?.forEach((separateItem) => {
                    separateItem.isUsedCount = 0
                })
            }
            this.prizeConfig = cloneDeep(this.prizeConfig)
        },
        // 重置抽奖状态（已抽取数量、内定人员），人员名单重新导入后调用
        resetDrawState() {
            for (const item of this.prizeConfig.prizeList) {
                item.isUsed = false
                item.isUsedCount = 0
                item.designatedList = []
                item.separateCount?.countList?.forEach((separateItem) => {
                    separateItem.isUsedCount = 0
                })
            }
            this.prizeConfig = cloneDeep(this.prizeConfig)
            // 重置临时奖项，并把当前奖项指向第一个奖项，避免停留在已抽完的奖项上
            this.resetTemporaryPrize()
            const firstPrize = this.prizeConfig.prizeList[0]
            if (firstPrize) {
                this.setCurrentPrize(firstPrize)
            }
        },
    },
    persist: {
        enabled: true,
        strategies: [
            {
                // 如果要存储在localStorage中
                storage: localStorage,
                key: 'prizeConfig',
            },
        ],
    },
})
