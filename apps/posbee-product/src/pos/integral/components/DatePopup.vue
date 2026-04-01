<template>
    <van-popup v-model:show="visible" round class="date-popup" :overlay="true" :close-on-click-overlay="true">
        <div class="wrapper">
            <div class="wrapper--headerWrp">
                <span class="text">{{ $t('pleaseSelect') }}</span>
                <img class="icon" src="../../../assets/images/common/icon_modal_close.png" @click="visible = false" alt="close icon" />
            </div>
            <div class="wrapper--dateWrp">
                <div class="wrapper--dateWrp-date" :class="setDateActive(startDate)" @click="changeDateType('start')">
                    <span class="text">{{ startDate.year }}-{{ startDate.month }}</span>
                </div>
                <div class="wrapper--dateWrp-to">{{ $t('to') }}</div>
                <div class="wrapper--dateWrp-date" :class="setDateActive(endDate)" @click="changeDateType('end')">
                    <span class="text">{{ endDate.year }}-{{ endDate.month }}</span>
                </div>
            </div>
            <div class="wrapper--pickerWrp">
                <van-picker
                    ref="vantPicker"
                    class="wrapper--pickerWrp-picker"
                    :columns="pickerColumns"
                    @change="onPickerChange"
                />
            </div>
            <div class="wrapper--submitWrp">
                <button class="wrapper--submitWrp-submit" type="button" @click="submitFun">{{ $t('confirm') }}</button>
            </div>
        </div>
    </van-popup>
</template>

<script>
export default {
    data() {
        const date = this.$dayjs();
        const years = [];
        const year = date.year();
        const months = [];
        const month = date.month() + 1;
        for (let i = 1990; i <= date.year(); i++) {
            years.push(i);
        }
        for (let i = 1; i <= 12; i++) {
            if (String(i).length === 1) {
                months.push(`0${i}`);
            } else {
                months.push(String(i));
            }
        }
        return {
            visible: false,
            years,
            year,
            months,
            month,
            submitTimer: null,
            startDate: {
                type: 'start',
                year: '',
                month: '',
                active: false
            },
            endDate: {
                type: 'end',
                year: '',
                month: '',
                active: true
            }
        };
    },
    computed: {
        curMonnth() {
            return String(this.month).length === 1 ? `0${this.month}` : this.month;
        },
        getMonths() {
            if (Number(this.startDate.year) === this.year && this.startDate.active) {
                return this.months.slice(0, this.month);
            }
            if (Number(this.endDate.year) === this.year && this.endDate.active) {
                return this.months.slice(0, this.month);
            }
            return this.months;
        },
        pickerColumns() {
            return [
                {
                    values: this.years.map((item) => String(item))
                },
                {
                    values: this.getMonths
                }
            ];
        }
    },
    mounted() {
        //仅展示近12个月的积分记录，查看更多请选择时间
        let startStamp = this.$dayjs().subtract(12, 'month').valueOf();
        this.startDate.year = this.$dayjs(startStamp).format('YYYY');
        this.startDate.month = this.$dayjs(startStamp).format('MM');

        this.endDate.year = this.year;
        this.endDate.month = this.curMonnth;
        this.initPickerDate(this.endDate);
    },
    methods: {
        //初始化picker选择
        initPickerDate(obj) {
            const yearIndex = this.years.findIndex((item) => String(item) === String(obj.year));
            const monthIndex = this.getMonths.findIndex((item) => item === obj.month);
            const picker = this.$refs.vantPicker;
            if (!picker) {
                return;
            }
            if (yearIndex >= 0) {
                picker.setColumnIndex(0, yearIndex);
            }
            if (monthIndex >= 0) {
                picker.setColumnIndex(1, monthIndex);
            }
        },
        setDateActive(item) {
            return item.active ? 'date-active' : '';
        },
        changeDateType(type) {
            if (type === 'start') {
                this.startDate.active = true;
                this.endDate.active = false;
                this.initPickerDate(this.startDate);
            }
            if (type === 'end') {
                this.endDate.active = true;
                this.startDate.active = false;
                this.initPickerDate(this.endDate);
            }
        },
        onPickerChange({ selectedValues }) {
            const [selectedYear, selectedMonth] = selectedValues || [];
            if (!selectedYear || !selectedMonth) {
                return;
            }
            if (this.startDate.active) {
                this.startDate.year = selectedYear;
                this.startDate.month = selectedMonth;
            }
            if (this.endDate.active) {
                this.endDate.year = selectedYear;
                this.endDate.month = selectedMonth;
            }
        },
        submitFun() {
            if (this.submitTimer) {
                clearTimeout(this.submitTimer);
            }
            this.submitTimer = setTimeout(() => {
                // 判断结束时间是否早于开始时间
                const isEndBeforeStart = this.isEndTimeBeforeStartTime(this.startDate, this.endDate);
                // 根据判断结果生成相应的日期数据
                const data = isEndBeforeStart ? this.generateDateData(this.endDate, this.startDate) : this.generateDateData(this.startDate, this.endDate);

                this.$emit('selectTime', data);
                // 如果结束时间早于开始时间，交换开始和结束时间
                if (this.isEndTimeBeforeStartTime(this.startDate, this.endDate)) {
                    const temp = this.startDate;
                    this.startDate = this.endDate;
                    this.endDate = temp;
                }
                this.changeDateType('end');
                this.visible = false;
            }, 300);
        },
        // 获取指定年份和月份的天数
        getDaysInMonth(year, month) {
            // 构建日期对象并获取指定月份的天数
            return this.$dayjs(`${year}-${month}`).daysInMonth();
        },
        // 判断结束时间是否早于开始时间（仅比较年份和月份）
        isEndTimeBeforeStartTime(startTime, endTime) {
            const startDayjs = this.$dayjs(`${startTime.year}-${startTime.month}`);
            const endDayjs = this.$dayjs(`${endTime.year}-${endTime.month}`);
            return endDayjs.isBefore(startDayjs);
        },
        // 生成包含起始时间和结束时间的数据对象。
        generateDateData(startDate, endDate) {
            const day = this.getDaysInMonth(endDate.year, endDate.month);
            const data = {
                startTime: `${startDate.year}-${startDate.month}-01`,
                endTime: `${endDate.year}-${endDate.month}-${day}`
            };
            return data;
        }
    }
};
</script>

<style lang="scss" scoped>
.date-popup {
    width: 360px;
    max-width: calc(100vw - 32px);
    border-radius: 16px;
    overflow: hidden;
}

.wrapper {
    width: 100%;
    max-height: 80vh;
    padding: 16px 16px 20px;
    box-sizing: border-box;
    background: #fff;

    &--headerWrp {
        width: 100%;
        padding: 0 0 14px 8px;
        box-sizing: border-box;
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-bottom: 0.5px solid #ececf0;

        .text {
            font-weight: 500;
            font-size: 32px;
            line-height: 44px;
            color: #333333;
            transform: scale(0.5);
            transform-origin: left center;
            width: 200%;
        }

        .icon {
            width: 24px;
            height: 24px;
            margin: 0;
            opacity: 0.45;
        }
    }

    &--dateWrp {
        width: 100%;
        height: 52px;
        display: flex;
        align-items: center;
        color: #333333;
        margin: 14px 0 12px;
        justify-content: center;

        .text {
            font-weight: 500;
            font-size: 22px;
            line-height: 30px;
            transform: scale(0.5);
            transform-origin: center;
        }

        &-date {
            width: 136px;
            height: 52px;
            background-color: #f3f4f8;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            color: #333;
        }

        .date-active {
            color: #6f63f6;
        }

        &-to {
            font-weight: 400;
            font-size: 24px;
            line-height: 32px;
            margin: 0 10px;
            text-align: center;
            color: #666;
            transform: scale(0.5);
        }
    }

    &--pickerWrp {
        width: 100%;
        height: 256px;
        margin-top: 6px;
        background: #f3f4f8;
        border-radius: 8px;
        overflow: hidden;

        &-picker {
            width: 100%;
            height: 100%;
        }
    }

    &--submitWrp {
        width: 100%;
        height: 40px;
        padding: 0 16px;
        box-sizing: border-box;
        margin-top: 20px;
        margin-bottom: 2px;
        display: flex;
        justify-content: center;

        &-submit {
            width: 144px;
            height: 40px;
            background: linear-gradient(90deg, #7469f4, #6a5ef0);
            color: #ffffff;
            font-size: 14px;
            font-weight: 500;
            border: none;
            border-radius: 999px;
        }
    }

    :deep(.van-picker) {
        --van-picker-background: #f3f4f8;
        --van-picker-mask-color: linear-gradient(180deg, rgba(243, 244, 248, 0.95), rgba(243, 244, 248, 0.6)),
            linear-gradient(0deg, rgba(243, 244, 248, 0.95), rgba(243, 244, 248, 0.6));
    }

    :deep(.van-picker__columns) {
        height: 100%;
    }

    :deep(.van-picker-column__item) {
        color: #b8b8bf;
        font-size: 17px;
    }

    :deep(.van-picker-column__item--selected) {
        color: #333;
        font-weight: 500;
    }

    :deep(.van-picker__frame) {
        left: 0;
        right: 0;
        margin: 0 0;
        background: #e9eaef;
        border-top: 1px solid #e2e2e8;
        border-bottom: 1px solid #e2e2e8;
    }
}
</style>
