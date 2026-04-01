<template>
    <div v-if="show" class="u-overlay" @click.self="overlay">
        <div class="warp" role="dialog">
            <div class="top">
                <div class="title">
                    {{ $t('notification') }}
                </div>
                <div class="icon" @click="close">
                    <img class="image" src="@/assets/images/common/icon_modal_close.png" alt="close icon" />
                </div>
            </div>
            <div class="content" v-if="!isOpeningHours">
                {{ $t('resting') }}
                <div class="text" v-if="merchantInfo.orderAheadEnable">{{ $t('reserveOtherTime') }}</div>
            </div>
            <div class="takemeal--box" v-if="merchantInfo.orderAheadEnable">
                <div class="takefood">
                    {{ this.orderMode !== 2 ? $t('selectPickupTime') : $t('deliveryTime') }}
                </div>
                <uni-data-select class="uniSelect" :placeholder="$t('pleaseSelect')" :emptyTips="$t('notAvailable')" v-model="dayValue" :localdata="dayList" @change="changeDay"></uni-data-select>
                <uni-data-select class="uniSelect" :placeholder="$t('pleaseSelect')" :emptyTips="$t('notAvailable')" v-model="timeValue" :localdata="timeList"></uni-data-select>
            </div>
            <div class="rect" @click="confirm">{{ $t('confirm') }}</div>
        </div>
    </div>
</template>

<script>
import UniDataSelect from './uni-data-select.vue';
import { checkTodayOrNextday, generateTimeList, zoneDate, convertToTimeStringInTimezone, intlDateTimeFormat } from '@/utils/time.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useSettingStore } from '@/store/setting'

export default {
    components: {
        UniDataSelect
    },
    props: {
        show: {
            type: Boolean,
            default: false
        },
        // 是否开启遮罩层点击
        maskClickAble: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            estimatesTime: 0,
            timestamp: 0,
            columnData: [[]],
            dayValue: 0,
            timeValue: 0,
            timeList: [],
            dateList: [],
            weekAvailableTimeVOList: []
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        weekAvailableTimeVO() { return useMerchaStore().weekAvailableTimeVO },
        orderBasicSettings() { return useSettingStore().orderBasicSettings },
        openingHours() { return useMainStore().openingHours },
        isOpeningHours() { return useMainStore().isOpeningHours },
        orderMode() { return useMainStore().orderMode },
        businessHours() { return useMerchaStore().businessHours },
        resetWeekAvailableTimeVO() { return useMerchaStore().resetWeekAvailableTimeVO },
        appointment() {
            let value;
            if (this.timestamp) {
                //value = uni.$u.timeFormat(this.timestamp, 'mm/dd hh:MM')
                value = this.$dayjs(this.timestamp).format('MM/DD HH:mm');
            } else {
                value = this.$t('pleaseSelect');
            }
            return value;
        },
        dayList() {
            let array = [];
            for (let i = 0; i < this.dateList.length; i++) {
                array.push({
                    value: i,
                    text: this.dateList[i]
                });
            }
            return array;
        }
    },
    mounted() {},
    watch: {
        show(newVal) {
            if (newVal) {
                this.dateList = [...new Set(this.getBusinessHours())];
                this.dayValue = 0;
                this.changeDay(0);
            }
        }
    },
    methods: {
        setAppointmentTime(...args) { return useMerchaStore().setAppointmentTime(...args) },
        getOrderSettingBase(...args) { return useSettingStore().getOrderSettingBase(...args) },
        // 点击遮罩层触发
        overlay() {
            if (this.maskClickAble) {
                // this.$emit('update:show', false)
                this.noticeFather(false);
            }
        },
        // 点击确认按钮触发
        confirm() {
            this.timeFormat();
            if (this.appointmentTime) {
                this.setAppointmentTime(this.appointmentTime);
            }
            // this.$emit('update:show', false)
            this.noticeFather(false);
            this.$emit('confirm');
        },
        // 点击关闭图标触发
        close() {
            // this.$emit('update:show', false)
            this.noticeFather(false);
            this.$emit('close');
        },
        // 传递数据给父组件，进行双向绑定
        noticeFather(show) {
            this.$emit('update:show', show);
        },
        //获取时间
        timeFormat() {
            let month = this.dayList.length ? this.dayList[this.dayValue].text : [];
            let day = this.timeList.length ? this.timeList[this.timeValue].text : [];
            // 获取年
            let year = zoneDate().year() + '-';
            // 整合时间方便转为时间戳
            let date = month.replace(/今天|明天|Today|Tomorrow|Hoy|Mañana/g, '').length > 6 ? month + ' ' + day : year + month.replace(/今天|明天|Today|Tomorrow|Hoy|Mañana/g, '') + ' ' + day;
            // 存放预定时间
            date = String(date).replace(/-/g, '/');
            this.appointmentTime = convertToTimeStringInTimezone({ timeString: date, format: 'YYYY/M/D hh:mm A' });
            this.timestamp = this.$dayjs(date, 'YYYY-M-D HH:mm A').valueOf();
        },
        changeDay(target) {
            let item = this.weekAvailableTimeVOList.filter((item) => {
                let starTime = item.map((item1) => {
                    let format = this.isThisYear(item1.startTime) ? 'M/D' : 'YYYY/M/D';
                    return checkTodayOrNextday(item1.startTime, format);
                })[0];

                return starTime == this.dateList[target];
            })[0];
            let array = [];
            item &&
                item.length &&
                item.map((tar) => {
                    array.push([...this.generateTimeListWithCurrentTime(tar.startTime, tar.endTime, this.orderBasicSettings?.estimatesTime || 0)]);
                });
            let newArr = [...new Set(array.flat())];
            let list = [];
            for (let i = 0; i < newArr.length; i++) {
                list.push({
                    value: i,
                    text: newArr[i]
                });
            }
            this.timeList = list;
        },
        getBusinessHours() {
            const timestamp = zoneDate().add(2, 'month').valueOf(); // 转换为时间戳（毫秒）
            let weekAvailableTimeVO = JSON.parse(JSON.stringify(this.resetWeekAvailableTimeVO));

            //用新的跨天的数组去遍历生成两个月数据
            let timeList = [];
            const { pauseBusinessType, recoverBusinessTime } = this.merchantInfo;
            // 暂停营业半个小时
            // if (pauseBusinessType === 2) {
            //     const [item1] = weekAvailableTimeVO;
            //     item1.forEach((item) => {
            //         // 找到当前所在的营业时间端，修改开始营业时间
            //     });
            //     weekAvailableTimeVO.shift();
            //     weekAvailableTimeVO.unshift(item1);
            // }
            //  暂停营业，一天
            for (let i = 0; i < 12; i++) {
                weekAvailableTimeVO.forEach((target) => {
                    // 深拷贝 target，确保不会修改原对象
                    let state = true;
                    let copiedTarget = JSON.parse(JSON.stringify(target));
                    copiedTarget.forEach((tar) => {
                        // 用“YYYY-MM-DD + 原始时分秒”字符串拼接 + 时区转换的方式生成新时间戳
                        if (tar.startTime && tar.endTime) {
                            const originalStart = zoneDate({ timestamp: tar.startTime });
                            const originalEnd = zoneDate({ timestamp: tar.endTime });
                            // 时分秒，保证两位数
                            const startTimeFormat = intlDateTimeFormat({ timestamp: tar.startTime || zoneDate().valueOf(), format: 'HH:mm:ss' });
                            const endTimeFormat = intlDateTimeFormat({ timestamp: tar.endTime || zoneDate().valueOf(), format: 'HH:mm:ss' });
                            // 以“原日期的正午(12:00)”为基准避开DST，再加 i*7 天，取 YYYY-MM-DD
                            const startDateStr = zoneDate({
                                timestamp: convertToTimeStringInTimezone({
                                    timeString: `${originalStart.format('YYYY-MM-DD')} 12:00:00`,
                                    format: 'YYYY-MM-DD HH:mm:ss'
                                })
                            })
                                .add(i * 7, 'day')
                                .format('YYYY-MM-DD');

                            const endDateStr = zoneDate({
                                timestamp: convertToTimeStringInTimezone({
                                    timeString: `${originalEnd.format('YYYY-MM-DD')} 12:00:00`,
                                    format: 'YYYY-MM-DD HH:mm:ss'
                                })
                            })
                                .add(i * 7, 'day')
                                .format('YYYY-MM-DD');

                            const newStart = convertToTimeStringInTimezone({
                                timeString: `${startDateStr} ${startTimeFormat}`,
                                format: 'YYYY-MM-DD HH:mm:ss'
                            });

                            const newEnd = convertToTimeStringInTimezone({
                                timeString: `${endDateStr} ${endTimeFormat}`,
                                format: 'YYYY-MM-DD HH:mm:ss'
                            });

                            tar.startTime = newStart;
                            tar.endTime = newEnd;
                            state = tar.startTime < timestamp && tar.endTime < timestamp;
                        }
                    });

                    if (state) {
                        timeList.push(copiedTarget);
                    }
                });
            }
            if (pauseBusinessType === 3) {
                // 删除第一个营业时间
                timeList.forEach((item, index, array) => {
                    array[index] = item.filter((item1) => {
                        const startTime = zoneDate({ timestamp: item1.startTime });
                        const dayjsRecoverBusinessTime = zoneDate({ timestamp: recoverBusinessTime });
                        return startTime.isAfter(dayjsRecoverBusinessTime) || startTime.isSame(dayjsRecoverBusinessTime, 'minute');
                    });
                });
            }
            //将层排序兼容浏览器
            this.weekAvailableTimeVOList = timeList.sort((a, b) => {
                return a[0].startTime - b[0].startTime;
            });

            return this.setTime(this.weekAvailableTimeVOList);
        },

        // 店铺营业时间
        setTime(weekAvailableTimeVO) {
            // 暂停营业类型 0:恢复营业 1:永久暂停 2:暂停半小时 3:暂停一天
            const { pauseBusinessType, recoverBusinessTime } = this.merchantInfo;
            // 暂停营业半个小时
            if (pauseBusinessType === 2) {
                const [item1] = weekAvailableTimeVO;
                item1.forEach((item) => {
                    // 找到当前所在的营业时间端，修改开始营业时间
                    if (zoneDate().isBetween(item.startTime, item.endTime)) {
                        item.startTime = recoverBusinessTime;
                    }
                });
                weekAvailableTimeVO.shift();
                weekAvailableTimeVO.unshift(item1);
            }

            return weekAvailableTimeVO
                .flat()
                .filter((item) => item?.startTime && item?.endTime)
                .sort((a, b) => a.startTime - b.startTime)
                .map((item) => {
                    let isTime = this.generateTimeListWithCurrentTime(item.startTime, item.endTime, 10).some((item) => item?.length);
                    if (!isTime) {
                        return null;
                    }
                    let format = this.isThisYear(item.startTime) ? 'M/D' : 'YYYY/M/D';
                    return checkTodayOrNextday(item.startTime, format);
                })
                .filter((item) => item);
        },
        generateTimeListWithCurrentTime(startTime, endTime, intervalTime) {
            let currentTime = zoneDate();
            const increase = 15;
            if (!startTime || !endTime) {
                return [];
            }
            if (currentTime.isBetween(startTime, endTime)) {
                // 生成当前时间内的时间列表
                return generateTimeList(currentTime.valueOf(), endTime, increase, intervalTime + 15);
            }

            if (currentTime.isBefore(startTime)) {
                // 生成当前时间之前的时间列表
                return generateTimeList(startTime, endTime, increase, intervalTime);
            }

            return [];
        },

        isThisYear(timestamp) {
            const now = new Date();
            const currentYear = now.getFullYear(); // 当前年份

            const date = new Date(timestamp);
            const yearOfTimestamp = date.getFullYear(); // 时间戳对应的年份
            return currentYear === yearOfTimestamp; // 判断是否是今年
        }
    }
};
</script>

<style lang="scss" scoped>
.u-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.6);
    z-index: 999;
}

.warp {
    width: 343px;
    min-height: 213.5px;
    padding: 0 16px 32px;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    background-color: #fff;
    border-radius: 8px;
    box-sizing: border-box;
}

.top {
    width: 343px;
    min-height: 54px;
    margin-bottom: 32px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e6e6e6;
    box-sizing: border-box;

    .title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
    }

    .icon {
        width: 24px;
        height: 24px;

        .image {
            width: 100%;
            height: 100%;
        }
    }
}

.content {
    flex: 1;
    margin-bottom: 32px;
    display: flex;
    justify-content: center;
    flex-direction: column;
    font-size: 16px;
    color: #333;

    .text {
        font-size: 14px;
        color: #999;
    }
}

.takemeal--box {
    width: 100%;
    .takefood {
        color: #666666;
        font-size: 14px;
        font-weight: 400;
        text-align: left;
        padding-left: 16px;
    }

    .rightbox {
        width: 255px;
        display: flex;
        flex-direction: column;
        align-items: flex-start;

        .select {
            color: #b3b3b3;
            font-size: 14px;
            font-weight: 400;
        }
    }

    .righticon {
        width: 20px;
        height: 20px;

        & > image {
            width: 100%;
            height: 100%;
        }
    }
}

.rect {
    width: 100px;
    padding: 10px 12px;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    background-color: #7469f4;
    border-radius: 21px;
    margin-top: 29px;
}
.uniSelect {
    width: 100%;
    margin-top: 10px;
}
</style>
