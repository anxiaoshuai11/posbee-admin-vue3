<template>
    <router-view />
    <TabBar v-if="showTabBar" />
</template>

<script>
import { onMounted, watch, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import TabBar from '@/components/TabBar/TabBar.vue'

const TAB_BAR_ROUTES = ['/pos/home/home', '/pos/myOrder/index', '/pos/reward/index', '/pos/mine/mine']
import { useMainStore } from '@/store'
import { useGlobalStore } from '@/store/global'
import { initGoogleTagManager } from '@/utils/googleTagManager'
import { initGoogleAds } from '@/utils/googleAds'
import FingerprintJS from '@fingerprintjs/fingerprintjs'
import Vconsole from 'vconsole'
import { useI18n } from 'vue-i18n'

export default {
    name: 'App',
    components: { TabBar },
    setup() {
        const router = useRouter()
        const route = useRoute()
        const mainStore = useMainStore()
        const globalStore = useGlobalStore()
        const { locale } = useI18n()

        const showTabBar = computed(() => TAB_BAR_ROUTES.includes(route.path))
        // 根据当前路由切换 body 的宽度模式：
        // 1) 优先读取路由 meta.fullWidth
        // 2) 兜底兼容：/frontEats/ 仍然按全宽处理
        const syncBodyWidthMode = (path, meta = {}) => {
            const isMetaFullWidth = meta?.fullWidth === true
            const isFrontEatsPage = String(path || '').startsWith('/frontEats/')
            document.body.classList.toggle('fronteats-fullwidth', isMetaFullWidth || isFrontEatsPage)
        }

        const sendPageView = (pagePath, pageLocation) => {
            let path = pagePath.replace('/#', '')
            let location = pageLocation.replace('/#', '')
            if (!String(path).includes('/product')) {
                path = `/product${path}`
            }
            if (!String(location).includes('/product')) {
                location = `/product${location}`
            }
            if (typeof gtag === 'function') {
                gtag('set', { page_path: path })
                gtag('set', { page_location: location.split('?')[0] })
                gtag('event', 'page_view')
            }
        }

        const setScriptADA = () => {
            const script = document.createElement('script')
            script.onload = () => {
                if (window.location.hostname !== 'www.fronteats.com') {
                    const domInterval = setInterval(() => {
                        let domList = document.getElementsByClassName('userway_buttons_wrapper')
                        if (domList?.length) {
                            clearInterval(domInterval)
                            Array.from(domList).forEach((item) => {
                                item.setAttribute('style', 'top: auto !important;bottom: 60px !important;right: 10px !important;')
                            })
                        }
                    }, 500)
                }
            }
            script.src = 'https://cdn.userway.org/widget.js'
            script.setAttribute('data-account', 'XSELv1gv6H')
            script.defer = true
            document.body.appendChild(script)
        }

        const checkFrontEatsRedirect = () => {
            const { hostname, pathname, hash } = window.location
            const href = window.location.href.toLowerCase()
            const hasMid = href.includes('?mid=') || href.includes('&mid=')
            let hostnameList = ['www.fronteats.com']
            if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostnameList.includes(hostname)) {
                if (pathname === '/' && ['', '#/', '#'].includes(hash) && !hasMid) {
                    router.replace('/frontEats/home/index')
                }
            }
        }

        const initMerchantInfo = async (mid) => {
            try {
                mainStore.setmId(mid)
                await globalStore.getProductMsg(mid)
            } catch (error) {
                console.log('error');
            }
        }

        // onLaunch equivalent
        onMounted(async () => {
            console.log('App Launch')
            checkFrontEatsRedirect()
            syncBodyWidthMode(route.path, route.meta)

            if (!mainStore.userInfo?.id) {
                localStorage.removeItem('token')
            }

            window.addEventListener('load', () => {
                initGoogleTagManager()
            })

            if (!import.meta.env.DEV) {
                setScriptADA()
            }

            const href = window.location.href
            const searchParams = new URLSearchParams(window.location.search)
            const hashQuery = window.location.hash.includes('?')
                ? new URLSearchParams(window.location.hash.split('?')[1])
                : new URLSearchParams()
            let storageMid = null
            try {
                storageMid = JSON.parse(localStorage.getItem('pinia-main') || '{}').mId
            } catch {
                storageMid = null
            }

            let mid = null
            if (searchParams.get('mid')) {
                mid = searchParams.get('mid').replace(/[^a-zA-Z0-9]/g, '')
            } else if (hashQuery.get('mid')) {
                mid = hashQuery.get('mid').replace(/[^a-zA-Z0-9]/g, '')
            } else {
                const midDom = document.getElementById('midDom')
                if (midDom) {
                    mid = midDom.innerHTML
                }
                if (!mid && storageMid) {
                    mid = storageMid
                }
            }
            if (mid && mid !== '{{mid}}') {
                initMerchantInfo(mid)
                initGoogleAds(mid)
            }

            let deviceId = localStorage.getItem('deviceId')
            if (!deviceId) {
                const fpPromise = FingerprintJS.load()
                const fp = await fpPromise
                const result = await fp.get()
                deviceId = result.visitorId
                localStorage.setItem('deviceId', deviceId)
            }

            if (searchParams.get('vconsole') || hashQuery.get('vconsole')) {
                new Vconsole()
            }

            const savedState = JSON.parse(localStorage.getItem('pinia-main') || '{}')
            let code = savedState?.language?.lang === 'zh-hans' ? 'zh-Hans' : savedState?.language?.lang || 'en'
            locale.value = code
        })

        // Watch route changes for GA pageview tracking
        watch(
            () => route.fullPath,
            (newPath, oldPath) => {
                if (oldPath) {
                    const pagePath = window.location.pathname + '#' + oldPath
                    const pageLocation = window.location.pathname + '#' + newPath
                    sendPageView(pagePath, pageLocation)
                }
            }
        )
        watch(
            () => route.path,
            (newPath) => {
                syncBodyWidthMode(newPath, route.meta)
            }
        )

        return { showTabBar }
    }
}
</script>

<style lang="scss">
@import 'assets/font/index.css';
@import 'assets/style/reset.css';

body {
    background-color: #ffffff;
    min-height: 100vh;
}
</style>
