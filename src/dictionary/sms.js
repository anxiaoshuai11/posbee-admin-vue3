import i18n from '@/libs/i18n';
//短信发送的会员范围
export function vipRangeFun(param) {
    return [
        //全部
        { value: 1, label: i18n.t('all'), memberNum: 0 },
        //有积分
        { value: 2, label: i18n.t('havePoint'), memberNum: 0 },
        //无积分
        { value: 3, label: i18n.t('noPoint'), memberNum: 0, points: 0 },
        //积分 ≥ 10
        { value: 4, label: `${i18n.t('integral')} ≥ 10`, memberNum: 0, points: 10 },
        //积分 ≥ 50
        { value: 5, label: `${i18n.t('integral')} ≥ 50`, memberNum: 0, points: 50 },
        //积分 ≥ 100
        { value: 6, label: `${i18n.t('integral')} ≥ 100`, memberNum: 0, points: 100 },
        //积分 ≥ 200
        { value: 7, label: `${i18n.t('integral')} ≥ 200`, memberNum: 0, points: 200 },
        //积分 ≥ 300
        { value: 8, label: `${i18n.t('integral')} ≥ 300`, memberNum: 0, points: 300 },
        //7天内活跃
        { value: 9, label: i18n.t('lessThan7'), memberNum: 0 },
        //30天内活跃
        { value: 10, label: i18n.t('lessThan30'), memberNum: 0 },
        //超过30天未活跃
        { value: 11, label: i18n.t('moreThan30'), memberNum: 0 },
        //超过60天未活跃
        { value: 12, label: i18n.t('moreThan60'), memberNum: 0 },
        //超过90天未活跃
        { value: 13, label: i18n.t('moreThan90'), memberNum: 0 }
    ];
}
