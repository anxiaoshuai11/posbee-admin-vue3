import i18n from '@/libs/i18n';
//评分
export function ratingOptionsFun() {
    return [
        { label: i18n.t('all'), value: '' },
        { label: i18n.t('star_5'), value: '5' },
        { label: i18n.t('star_4'), value: '4' },
        { label: i18n.t('star_3'), value: '3' },
        { label: i18n.t('star_2'), value: '2' },
        { label: i18n.t('star_1'), value: '1' }
    ];
}
//差评
export function notifyLowOptionsFun() {
    return [
        { label: i18n.t('upToStars_5'), value: '5' },
        { label: i18n.t('upToStars_4'), value: '4' },
        { label: i18n.t('upToStars_3'), value: '3' },
        { label: i18n.t('upToStars_2'), value: '2' },
        { label: i18n.t('star_1'), value: '1' }
    ];
}
