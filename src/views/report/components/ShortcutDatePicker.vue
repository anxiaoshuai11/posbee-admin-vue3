<template>
    <div class="flex-row justify-content-between align-items-center">
        <!--开始日期 / 结束日期-->
        <v-select v-model="shortcutValue" label="label" class="w-136 flex-shrink-0 flex-grow-0 mr-sm-12 mr-md-12 mr-lg-24" :options="options" :clearable="false" />
        <el-date-picker
            style="min-width: 450px"
            v-model="dateValue"
            type="datetimerange"
            align="right"
            ref="datePicker"
            class="flex-fill"
            :start-placeholder="$t('startDate')"
            :end-placeholder="$t('endDate')"
            format="yyyy-MM-dd hh:mm:ss A"
            :default-time="['00:00:00', '23:59:59']"
            :clearable="false"
        />
    </div>
</template>

<script>
export default {
    props: {
        datePicker: Array,
        shortcuts: Array,
        shortValue: {
            type: Number,
            default: () => 0
        }
    },
    data() {
        return {
            dateWatch: true,
            shortcutWatch: true,
            dateValue: this.datePicker,
            options: this.shortcuts,
            shortcutValue: this.shortcuts[this.shortValue]
        };
    },
    watch: {
        shortValue: {
            handler(newVal) {
                this.shortcutValue = this.shortcuts[this.shortValue];
            }
        },
        datePicker: {
            handler(newVal) {
                this.dateValue = newVal;
            }
        },
        shortcutValue: {
            handler(newVal) {
                if (!newVal) {
                    this.shortcutValue = { label: this.$t('diy') };
                }
                const shortValue = this.shortcuts?.findIndex((item) => item?.value == newVal?.value);
                this.$emit('shortChange', shortValue == -1 ? 9 : shortValue);
                if (this.dateWatch) {
                    this.shortcutWatch = false;

                    if (newVal && newVal.value === 'diy') {
                        //确保值更新后在聚焦
                        setTimeout(() => {
                            this.$refs.datePicker.focus();
                        }, 500);
                    } else {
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
                        if (item.time.toString() === newVal.toString()) {
                            this.shortcutValue = item;
                            isDiy = false;
                        } else if (item.time.length > 0 && item.time[0].valueOf() - newVal[0].valueOf() === 0 && item.time[1].valueOf() - newVal[1].valueOf() === 999) {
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
                }, 500);
            }
        }
    },
    methods: {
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
