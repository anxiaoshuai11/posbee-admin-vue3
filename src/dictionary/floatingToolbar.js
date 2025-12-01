import i18n from '@/libs/i18n';
//字体
export function fontFamilyFun(fontFamily) {
    return [
        { label: 'Arial', href: '' },
        { label: 'Courier New', href: '' },
        { label: 'Times New Roman', href: '' },
        { label: 'Georgia', href: '' },
        { label: 'Verdana', href: '' },
        { label: 'Trebuchet MS', href: '' }
    ];
}
//字号
export function fontSizeFun(fontSize) {
    return [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 44, 48, 60, 72];
}
//对齐
export function alignFun() {
    return [
        { label: i18n.t('alignLeft'), icon: 'AlignLeftIcon', value: 'left' },
        { label: i18n.t('alignCenter'), icon: 'AlignCenterIcon', value: 'center' },
        { label: i18n.t('alignRight'), icon: 'AlignRightIcon', value: 'right' },
        { label: i18n.t('alignJustify'), icon: 'AlignJustifyIcon', value: 'justify' }
    ];
}
