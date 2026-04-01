<template>
    <div>
        <!--开始日期 / 结束日期-->
        <el-form label-position="left" label-width="140px">
            <el-form-item :label="$t('dayTime')">
                <SelectMobile v-model="shortcutValue" :list="shortcuts" valueKey="value" />
            </el-form-item>
        </el-form>
        <div class="flex-box" style="margin: 15px 0">
            <div class="time-box" @click="startShow = true">{{ localTimeFormat(startTime) }}</div>
            <div style="margin: 0 5px">-</div>
            <div class="time-box" @click="endShow = true">{{ localTimeFormat(endTime) }}</div>
        </div>
        <TimePickerMobile :show="startShow" :currentDate="startTime" @confirm="startConfirm" @cancel="startShow = false" />
        <TimePickerMobile :show="endShow" :currentDate="endTime" @confirm="endConfirm" @cancel="endShow = false" />
    </div>
</template>

<script>
import { localTimeFormat } from '@/utils/time';
import TimePickerMobile from '@/components/TimePicker/TimePickerMobile.vue';
import SelectMobile from '@/components/SelectMobile/SelectMobile.vue';
// import { Toast } from 'vant';
export default {
    components: {
        TimePickerMobile,
        SelectMobile
    },
    props: {
        datePicker: Array,
        shortcuts: Array
    },
    watch: {
        datePicker: {
            handler(newVal) {
                if (!this.upDateTime) {
                    console.log('pc触发');
                    const shortFind = this.shortcuts.find((item) => item.time == newVal);
                    this.shortcutValue = shortFind ? shortFind.value : 'diy';
                }
                this.startTime = newVal[0];
                this.endTime = newVal[1];
            }
        },
        shortcutValue: {
            handler(newVal) {
                if (newVal != 'diy') {
                    const item = this.shortcuts.find((it) => it.value == newVal);
                    this.startTime = item.time[0];
                    this.endTime = item.time[1];
                    this.updateTime();
                }
            }
        }
    },
    data() {
        return {
            startTime: this.shortcuts[0].time[0],
            endTime: this.shortcuts[0].time[1],
            shortcutValue: this.shortcuts[0].value,
            startShow: false,
            endShow: false,
            upDateTime: false
        };
    },
    methods: {
        localTimeFormat,
        startConfirm(val) {
            this.startTime = val;
            this.startShow = false;
            this.updateTime('diy');
        },
        endConfirm(val) {
            this.endTime = val;
            this.endShow = false;
            this.updateTime('diy');
        },
        updateTime(type) {
            if (new Date(this.startTime).getTime() > new Date(this.endTime).getTime()) {
                this.$message.error(this.$t('startTimeError'));
                this.startTime = this.shortcuts[0].time[0];
                this.endTime = this.shortcuts[0].time[1];
                this.shortcutValue = this.shortcuts[0].value;
                return;
            }
            if (type) {
                this.shortcutValue = type;
            }
            this.upDateTime = true;
            this.$emit('updateTime', [this.startTime, this.endTime]);
        }
    }
};
</script>

<style lang="scss" scoped>
.flex-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
}
.time-box {
    padding: 10px;
    border: 1px solid #dcdfe6;
    box-sizing: border-box;
    border-radius: 4px;
}
</style>
