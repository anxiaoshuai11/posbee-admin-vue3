import { useMainStore } from '@/store'
import md5 from 'js-md5'
import { reversedString } from '@/utils/index'
import { v4 as uuidv4 } from 'uuid'
import { showToast } from 'vant'

const common = {
    baseUrl: import.meta.env.DEV ? 'https://dev.api.zbs.fronttab.com/' : 'https://api.posbee.app/',
    header: {
        'Content-Type': 'application/json'
    }
}

let requestQueue = []
let merchantId = null

export function setMerchantId(id) {
    merchantId = id
    if (merchantId) {
        processRequestQueue()
    }
}

function processRequestQueue() {
    while (requestQueue.length > 0) {
        const { requestFunc, resolve, reject } = requestQueue[0]
        requestFunc(resolve, reject)
        requestQueue.shift()
    }
}

const sessionId = uuidv4()

function request(options = {}) {
    return new Promise((resolve, reject) => {
        const requestFunc = async (resolve, reject) => {
            if (!merchantId && ((options.params?.hasOwnProperty('merchantId') && !options.params.merchantId) || (options.data?.hasOwnProperty('merchantId') && !options.data.merchantId))) {
                requestQueue.push({ requestFunc, resolve, reject })
                console.log('merchantId为空，请求已入队，等待处理', requestQueue)
            } else {
                const baseUrl = options.baseUrl ? options.baseUrl : common.baseUrl

                const packageVersion = '1.0.0'
                const timestamp = Date.now()
                const nonce = md5(sessionId + uuidv4() + timestamp)

                const prefix = 'U2FsdGVkX19VqXnNphGB1nW'
                const suffix = 'oAKh2huu35WlkLYe9M70='

                const Signature = prefix + packageVersion + timestamp + nonce + suffix
                const firstEncryption = md5(Signature)
                const firstFlip = reversedString(firstEncryption)
                const secondEncryption = md5(firstFlip)
                const secondFlip = reversedString(secondEncryption)

                let targetUrl = ''
                if (typeof window !== 'undefined' && window.location) {
                    const hash = window.location.hash || ''
                    targetUrl = hash.replace(/^#\//, '').split('?')[0]
                }

                let store = null
                try {
                    store = useMainStore()
                } catch (e) {
                    // store not ready
                }

                const targetParam = {
                    mId: store?.mId || '',
                    seatId: store?.global?.seatId || '',
                    merchatId: store?.merchantInfo?.merchantId || ''
                }
                const encodedTargetParam = btoa(JSON.stringify(targetParam))

                const url = options.url || ''
                const appleEndpoints = ['apple/create/session', 'apple/auth']
                const isAppleEndpoint = appleEndpoints.includes(url)

                let header = {
                    ...(common.header || {}),
                    ...(options.header || {}),
                    token: localStorage.getItem('token') || '',
                    lang: store?.language?.lang || 'en',
                    languageId: localStorage.getItem('languageId') || '0',
                    devicetype: 'WEB',
                    version: packageVersion,
                    timestamp: String(timestamp),
                    nonce,
                    signature: secondFlip,
                    authorization: `Basic ${btoa('Front:ZBSFront')}`
                }

                if (!isAppleEndpoint) {
                    header.targetUrl = targetUrl
                    header.targetParam = encodedTargetParam
                }

                if (store?.mearcha?.orderMode == 14) {
                    header['happy-hour-limit'] = 'true'
                }

                let fullUrl = baseUrl + options.url
                options.showToast = options.showToast !== false

                if (options.method?.toUpperCase() === 'GET' && options.params) {
                    let queryStr = '?'
                    for (let key in options.params) {
                        if (key === 'merchantId') {
                            queryStr += `${key}=${merchantId ? merchantId : options.params[key]}&`
                        } else {
                            queryStr += `${key}=${options.params[key]}&`
                        }
                    }
                    if (queryStr[queryStr.length - 1] === '&') {
                        queryStr = queryStr.substring(0, queryStr.length - 1)
                    }
                    fullUrl += queryStr
                }

                if (options.data?.hasOwnProperty('merchantId') && !options.data.merchantId) {
                    options.data.merchantId = merchantId
                }

                try {
                    const fetchOptions = {
                        method: options.method || 'GET',
                        headers: header
                    }

                    if (options.method?.toUpperCase() !== 'GET' && options.data) {
                        fetchOptions.body = JSON.stringify(options.data)
                    }

                    const response = await fetch(fullUrl, fetchOptions)
                    const data = await response.json()

                    const vuexData = JSON.parse(localStorage.getItem('pinia-main') || '{}')
                    if (Number(data?.code) === 401 && vuexData?.userInfo?.id) {
                        if (store) {
                            store.isLoginTimeout = true
                            store.isLogin = false
                        }
                        localStorage.removeItem('token')
                    }

                    if (data?.code === '500') {
                        if (options.showToast) {
                            showToast(data?.msg || 'Request failed')
                        }
                    }
                    resolve(data)
                } catch (error) {
                    console.log('request-error:')
                    reject(error)
                }
            }
        }
        requestFunc(resolve, reject)
    })
}

export default request
