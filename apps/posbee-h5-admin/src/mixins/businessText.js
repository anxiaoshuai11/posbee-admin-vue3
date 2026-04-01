/**
 *@author: Jarvan
 *@date: 2023-04-19 20:24:06
 *@description: 处理营业时间的方法
 *@param:
 */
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
            //按天
            if (val.businessTimeType === 1) {
                return this.setDayText(JSON.parse(val.businessTime));
            } else {
                //按周
                return this.setWeekText(val.businessTimeList);
            }
        },
        //天
        setDayText(businessTime) {
            let timeList = [];
            let business = '';
            businessTime?.map((obj, index) => {
                const date = Date.intlDateTimeFormat({ timestamp: obj.endTime, format: 'YYYY-MM-DD', zone: this.curTimeZone });
                let time = Date.intlDateTimeFormat({ timestamp: obj.startTime, format: 'hh:mm:ss a', zone: this.curTimeZone });
                if (index === businessTime.length - 1) {
                    business = `${business} ${time} - ${Date.intlDateTimeFormat({ timestamp: obj.endTime, format: 'hh:mm:ss a', zone: this.curTimeZone })} ${
                        date == '2024-06-07' ? this.$t('nextDay') : ''
                    }`;
                } else {
                    business = `${business} ${time} - ${Date.intlDateTimeFormat({ timestamp: obj.endTime, format: 'hh:mm:ss a', zone: this.curTimeZone })} ${
                        date == '2024-06-07' ? this.$t('nextDay') : ''
                    }/`;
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
                        let time = Date.intlDateTimeFormat({ timestamp: obj.startTime, format: 'hh:mm:ss a', zone: this.curTimeZone });
                        const date = Date.intlDateTimeFormat({ timestamp: obj.endTime, format: 'YYYY-MM-DD', zone: this.curTimeZone });
                        if (index === businessTimeList[key].length - 1) {
                            business = `${business} ${time} - ${Date.intlDateTimeFormat({ timestamp: obj.endTime, format: 'hh:mm:ss a', zone: this.curTimeZone })} ${
                                date == '2024-06-07' ? this.$t('nextDay') : ''
                            }`;
                        } else {
                            business = `${business} ${time} - ${Date.intlDateTimeFormat({ timestamp: obj.endTime, format: 'hh:mm:ss a', zone: this.curTimeZone })} ${
                                date == '2024-06-07' ? this.$t('nextDay') : ''
                            }/`;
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
