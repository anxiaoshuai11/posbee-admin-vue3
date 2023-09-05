// 引入axios
import axios from 'axios'
import store from '@/store'
import router from '@/router'
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue'
import Vue from 'vue'
import i18n from '@/libs/i18n'
// 设置api前缀
// axios.defaults.baseURL = process.env.NODE_ENV == 'production' ? '/api/' : '/api/'
axios.defaults.baseURL = process.env.VUE_APP_BASE_API

// 异常处理
function errorHandler(error) {
    Vue.prototype.$toast(
        {
            component: ToastificationContent,
            props: {
                title: 'Error',
                icon: 'InfoIcon',
                text:  `${error}`,
                variant: 'danger',
            },
        },
        {
            position: 'top-center',
        },
    )
    // 弹窗提示错误信息
    // message({
    //   type: 'error',
    //   message: error.message,
    // })
    return Promise.reject(error)
}

// 创建axio例
const request = axios.create({
    // 基本URL(纯MOCKJS情况下无效)
    // baseURL: process.env.VUE_APP_API_BASE_URL,
    // 请求超时时间
    timeout: 30000,
})

// 设置请求拦截器
request.interceptors.request.use(config => {
    // 设置多语言
    config.headers.lang = Vue.prototype.$bus.$i18n.locale
    // 获取本地token
    if (store.state.user.userInfo) {
        // 如果本地有TOEKN则携带
        config.headers.token = store.state.user.userInfo.token
    }
    // 静默登录
    if (store.state.user.visitToken) {
        config.headers.visit = store.state.user.visitToken
    }
    return config
}, errorHandler)

// 设置相应拦截器
request.interceptors.response.use(response => {
    const {data, headers} = response

    if(data.code && String(data.code) === '401'){
        console.log(router, '====响应拦截当前route')
        store.commit('user/UPDATE_PREROUTE', router.currentRoute.fullPath)
        Vue.prototype.$bus.$emit('confirmModal', {
            visible: true,
            title: i18n.t('tips'),
            content: `<div class="my-40 text-center">${i18n.t('loginExpiredTips')}</div>`,
            confirmText: i18n.t('signInTex'),
            confirmCallback: ({hideModal}) => {
                hideModal()
                router.push('/login')
            }
        })
        return Promise.reject(data)
    }

    // 判断自定义状态码
    if (data.code && String(data.code) !== '200') {
        Vue.prototype.$toast(
            {
                component: ToastificationContent,
                props: {
                    title: 'Error',
                    icon: 'InfoIcon',
                    text: data.msg ? `${data.msg}` : `${data.data}`,
                    variant: 'danger',
                },
            },
            {
                position: 'top-center',
            },
        )

        if (data.code === 'auth.token_has_exipred') {
            router.push('/login')
        }
        return Promise.reject(data)
    }
    //一般不是json的话就是流文件,流文件直接返回data
    if (headers['content-type'] !== "application/json") {
        return Promise.resolve(data)
    }
    return Promise.resolve(data.data)
}, errorHandler)

// 请求拦截器
request.interceptors.request.use(config => {
    if (store.state.user && store.state.user.token) {
        config.headers.Authorization = `Bearer ${store.state.user.token}`
    }
    // console.log('config', config)
    return config
})

export default request
