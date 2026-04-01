import { showToast as vantShowToast } from 'vant'

function normalizeToastMessage(message) {
    if (message == null || message === '') return ''
    if (message instanceof Error) return message.message || String(message)
    try {
        return String(message)
    } catch {
        return '[Message]'
    }
}

export default {
    install(app) {
        app.config.globalProperties.$toast = (message, duration = 2000) => {
            const text = normalizeToastMessage(message)
            if (!text) return
            vantShowToast({ message: text, duration })
        }
    }
}
