// 处理多次重复拷贝
export function copyMultipleTimes(str, strName) {
    const regex = new RegExp(`${strName}(\\d+)$`);
    const match = str.match(regex);
    let count = 1;
    if (match) {
        count = parseInt(match[1]) + 1;
        // 移除原始名称中的 `strNameN` 部分
        str = str.replace(regex, '');
    }
    // 构建新的餐品名称
    return `${str} ${strName}${count}`;
}
