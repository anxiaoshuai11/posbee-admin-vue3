/**
 *@author: Jarvan
 *@date: 2023-04-19 20:24:06
 *@description: 处理营业时间的方法
 *@param:
 */

import { formatAMPM } from '@/utils/time';

export const businessText = {
    data() {
        this.weekArr = [
            //星期一
            { dayNum: 1, label: this.$t('Monday') },
            //星期二
            { dayNum: 2, label: this.$t('Tuesday') },
            //星期三
            { dayNum: 3, label: this.$t('Wednesday') },
            //星期四
            { dayNum: 4, label: this.$t('Thursday') },
            //星期五
            { dayNum: 5, label: this.$t('Friday') },
            //星期六
            { dayNum: 6, label: this.$t('Saturday') },
            //星期日
            { dayNum: 7, label: this.$t('Sunday') }
        ];
        return {
            //临时的时区
            curTimeZone: null
        };
    },
    methods: {
        showBusinessTextFun(val) {
            const { businessTimeList, businessTimeType, businessTime } = val;
            //按天
            if (businessTimeType === 1) {
                return this.setDayText(JSON.parse(businessTime));
            } else {
                //按周
                return this.setWeekText(businessTimeList);
            }
        },
        //天
        setDayText(businessTime) {
            let timeList = [];
            let business = '';
            businessTime.map((obj, index) => {
                let time = formatAMPM(obj.startTime, 'hh:mm:ss am/pm', this.curTimeZone);
                if (index === businessTime.length - 1) {
                    business = `${business} ${time} - ${formatAMPM(obj.endTime, 'hh:mm:ss am/pm', this.curTimeZone)}`;
                } else {
                    business = `${business} ${time} - ${formatAMPM(obj.endTime, 'hh:mm:ss am/pm', this.curTimeZone)} /`;
                }
            });
            this.weekArr.map((item) => {
                timeList.push({
                    weekLabel: item.label,
                    business: business
                });
            });
            return timeList;
        },
        //周
        setWeekText(businessTimeList) {
            let timeList = [];
            let business = '';

            for (let key in businessTimeList) {
                let week = this.weekArr.find((obj) => obj.dayNum === Number(key));
                let business = ``;

                //不营业
                if (businessTimeList[key][0]?.status === 0) {
                    business = business + this.$t('outBusiness');
                    timeList.push({
                        weekLabel: week.label,
                        business: business
                    });
                } else {
                    //正常营业
                    businessTimeList[key].map((obj, index) => {
                        let time = formatAMPM(obj.startTime, 'hh:mm:ss am/pm', this.curTimeZone);
                        if (index === businessTimeList[key].length - 1) {
                            business = `${business} ${time} - ${formatAMPM(obj.endTime, 'hh:mm:ss am/pm', this.curTimeZone)}`;
                        } else {
                            business = `${business} ${time} - ${formatAMPM(obj.endTime, 'hh:mm:ss am/pm', this.curTimeZone)}/`;
                        }
                    });
                    timeList.push({
                        weekLabel: week.label,
                        business: business
                    });
                }
            }
            return timeList;
        }
    }
};
