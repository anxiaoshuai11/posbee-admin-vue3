import i18n from '@/libs/i18n';
//发送类型
export function emailCampaignStatusOptions() {
    return [
        { label: i18n.t('all'), value: '' },
        { label: i18n.t('sent'), value: 1 },
        { label: i18n.t('scheduled'), value: 2 },
        { label: i18n.t('draft'), value: 3 }
    ];
}
//邮件类型
export function emailTypeOptionsFun() {
    return [
        { label: i18n.t('all'), value: '' },
        { label: 'One-Time', value: 1 },
        { label: 'Automatic', value: 2 }
    ];
}
