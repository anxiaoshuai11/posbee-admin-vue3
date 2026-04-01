export function langReplace(text, variable) {
    if (typeof variable === 'string') {
        return text.replace(/{[^>]+?}/, variable)
    }
    if (variable instanceof Array) {
        let str = text
        variable.forEach((item) => {
            if (typeof item === 'object' && item !== null) {
                Object.keys(item).forEach((key) => {
                    if (key === 'changeColor' || key === 'color') return
                    const value = item[key]
                    const changeColor = item.changeColor
                    const color = item.color
                    const regex = new RegExp(`{${key}}`, 'g')
                    if (changeColor && color) {
                        str = str.replace(regex, `<span class="internal-text" style="color: ${color}">${value}</span>`)
                    } else {
                        str = str.replace(regex, value)
                    }
                })
            } else {
                str = str.replace(/{[^>]+?}/, item)
            }
        })
        return str
    }
    if (typeof variable === 'object') {
        let str = text
        Object.keys(variable).forEach((key) => {
            const regex = new RegExp(`{${key}}`, 'g')
            str = str.replace(regex, variable[key])
        })
        return str
    }
}

export function langReplaceColor(text, variable) {
    if (variable instanceof Array) {
        let str = text
        variable.map((item) => {
            let match = text.match(/{([^}]+)}/)
            if (match) {
                const key = match[1]
                str = str.replace(/{[^>]+?}/, `<span class="${key}-text">${item}</span>`)
            } else {
                str = str.replace(/{[^>]+?}/, `<span class="red-text">${item}</span>`)
            }
        })
        return str
    }
}

export function yuanPrice(price, limit) {
    price = price || 0
    let money = String((Number(price) * 1000000) / 100000000)
    if (money.indexOf('.') === -1) {
        if (limit) {
            const paddedDecimal = String(0).padEnd(limit, '0')
            return `${money}.${paddedDecimal}`
        } else {
            return `${money}`
        }
    } else {
        const [integerPart, decimalPart] = money.split('.')
        const paddedDecimal = decimalPart.padEnd(2, '0')
        return `${integerPart}.${paddedDecimal}`
    }
}

export function pointsPrice(val) {
    return (Number(val || 0) * 1000000) / 10000
}

export function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0,
            v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
    })
}

