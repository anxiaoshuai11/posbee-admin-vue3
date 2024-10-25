<template>
    <div class="daySet mt-2 d-flex flex-column align-items-start">
        <div class="mt-1" v-for="(item, index) in timeArr" :key="index">
            <div class="daySet--item d-sm-flex align-items-center">
                <!--开始时间-->
                <div class="mr-20">
                    <div>{{ $t('clockIn') }}</div>
                    <el-date-picker v-model="item.startTime" type="datetime" format="MM/dd/yyyy hh:mm A" :placeholder="$t('clockInTime')"></el-date-picker>
                </div>
                <!--结束时间-->
                <div>
                    <div>{{ $t('clockOut') }}</div>
                    <el-date-picker v-model="item.endTime" type="datetime" format="MM/dd/yyyy hh:mm A" :placeholder="$t('clockOutTime')"></el-date-picker>
                </div>

                <!--按钮-->
                <div class="d-flex align-items-center w-lg-112 w-md-90 ml-2 xs-dis-none">
                    <div class="ml-lg-2 ml-md-2 ml-sm-1">
                        <div v-if="timeArr.length > 1" @click="deleteBtn(index)">
                            <feather-icon class="mr-8 align-middle" icon="MinusCircleIcon" size="16" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="mt-20">
            <!--新增规模-->
            <b-button class="p-0" variant="flat-primary" @click="addBtn">+ {{ $t('addCheckInRecord') }}</b-button>
        </div>
    </div>
</template>

<script>
import TimePicker from '@/components/TimePicker/TimePicker';
import { dateFormate, getDateTimeZone } from '@/utils/time';

export default {
    components: {
        TimePicker
    },
    props: {
        value: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            timeArr: []
        };
    },
    computed: {},
    watch: {
        timeArr: {
            handler(newVal) {
                this.$emit('input', newVal);
            },
            deep: true
        },
        value: {
            handler(newVal) {
                this.timeArr = newVal;
            },
            immediate: true
        }
    },
    methods: {
        //对时间进行校验
        checkFrom() {
            return new Promise((resolve, reject) => {
                let error = {
                    check: true,
                    msg: ''
                };
                //当天
                let today = dateFormate(new Date(), 'yyyy/MM/dd');
                //保存开始时间和结束时间的时间戳，用于判断时间段重叠
                let intervalArr = [];
                //是否都满足条件
                error.check = this.timeArr.every((item) => {
                    let startStamp = new Date(`${today} ${item.startTime}`).getTime();
                    let endStamp = new Date(`${today} ${item.endTime}`).getTime();
                    //判断开始时间不能大于结束时间
                    if (startStamp > endStamp) {
                        //单条时间段的设置中，结束时间不得早于开始时间，请检查
                        error.msg = this.$t('startTimeError');
                        return false;
                    }
                    //判断时间段是否重叠
                    let isOverlap = intervalArr.some((obj) => {
                        //当前的开始时间是否介于已有的时间之间
                        if (startStamp > obj.startStamp && startStamp < obj.endStamp) {
                            return true;
                        }
                        //当前的结束时间是否介于已有的时间之间
                        if (endStamp > obj.startStamp && endStamp < obj.endStamp) {
                            return true;
                        }
                        //历史的开始时间是否介于当前的时间之间
                        if (obj.startStamp > startStamp && obj.startStamp < endStamp) {
                            return true;
                        }
                        //历史的结束时间是否介于当前的时间之间
                        if (obj.endStamp > startStamp && obj.endStamp < endStamp) {
                            return true;
                        }
                        //存两个相同的对象
                        if (startStamp === obj.startStamp && endStamp === obj.endStamp) {
                            return true;
                        }
                    });
                    intervalArr.push({ startStamp, endStamp });
                    //时间重叠了
                    if (isOverlap) {
                        error.msg = this.$t('timeSettingsProcedure');
                        return false;
                    }
                    return true;
                });
                if (error.check) {
                    resolve(error);
                } else {
                    reject(error);
                    this.$message.error(error.msg);
                }
            });
        },
        addBtn() {
            this.timeArr.push({ startTime: null, endTime: null });
        },
        deleteBtn(index) {
            this.timeArr = this.timeArr.filter((item, i) => index !== i);
        }
    }
};
</script>

<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-flatpicker.scss';

.daySet {
    &--item {
        &-btn {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: 2px solid #e6e6e6;
            background-color: #ffffff;
            cursor: pointer;
            display: flex;
            justify-content: center;
            align-items: center;

            &:hover {
                transform: scale(1.1);
            }
        }
    }
}
</style>
