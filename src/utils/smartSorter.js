// utils/smartSorter.js
import { pinyin } from 'pinyin-pro';

function splitChunks(str) {
    const re = /(\d+|[a-zA-Z]+|[\u4e00-\u9fa5]|.)/g;
    return str.match(re) || [];
}

function getSortKey(str) {
    if (!str) return [];

    return splitChunks(str).map((chunk) => {
        if (/^\d+$/.test(chunk)) {
            return { type: 0, label: chunk, value: parseInt(chunk, 10) }; // 整体数字
        } else if (/^[a-zA-Z]+$/.test(chunk)) {
            return { type: 1, label: chunk, value: chunk.toLowerCase().charCodeAt(0) }; // 英文
        } else if (/^[\u4e00-\u9fa5]$/.test(chunk)) {
            const py = pinyin(chunk, { toneType: 'none', removeTone: true }).toLowerCase();
            return { type: 2, label: chunk, value: py.charCodeAt(0) }; // 汉字拼音
        } else {
            return { type: 3, label: chunk, value: chunk.charCodeAt(0) }; // 其他字符
        }
    });
}

function smartCompare(a, b) {
    const ak = getSortKey(a);
    const bk = getSortKey(b);
    const len = Math.max(ak.length, bk.length);

    for (let i = 0; i < len; i++) {
        const ai = ak[i] || { type: 4, value: 0 };
        const bi = bk[i] || { type: 4, value: 0 };
        if (ai.type !== bi.type) return ai.type - bi.type;
        if (ai.value !== bi.value) return ai.value - bi.value;
    }
    return 0;
}

/**
 * 创建排序函数
 * @param {string} key 字段名
 * @param {boolean} desc 是否降序
 */
export function createSmartSorter(key, desc = false) {
    return (a, b) => {
        const result = smartCompare(a[key], b[key]);
        return desc ? -result : result;
    };
}
