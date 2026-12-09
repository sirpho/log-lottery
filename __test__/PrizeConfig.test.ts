import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { usePrizeConfig } from '@/store/prizeConfig'

function createPrize(overrides: Record<string, any> = {}) {
    return {
        id: 'prize-1',
        name: '三等奖',
        sort: 1,
        isAll: false,
        count: 30,
        isUsedCount: 0,
        picture: { id: '-1', name: '', url: '' },
        separateCount: {
            enable: true,
            countList: [
                { id: '0', count: 5, isUsedCount: 0 },
                { id: '1', count: 15, isUsedCount: 0 },
                { id: '2', count: 10, isUsedCount: 0 },
            ],
        },
        desc: '',
        isShow: true,
        isUsed: false,
        frequency: 1,
        designatedList: [],
        ...overrides,
    }
}

describe('prizeConfig store', () => {
    beforeEach(() => {
        setActivePinia(createPinia())
        localStorage.clear()
    })

    // 重置数据后必须把分批进度一起清零，否则下一轮会被当成「每批都抽完」而一次抽完整个奖项
    it('clearPrize resets separate-batch progress', () => {
        const store = usePrizeConfig()
        store.setPrizeConfig([
            createPrize({
                isUsed: true,
                isUsedCount: 30,
                separateCount: {
                    enable: true,
                    countList: [
                        { id: '0', count: 5, isUsedCount: 5 },
                        { id: '1', count: 15, isUsedCount: 15 },
                        { id: '2', count: 10, isUsedCount: 10 },
                    ],
                },
            }),
        ] as any)

        store.clearPrize()

        const prize = store.getPrizeConfig[0]
        expect(prize.isUsed).toBe(false)
        expect(prize.isUsedCount).toBe(0)
        expect(prize.separateCount.countList.map(item => item.isUsedCount)).toEqual([0, 0, 0])
        // 下一轮应从第一批 5 人开始
        expect(prize.separateCount.countList[0].count).toBe(5)
    })

    // 删除奖项后不能残留中奖记录，当前奖项被删掉时要切到别的奖项
    it('deletePrizeConfig removes item and switches current prize', () => {
        const store = usePrizeConfig()
        const first = createPrize({ id: 'a', name: 'A' })
        const second = createPrize({ id: 'b', name: 'B' })
        store.setPrizeConfig([first, second] as any)
        store.setCurrentPrize(store.getPrizeConfig[0])

        store.deletePrizeConfig('a')

        expect(store.getPrizeConfig.map(item => item.id)).toEqual(['b'])
        expect(store.getCurrentPrize.id).toBe('b')
    })

    // 奖项全部删除后，当前奖项换成不可抽的占位对象，避免主页抽到已删除的奖项
    it('setPrizeConfig with empty list resets current prize', () => {
        const store = usePrizeConfig()
        store.setPrizeConfig([createPrize()] as any)
        store.setCurrentPrize(store.getPrizeConfig[0])

        store.setPrizeConfig([])

        expect(store.getPrizeConfig).toHaveLength(0)
        expect(store.getCurrentPrize.isUsed).toBe(true)
        expect(store.getCurrentPrize.count).toBe(0)
    })
})
