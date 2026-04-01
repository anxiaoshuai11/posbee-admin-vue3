export function nickNameRules(rule, value, callback) {
    if (/[`~!@#$^&*()=|{}':;',\[\].<>/?]/.test(value)) {
        return false
    }
    return true
}

export function emailRules(rule, value, callback) {
    if (/^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/.test(value)) {
        return true
    }
    return false
}

export function pswRules(rule, value, callback) {
    if (/^(?=.*[0-9])(?=.*[a-zA-Z])([a-zA-Z0-9]{6,})$/.test(value)) {
        return true
    }
    return false
}
