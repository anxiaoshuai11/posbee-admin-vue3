// 引入axios
import axios from 'axios';
import store from '@/store';
import router from '@/router';
import ToastificationContent from '@core/components/toastification/ToastificationContent.vue';
import Vue from 'vue';
import i18n from '@/libs/i18n';
import Snowflake from 'snowflake-id';
import md5 from 'js-md5';
import { reversedString } from '@/utils/tools';
import packageJson from '../../package.json';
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
    // 弹窗提示错误信息
    // message({
    //   type: 'error',
    //   message: error.message,
    // })
    return Promise.reject(error);
}

const snowflake = new Snowflake();

function getVerifySignature() {
    return new Promise((resolve) => {
        const DeviceType = 'WEB';
        // 获取版本号
        const packageJson = require('../../package.json');
        const Version = packageJson.version;
        const Timestamp = new Date().getTime();
        // 生成两个雪花ID
        const snowId1 = snowflake.generate();
        const snowId2 = snowflake.generate();

        // 随机位置插入第二个ID
        const randomPos = Math.floor(Math.random() * snowId1.length);
        const combinedId = snowId1.slice(0, randomPos) + snowId2 + snowId1.slice(randomPos);
        // 对时间戳进行md5加密
        const timestampMd5 = md5(Timestamp.toString());

        // 将md5加密后的时间戳随机插入第一个改变的雪花ID
        const randomPosForTimestamp = Math.floor(Math.random() * snowId1.length);
        const idWithTimestamp = combinedId.slice(0, randomPosForTimestamp) + timestampMd5 + combinedId.slice(randomPosForTimestamp);

        // 随机截取16位作为Nonce
        const startPosForSignature = Math.floor(Math.random() * (idWithTimestamp.length - 16));
        const Nonce = idWithTimestamp.substr(startPosForSignature, 16);
        const prefix = 'U2FsdGVkX19VqXnNphGB1nW';
        const suffix = 'oAKh2huu35WlkLYe9M70=';
        const Signature = prefix + Version + Timestamp + Nonce + suffix;

        // 第一次加密
        const firstEncryption = md5(Signature);
        // 第一次翻转
        const firstFlip = reversedString(firstEncryption);
        // 第二次加密
        const secondEncryption = md5(firstFlip);
        // 第二次翻转
        const secondFlip = reversedString(secondEncryption);
        resolve({ DeviceType, Version, Timestamp, Nonce, Signature: secondFlip });
    });
}

// 创建axio例
const request = axios.create({
    // 基本URL(纯MOCKJS情况下无效)
    // baseURL: process.env.VUE_APP_API_BASE_URL,
    // 请求超时时间
    timeout: 30000
});

// 设置请求拦截器
request.interceptors.request.use(async (config) => {
    // 设置多语言
    config.headers.lang = Vue.prototype.$bus.$i18n.locale;
    // 静默登录
    if (store.state.user.visitToken) {
        config.headers.visit = store.state.user.visitToken;
    } else if (store.state.user.userInfo && store.state.user.userInfo.token) {
        // 如果本地有TOEKN则携带
        config.headers.token = store.state.user.userInfo.token;
    }
    if (store.state.user && store.state.user.token) {
        config.headers.Authorization = `Bearer ${store.state.user.token}`;
    }
    const result = await getVerifySignature();
    // 设置验签
    config.headers.devicetype = result.DeviceType;
    config.headers.version = result.Version;
    config.headers.timestamp = result.Timestamp;
    config.headers.nonce = result.Nonce;
    config.headers.signature = result.Signature;
    // 鉴权 base64加密
    config.headers.authorization = `Basic ${btoa('Front:ZBSFront')}`;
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

// 请求拦截器
// request.interceptors.request.use((config) => {
//     if (store.state.user && store.state.user.token) {
//         config.headers.Authorization = `Bearer ${store.state.user.token}`;
//     }
//     return config;
// });

export default request;
