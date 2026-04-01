<template>
    <div class="flex-row justify-content-between align-items-center">
        <!--开始日期 / 结束日期-->
        <v-select v-model="shortcutValue" label="label" class="w-136 flex-shrink-0 flex-grow-0 mr-sm-12 mr-md-12 mr-lg-24" :options="options" :clearable="false" />
        <el-date-picker
            style="width: 200px"
            v-model="dateValue"
            type="datetimerange"
            align="right"
            ref="datePicker"
            class="flex-fill"
            :start-placeholder="$t('startDate')"
            :end-placeholder="$t('endDate')"
            :picker-options="pickerOptions"
            format="yyyy-MM-dd hh:mm:ss A"
            :default-time="['00:00:00', '23:59:59']"
            :clearable="false"
        />
    </div>
</template>

<script>
//组件封装：快速时间选择器（用在了报表页面和评价页面）
import { langReplace } from '@/utils/tools';
export default {
    props: {
        //时间右侧
        datePicker: Array,
        //时间左侧select内容
        shortcuts: Array,
        //时间左侧索引
        shortValue: {
            type: Number,
            default: () => 0
        },
        //限制天数量
        disabledDays: {
            type: Number,
            default: () => 180
        }
    },
    data() {
        return {
            dateWatch: true,
            shortcutWatch: true,
            dateValue: this.datePicker,
            options: this.shortcuts,
            shortcutValue: this.shortcuts[this.shortValue],
            selectDate: '',
            pickerOptions: {
                disabledDate: (time) => {
                    if (this.selectDate !== '') {
                        const oneDay = 24 * 3600 * 1000;
                        const disabledDays = (this.disabledDays - 1) * oneDay;
                        const minTime = this.selectDate - disabledDays;
                        const maxTime = this.selectDate + disabledDays;
                        return time.getTime() < minTime || time.getTime() > maxTime;
                    }
                },
                onPick: ({ maxDate, minDate }) => {
                    this.selectDate = minDate ? minDate.getTime() : '';
                    if (maxDate) {
                        this.selectDate = '';
                    }
                }
            }
        };
    },
    watch: {
        shortValue: {
            handler(newVal) {
                this.shortcutValue = this.shortcuts[newVal];
                this.$emit('changeTime');
            }
        },
        datePicker: {
            handler(newVal, oldVal) {
                // 大于 180 天 报错 恢复上一次值 只针对自定义
                if (!this.shortcutValue?.time && new Date(newVal[1]).getTime() - new Date(newVal[0]).getTime() > this.disabledDays * 24 * 60 * 60 * 1000) {
                    this.dateValue = oldVal;
                    this.$message.error(this.langReplace(this.$t('exceed180daysTip'), [this.disabledDays]));
                } else {
                    this.dateValue = newVal;
                }
            }
        },
        shortcutValue: {
            handler(newVal) {
                if (!newVal) {
                    this.shortcutValue = { label: this.$t('diy') };
                }

                if (this.dateWatch) {
                    this.shortcutWatch = false;
                    if (newVal && newVal.value === 'diy') {
                        //确保值更新后在聚焦
                        setTimeout(() => {
                            this.$refs.datePicker.focus();
                        }, 500);
                    } else {
                        const shortValue = this.shortcuts?.findIndex((item) => item?.value == newVal?.value);
                        this.$emit('shortChange', shortValue);
                        this.dateValue = newVal.time;
                        this.$emit('update:date-picker', newVal.time);
                    }
                    // 联动时防止进行二次更新
                    setTimeout(() => {
                        this.shortcutWatch = true;
                    }, 200);
                }
            },
            immediate: true
        },
        dateValue(newVal) {
            if (this.shortcutWatch) {
                this.dateWatch = false;
                let isDiy = true;
                if (newVal) {
                    this.shortcuts.forEach((item) => {
                        let startTime = Date.convertToTimeStringInTimezone({ timeString: item.time[0], format: 'YYYY-MM-DD hh:mm:ss A' });
                        let endTime = Date.convertToTimeStringInTimezone({ timeString: item.time[1], format: 'YYYY-MM-DD hh:mm:ss A' });
                        if (item.time.toString() === newVal.toString()) {
                            this.shortcutValue = item;
                            isDiy = false;
                        } else if (item.time.length > 0 && startTime - newVal[0].valueOf() === 0 && endTime - newVal[1].valueOf() === 999) {
                            this.shortcutValue = { label: item.label };
                            isDiy = false;
                        }
                    });
                }
                if (isDiy) this.shortcutValue = { label: this.$t('diy') };
                this.$emit('update:date-picker', newVal);
                // 联动时防止进行二次更新
                setTimeout(() => {
                    this.dateWatch = true;
                    this.$emit('changeTime');
                }, 500);
            }
        }
    },
    methods: {
        langReplace,
        setDataValue(val) {
            this.dateValue = val;
        },
        setShortcutValue(val) {
            this.shortcutValue = val;
        }
    }
};
</script>

<style lang="scss">
.el-picker-panel .el-picker-panel__footer .el-picker-panel__link-btn.el-button--text {
    display: none;
}
</style>
