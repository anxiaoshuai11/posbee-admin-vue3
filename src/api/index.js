// 引入axios
import axios from 'axios';
import store from '@/store';
import router from '@/router';
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue';
import Vue from 'vue';
import i18n from '@/libs/i18n';
import md5 from 'js-md5';
import { reversedString } from '@/utils/tools';
import { v4 as uuidv4 } from 'uuid';
// 设置api前缀
// axios.defaults.baseURL = process.env.NODE_ENV == 'production' ? '/api/' : '/api/'
axios.defaults.baseURL = process.env.VUE_APP_BASE_API;

// 异常处理
function errorHandler(error) {
    Vue.prototype.$toast(
        {
            component: ToastificationContent,
            props: {
                title: 'Error',
                icon: 'InfoIcon',
                text: `${error}`,
                variant: 'danger'
            }
        },
        {
            position: 'top-center',
            timeout: 5000
        }
    );
    return Promise.reject(error);
}
// 初始化时生成一次（每次页面刷新都会变,用于解决浏览器或 SPA 页面缓存引起 nonce 重复）
let sessionId = uuidv4();

// 用来存所有生成过的 Nonce
const generatedNonces = new Set();

//对Nonce进行去重，保证Nonce的唯一性
function generateSafeNonce() {
    let nonce;
    do {
        nonce = md5(sessionId + uuidv4() + Date.now());
    } while (generatedNonces.has(nonce));
    if (generatedNonces.size > 120) {
        generatedNonces.clear();
        sessionId = uuidv4();
    }
    generatedNonces.add(nonce);
    return nonce;
}

// 创建axio例
const request = axios.create({
    // 基本URL(纯MOCKJS情况下无效)
    // baseURL: process.env.VUE_APP_API_BASE_URL,
    // 请求超时时间
    timeout: 30000
});

// 设置请求拦截器
request.interceptors.request.use((config) => {
    // 设置多语言
    config.headers.lang = Vue.prototype.$bus.$i18n.locale;
    // 静默登录
    if (store.state.user.visitToken) {
        config.headers.visit = store.state.user.visitToken;
    } else if (store.state.user.userInfo && store.state.user.userInfo.token) {
        // 如果本地有TOEKN则携带
        config.headers.token = store.state.user.userInfo.token;
    }

    let DeviceType = 'WEB';
    let packageJson = require('../../package.json');
    let Version = packageJson.version;
    let Timestamp = new Date().getTime();
    let Nonce = generateSafeNonce();
    let prefix = 'U2FsdGVkX19VqXnNphGB1nW';
    let suffix = 'oAKh2huu35WlkLYe9M70=';

    let Signature = prefix + Version + Timestamp + Nonce + suffix;
    // 第一次加密
    let firstEncryption = md5(Signature);
    // 第一次翻转
    let firstFlip = reversedString(firstEncryption);
    // 第二次加密
    let secondEncryption = md5(firstFlip);
    // 第二次翻转
    let secondFlip = reversedString(secondEncryption);

    // 设置验签
    config.headers.devicetype = DeviceType;
    config.headers.version = Version;
    config.headers.timestamp = Timestamp;
    config.headers.nonce = Nonce;
    config.headers.signature = secondFlip;
    // 鉴权 base64加密
    config.headers.authorization = `Basic ${btoa('Front:ZBSFront')}`;
    if (store.state.user && store.state.user.token) {
        config.headers.Authorization = `Bearer ${store.state.user.token}`;
    }
    return config;
}, errorHandler);

// 设置相应拦截器
request.interceptors.response.use((response) => {
    const { data, headers } = response;
    if (data.code && String(data.code) === '401') {
        store.commit('user/UPDATE_PREROUTE', router.currentRoute.fullPath);
        Vue.prototype.$bus.$emit('confirmModal', {
            visible: true,
            title: i18n.t('tips'),
            content: `<div class="my-40 text-center">${i18n.t('loginExpiredTips')}</div>`,
            confirmText: i18n.t('signInTex'),
            confirmCallback: ({ hideModal }) => {
                hideModal();
                router.push('/login');
            }
        });
        return Promise.reject(data);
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
                    variant: 'danger'
                }
            },
            {
                position: 'top-center'
            }
        );

        if (data.code === 'auth.token_has_exipred') {
            router.push('/login');
        }
        return Promise.reject(data);
    }
    //一般不是json的话就是流文件,流文件直接返回data
    if (headers['content-type'] !== 'application/json') {
        return Promise.resolve(data);
    }
    return Promise.resolve(data.data);
}, errorHandler);

export default request;
