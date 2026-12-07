import FingerprintJS from '@fingerprintjs/fingerprintjs'

// FingerprintJS v5 运行时支持 monitoring 选项，但类型声明未导出，这里补充类型
type FingerprintLoadOptions = Parameters<typeof FingerprintJS.load>[0] & { monitoring?: boolean }

export function getToken() {
    return window.localStorage.getItem('userToken')
}

/**
 * 获取用户浏览器唯一标识
 * @returns {Promise<string>} 唯一标识符
 */
export async function getUniqueSignature() {
    // monitoring: false 关闭指纹库向官方 CDN 的匿名上报，保证内网环境零外网请求
    const options: FingerprintLoadOptions = { monitoring: false }
    const fp = await FingerprintJS.load(options)
    const result = await fp.get()
    return result.visitorId
}

// 获取origin url
export function getOriginUrl() {
    return window.location.origin
}
