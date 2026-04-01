<template>
    <Modal :value="visible" @input="visible = $event" :showBtn="false" :title="$t('pleaseSelect')" contentPadding="0" width="320px" @close="visible = false">
        <template #content>
            <div class="wrapper">
                <div class="wrapper--pickerWrp" :key="datepopupKey">
                    <van-picker
                        class="wrapper--pickerWrp-picker"
                        :columns="pickerColumns"
                        :show-toolbar="false"
                        @change="onVanPickerChange"
                    />
                </div>
                <div class="wrapper--submitWrp">
                    <button type="button" class="wrapper--submitWrp-submit" @click="submitFun">{{ $t('confirm') }}</button>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
import Modal from '@/components/Modal/Modal.vue';
import { Picker as VanPicker } from 'vant';
import 'vant/es/picker/style';
import { checkTodayOrNextday, generateTimeList, zoneDate, convertToTimeStringInTimezone, intlDateTimeFormat } from '@/utils/time.js';
import dayjs from 'dayjs';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useSettingStore } from '@/store/setting'
export default {
    components: {
        Modal,
        'van-picker': VanPicker
    },
    props: {
        activeId: {
            type: Number,
            default: 3
        }
    },
    data() {
        return {
            visible: false,
            defaultValue: [0, 0],
            indicatorStyle: `height: 50px;`,
            showPicker: true,
            month: null,
            day: null,
            timeList: [],
            date: null,
            datepopupKey: 'datepopupKey',
            dateList: [],
            weekAvailableTimeVOList: [],
            normalTimeList: [],
            takeoutTimeList: []
        };
    },
    computed: {
        weekAvailableTimeVO() { return useMerchaStore().weekAvailableTimeVO },
        takeoutTime() { return useMerchaStore().takeoutTime },
        merchantInfo() { return useMainStore().merchantInfo },
        orderBasicSettings() { return useSettingStore().orderBasicSettings },
        businessHours() { return useMerchaStore().businessHours },
        resetWeekAvailableTimeVO() { return useMerchaStore().resetWeekAvailableTimeVO },
        pickerColumns() {
            let list_1 = this.dateList?.map((date) => {
                return {text: date, value: date}
            })
            let list_2 = this.timeList?.map((date) => {
                return {text: date, value: date}
            })
            return [list_1, list_2];
        }
    },
    watch: {
        visible: {
            handler() {
                this.timeList = this.activeId == 2 ? this.takeoutTimeList : this.normalTimeList;
                this.datepopupKey = 'datepopupKey' + Math.random();
                // this.changeDay(0);
            },
            deep: true
        }
    },
    mounted() {
        //仅展示近12个月的积分记录，查看更多请选择时间
        this.dateList = [...new Set(this.getBusinessHours())];
        this.changeDay(0);
        this.timeFormat([0, 0]);
    },

    methods: {
        onVanPickerChange({selectedIndexes}) {
            if (this.dateList[selectedIndexes[0]] !== this.month) {
                this.changeDay(selectedIndexes[0]);
            }
            this.timeFormat(selectedIndexes);
            this.defaultValue = selectedIndexes;
        },
        //修改日期
        changeDay(target) {
            const targetDate = this.dateList[target];
            const item = this.weekAvailableTimeVOList.find((item) =>
                item.some((item1) => {
                    const format = this.isThisYear(item1.startTime) ? 'M/D' : 'YYYY/M/D';
                    return checkTodayOrNextday(item1.startTime, format) === targetDate;
                })
            );
            const array = [];
            const takeoutArray = [];
            if (item) {
                item.forEach((tar) => {
                    array.push([...this.generateTimeListWithCurrentTime(tar.startTime, tar.endTime, this.orderBasicSettings?.estimatesTime || 0)]);
                    takeoutArray.push([...this.generateTimeListWithCurrentTime(tar.startTime, tar.endTime, this.takeoutTime ? this.takeoutTime : (this.orderBasicSettings?.estimatesTime || 0))]);
                });
            }
            this.normalTimeList = [...new Set(array.flat())];
            this.takeoutTimeList = [...new Set(takeoutArray.flat())];
            this.timeList = this.activeId == 2 ? this.takeoutTimeList : this.normalTimeList;
        },
        submitFun() {
            this.$emit('confirmTime', {
                month: this.month,
                day: this.day
            });
            // this.visible = false;
        },
        timeFormat(val) {
            this.month = this.dateList[val[0]];

            this.day = this.timeList[val[1]];
            // 获取年
            let year = dayjs().year() + '-';
            // 整合时间方便转为时间戳
            this.date = year + this.month.replace(/今天|明天|Today|Tomorrow|Hoy|Mañana/g, '') + ' ' + this.day;
            // 存放预定时间
            // this.appointmentTime = returnTimeToLocal(date);
            // this.timestamp = dayjs(date, 'YYYY-M-D HH:mm A').valueOf();
        },
        changeFirst() {
            return;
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
                    // console.log('target',target)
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
.wrapper {
    width: 100%;
    max-height: 100vh;
    padding-top: 16.5px;
    box-sizing: border-box;

    &--headerWrp {
        width: 100%;
        padding: 0 0 12.5px 10px;
        box-sizing: border-box;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 0.5px solid #dfdfdf;
        .text {
            font-weight: 500;
            font-size: 18px;
            line-height: 25px;
            color: #333333;
            margin-left: 15px;
        }

        .icon {
            width: 24px;
            height: 24px;
            margin: 0;
            margin-right: 15px;
        }
    }

    &--dateWrp {
        width: 100%;
        height: 50px;
        display: flex;
        align-items: center;
        color: #333333;
        margin: 15px 0 11px 0;
        justify-content: center;
        .text {
            font-weight: 500;
            font-size: 15px;
            line-height: 21px;
        }

        &-date {
            width: 140px;
            height: inherit;
            background-color: #f2f3f5;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 7.5px;
        }

        .date-active {
            color: #7469f4;
        }

        &-to {
            font-weight: 400;
            font-size: 14px;
            line-height: 20px;
            margin: 0 8px;
            text-align: center;
        }
    }

    &--pickerWrp {
        width: 100%;
        height: 30vh;
        margin-top: 11px;
        padding: 0 15px;
        box-sizing: border-box;

        &-picker {
            width: inherit;
            height: inherit;
            background-color: #fff;
        }
    }

    &--submitWrp {
        width: 100%;
        height: 40px;
        padding: 0 16px;
        box-sizing: border-box;
        margin-top: 20px;
        margin-bottom: 20px;
        display: flex;
        justify-content: center;

        &-submit {
            width: 140px;
            height: inherit;
            background-color: #7469f4;
            color: #ffffff;
            font-size: 14px;
            font-weight: 500;
            border: none;
            border-radius: 30px;
        }
    }
}

.activesBefore {
    font-size: 16px !important;

    font-weight: 600;
}

.activesAfter {
    font-size: 16px !important;
    font-weight: 600;
}

:deep(.u-popup__content) {
    width: 320px;
}

:deep(.van-picker-column__item) {
    line-height: 50px;
    text-align: center;
    font-size: 15px;
    color: #b5b5b5;
}

:deep(.van-picker-column__item--selected) {
    color: #333333;
    font-size: 16px;
    font-weight: 600;
}

:deep(.van-picker__mask) {
    background-image: linear-gradient(180deg, hsla(0, 0%, 100%, 0.9), hsla(0, 0%, 100%, 0.45)), linear-gradient(0deg, hsla(0, 0%, 100%, 0.9), hsla(0, 0%, 100%, 0.45));
}

:deep(.van-picker__frame) {
    background-color: rgba(182, 173, 229, 0.2);
}
</style>
