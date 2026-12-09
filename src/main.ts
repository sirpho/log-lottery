// pinia
import { createPinia } from 'pinia'
// pinia持久化
import piniaPluginPersist from 'pinia-plugin-persist'
import * as THREE from 'three'
import { createApp } from 'vue'
import VueDOMPurifyHTML from 'vue-dompurify-html'
import svgIcon from '@/components/SvgIcon/index.vue'
import i18n from '@/locales/i18n'
// svg全局组件// 路由
import router from '@/router'
import App from './App.vue'
import './style/fonts.scss'
import './style.css'
import './style/markdown.css'
import './style/style.scss'
import './style/toast.scss'
// 全局svg组件
import 'virtual:svg-icons-register'

// 内置字体（随应用打包，见 src/style/fonts.scss）
const BUILTIN_FONT = 'Maple Mono NF CN'
// 旧版本默认字体，视为「未自定义」，自动迁移到内置字体
const LEGACY_DEFAULT_FONT = '微软雅黑'
// 旧版本默认标题颜色，视为「未自定义」，自动迁移到新版默认色（设计稿红）
const LEGACY_TITLE_COLOR = '#212334'
const DEFAULT_TITLE_COLOR = '#E4201F'

// 在应用初始化时尽早设置主题和字体，避免页面加载时的闪烁
function initializeThemeAndFont() {
    try {
        // 从localStorage获取全局配置
        const globalConfigStr = localStorage.getItem('globalConfig')

        if (globalConfigStr) {
            const storageData = JSON.parse(globalConfigStr)
            // 根据persist策略，数据存储在globalConfig属性下
            const globalConfig = storageData.globalConfig || storageData

            // 设置主题
            if (globalConfig.theme?.name) {
                const html = document.documentElement
                html.setAttribute('data-theme', globalConfig.theme.name)
            }

            // 设置字体（老数据的默认字体迁移到内置字体）
            if (globalConfig.theme && (!globalConfig.theme.font || globalConfig.theme.font === LEGACY_DEFAULT_FONT)) {
                globalConfig.theme.font = BUILTIN_FONT
                localStorage.setItem('globalConfig', JSON.stringify(storageData))
            }
            // 标题颜色：旧版默认色视为未自定义，迁移到新版默认色（与首页标题胶囊样式一致）
            const storedTitleColor = globalConfig.theme?.titleColor
            if (globalConfig.theme && (!storedTitleColor || (typeof storedTitleColor === 'string' && storedTitleColor.toLowerCase() === LEGACY_TITLE_COLOR))) {
                globalConfig.theme.titleColor = DEFAULT_TITLE_COLOR
                localStorage.setItem('globalConfig', JSON.stringify(storageData))
            }
            if (globalConfig.theme?.font) {
                // 更新CSS变量
                document.documentElement.style.setProperty('--app-font-family', `"${globalConfig.theme.font}", -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)
            }
        }
    }
    catch (e) {
        console.warn('Failed to set initial theme and font:', e)
    }
}

initializeThemeAndFont()

const app = createApp(App)
const pinia = createPinia()
pinia.use(piniaPluginPersist)

app.config.globalProperties.$THREE = THREE // 挂载到原型
app.component('svg-icon', svgIcon)
app.use(router)
app.use(VueDOMPurifyHTML)
app.use(pinia)
app.use(i18n)
app.mount('#app')
