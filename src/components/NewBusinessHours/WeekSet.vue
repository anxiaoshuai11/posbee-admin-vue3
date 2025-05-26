<template>
    <div class="d-flex flex-column align-items-start">
        <div class="weekSet mt-2" v-for="(week, weekIndex) in weekTime" :key="weekIndex">
            <div class="d-flex justify-content-between align-items-center">
                <div class="d-flex">
                    <div class="color333 font-small-4 mr-2" style="line-height: 2">{{ week.title }}</div>
                    <b-form-checkbox :key="checkboxKey" v-model="week.status" name="check-button" switch inline @change="(val) => weekSwitchChange(val, weekIndex)"></b-form-checkbox>
                </div>
                <div>
                    <b-button class="cancel-btn d-flex align-items-center justify-content-center" variant="primary" @click="applyToAll(weekIndex)">
                        <!--应用到全部-->
                        <span class="font-small-4">{{ $t('applyAll') }}</span>
                    </b-button>
                </div>
            </div>
            <div class="weekSet--item mt-1 d-sm-flex align-items-center" v-for="(item, index) in week.timeArr" :key="index">
                <!--开始时间-->
                <div class="d-none">{{ $t('startTime') }}</div>
                <TimePicker v-model="item.startTime" @input="timeCheck($event, item)" :class="options.timePickerClass"></TimePicker>

                <slot name="startAfter" :data="item"></slot>

                <div class="ml-lg-2 mr-lg-2 ml-md-1 mr-md-1 xs-dis-none">{{ $t('to') }}</div>
                <!--结束时间-->
                <div class="mt-xs-12 d-none">{{ $t('endTime') }}</div>

                <TimePicker v-model="item.endTime" @input="timeCheck($event, item)" :class="options.timePickerClass"></TimePicker>
                <span v-if="item.endTimeIsNext" class="nextDay">{{ $t('nextDay') }}</span>
                <slot name="endAfter" :data="item"></slot>

                <div class="d-flex align-items-center w-lg-112 w-md-90 ml-2 xs-dis-none">
                    <div @click="addBtn(weekIndex, index)">
                        <svg width="34" height="35" viewBox="0 0 34 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="0.5" y="1" width="33" height="33" rx="4.5" fill="white" stroke="#333333" />
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M18 9.5H16V16.5H9V18.5H16V25.5H18V18.5H25V16.5H18V9.5Z" fill="#666666" />
                        </svg>
                    </div>
                    <div>
                        <div class="ml-2" v-if="week.timeArr.length > 1" @click="deleteBtn(weekIndex, index)">
                            <svg width="34" height="35" viewBox="0 0 34 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="0.5" y="1" width="33" height="33" rx="4.5" fill="white" stroke="#333333" />
                                <path
                                    fill-rule="evenodd"
                                    clip-rule="evenodd"
                                    d="M21.4986 9.83333H25.3577C25.4421 9.83338 25.5256 9.85066 25.6036 9.88421C25.6815 9.91775 25.7524 9.96689 25.812 10.0288C25.8716 10.0908 25.9189 10.1643 25.9512 10.2452C25.9835 10.3261 26 10.4128 26 10.5003C26 10.5879 25.9833 10.6746 25.951 10.7554C25.9186 10.8363 25.8713 10.9098 25.8116 10.9716C25.7518 11.0335 25.681 11.0826 25.603 11.116C25.525 11.1495 25.4414 11.1667 25.357 11.1667H24.6797L23.1149 25.722C23.0621 26.211 22.8375 26.6626 22.484 26.9906C22.1304 27.3186 21.6728 27.4999 21.1985 27.5H12.8012C12.3269 27.4999 11.8694 27.3185 11.516 26.9905C11.1626 26.6625 10.9381 26.2109 10.8854 25.722L9.32062 11.1667H8.64264C8.4722 11.1667 8.30874 11.0964 8.18822 10.9714C8.06771 10.8464 8 10.6768 8 10.5C8 10.3232 8.06771 10.1536 8.18822 10.0286C8.30874 9.90357 8.4722 9.83333 8.64264 9.83333H12.5017V8.16667C12.5017 7.98986 12.5694 7.82029 12.6899 7.69526C12.8104 7.57024 12.9739 7.5 13.1443 7.5H20.856C21.0264 7.5 21.1899 7.57024 21.3104 7.69526C21.4309 7.82029 21.4986 7.98986 21.4986 8.16667V9.83333ZM20.2134 8.83333H13.787V9.83333H20.2134V8.83333ZM21.6277 25.9969C21.7455 25.8876 21.8204 25.737 21.8379 25.574L23.3867 11.1667H10.6136L12.1624 25.574C12.1799 25.737 12.2548 25.8876 12.3726 25.9969C12.4905 26.1063 12.6431 26.1667 12.8012 26.1667H21.1992C21.3573 26.1667 21.5098 26.1063 21.6277 25.9969ZM19.3825 23.7407C19.262 23.8658 19.0986 23.936 18.9281 23.936C18.7577 23.936 18.5942 23.8658 18.4737 23.7407C18.3532 23.6157 18.2855 23.4461 18.2855 23.2693V13.4813C18.2855 13.3045 18.3532 13.135 18.4737 13.0099C18.5942 12.8849 18.7577 12.8147 18.9281 12.8147C19.0986 12.8147 19.262 12.8849 19.3825 13.0099C19.5031 13.135 19.5708 13.3045 19.5708 13.4813V23.2693C19.5708 23.4461 19.5031 23.6157 19.3825 23.7407ZM15.848 23.7407C15.7275 23.8658 15.5641 23.936 15.3936 23.936C15.2232 23.936 15.0597 23.8658 14.9392 23.7407C14.8187 23.6157 14.751 23.4461 14.751 23.2693V13.4813C14.751 13.3045 14.8187 13.135 14.9392 13.0099C15.0597 12.8849 15.2232 12.8147 15.3936 12.8147C15.5641 12.8147 15.7275 12.8849 15.848 13.0099C15.9685 13.135 16.0363 13.3045 16.0363 13.4813V23.2693C16.0363 23.4461 15.9685 23.6157 15.848 23.7407Z"
                                    fill="#666666"
                                />
                            </svg>
                        </div>
                        <div class="ml-2" v-else>
                            <svg width="34" height="35" viewBox="0 0 34 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="0.5" y="1" width="33" height="33" rx="4.5" fill="white" stroke="#E6E6E6" />
                                <path
                                    fill-rule="evenodd"
                                    clip-rule="evenodd"
                                    d="M21.4986 9.83333H25.3577C25.4421 9.83338 25.5256 9.85066 25.6036 9.88421C25.6815 9.91775 25.7524 9.96689 25.812 10.0288C25.8716 10.0908 25.9189 10.1643 25.9512 10.2452C25.9835 10.3261 26 10.4128 26 10.5003C26 10.5879 25.9833 10.6746 25.951 10.7554C25.9186 10.8363 25.8713 10.9098 25.8116 10.9716C25.7518 11.0335 25.681 11.0826 25.603 11.116C25.525 11.1495 25.4414 11.1667 25.357 11.1667H24.6797L23.1149 25.722C23.0621 26.211 22.8375 26.6626 22.484 26.9906C22.1304 27.3186 21.6728 27.4999 21.1985 27.5H12.8012C12.3269 27.4999 11.8694 27.3185 11.516 26.9905C11.1626 26.6625 10.9381 26.2109 10.8854 25.722L9.32062 11.1667H8.64264C8.4722 11.1667 8.30874 11.0964 8.18822 10.9714C8.06771 10.8464 8 10.6768 8 10.5C8 10.3232 8.06771 10.1536 8.18822 10.0286C8.30874 9.90357 8.4722 9.83333 8.64264 9.83333H12.5017V8.16667C12.5017 7.98986 12.5694 7.82029 12.6899 7.69526C12.8104 7.57024 12.9739 7.5 13.1443 7.5H20.856C21.0264 7.5 21.1899 7.57024 21.3104 7.69526C21.4309 7.82029 21.4986 7.98986 21.4986 8.16667V9.83333ZM20.2134 8.83333H13.787V9.83333H20.2134V8.83333ZM21.6277 25.9969C21.7455 25.8876 21.8204 25.737 21.8379 25.574L23.3867 11.1667H10.6136L12.1624 25.574C12.1799 25.737 12.2548 25.8876 12.3726 25.9969C12.4905 26.1063 12.6431 26.1667 12.8012 26.1667H21.1992C21.3573 26.1667 21.5098 26.1063 21.6277 25.9969ZM19.3825 23.7407C19.262 23.8658 19.0986 23.936 18.9281 23.936C18.7577 23.936 18.5942 23.8658 18.4737 23.7407C18.3532 23.6157 18.2855 23.4461 18.2855 23.2693V13.4813C18.2855 13.3045 18.3532 13.135 18.4737 13.0099C18.5942 12.8849 18.7577 12.8147 18.9281 12.8147C19.0986 12.8147 19.262 12.8849 19.3825 13.0099C19.5031 13.135 19.5708 13.3045 19.5708 13.4813V23.2693C19.5708 23.4461 19.5031 23.6157 19.3825 23.7407ZM15.848 23.7407C15.7275 23.8658 15.5641 23.936 15.3936 23.936C15.2232 23.936 15.0597 23.8658 14.9392 23.7407C14.8187 23.6157 14.751 23.4461 14.751 23.2693V13.4813C14.751 13.3045 14.8187 13.135 14.9392 13.0099C15.0597 12.8849 15.2232 12.8147 15.3936 12.8147C15.5641 12.8147 15.7275 12.8849 15.848 13.0099C15.9685 13.135 16.0363 13.3045 16.0363 13.4813V23.2693C16.0363 23.4461 15.9685 23.6157 15.848 23.7407Z"
                                    fill="#E6E6E6"
                                />
                            </svg>
                        </div>
                    </div>
                </div>
                <div class="d-none">
                    <b-button v-ripple.400="'rgba(234, 84, 85, 0.15)'" variant="outline-primary" class="w-100 mt-xs-20 lg-dis-none md-dis-none sm-dis-none" @click="addBtn(weekIndex, index)">
                        {{ $t('add') }}
                    </b-button>
                    <b-button
                        v-ripple.400="'rgba(234, 84, 85, 0.15)'"
                        variant="outline-danger"
                        class="w-100 mt-xs-20 lg-dis-none md-dis-none sm-dis-none"
                        @click="deleteBtn(weekIndex, index)"
                        v-show="week.timeArr.length > 1"
                    >
                        {{ $t('delete') }}
                    </b-button>
                </div>
            </div>
        </div>
        <Modal v-model="visible" :title="$t('BusinessHourChange')" @cancel="cancelBtn">
            <div class="popupContent">
                <div class="mg-10">{{ $t('businessConfirmTip') }}</div>
                <div class="mg-10" style="text-align: center">{{ $t('newBusinessHour') }}</div>
                <div class="timeArr mg-10">
                    <div class="title">{{ lastDateObj.title }}:</div>
                    <div>
                        <div v-for="item in lastDateObj.timeArr">
                            <span>{{ timeFormat(item.startTime) }}</span>
                            <span>~</span>
                            <span>{{ timeFormat(item.endTime, item) }}</span>
                        </div>
                    </div>
                </div>
                <div class="mg-10 closedItem">
                    {{ thisDateObj.title }}:
                    <span style="margin-left: 5px">{{ $t('outBusiness') }}</span>
                </div>
            </div>
            <template #footer>
                <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="cancelBtn">{{ cancelText || $t('cancel') }}</b-button>
                <SubmitButton :loading="submitLoading" :text="confirmText || $t('confirmBtn')" @click="confirm" />
            </template>
        </Modal>
    </div>
</template>

<script>
import TimePicker from '@/components/TimePicker/TimePicker';

export default {
    components: {
        TimePicker
    },
    props: {
        value: {
            type: Array,
            default: () => []
        },
        //配置
        options: {
            type: Object,
            default: () => {
                return {
                    //picker的class
                    timePickerClass: 'w-lg-280 w-md-220 w-sm-200'
                };
            }
        }
    },
    data() {
        return {
            weekTime: [],
            visible: false,
            isNextIndex: [0, 0],
            checkboxKey: 'checkboxKey',
            //上一个营业时间
            lastDateObj: {},
            //当前操作的营业时间
            thisDateObj: {}
        };
    },
    watch: {
        weekTime: {
            handler(newVal) {
                this.$emit('input', newVal);
            },
            deep: true
        },
        value: {
            handler(newVal) {
                newVal.map((tar) => {
                    tar.timeArr.map((target) => {
                        this.timeCheck(null, target);
                    });
                });
                this.weekTime = newVal;
            },

            immediate: true
        }
    },
    methods: {
        //是否跨天验证
        timeCheck(time, item) {
            const [startHour, startMin] = item.startTime.split(':');
            const [endHour, endMin] = item.endTime.split(':');
            //将时分赋在今天日期进行比较
            const nowStart = Date.zoneDate().hour(startHour).minute(startMin);
            const nowEnd = Date.zoneDate().hour(endHour).minute(endMin);
            const dayNum = (item.dayNum + 1) % 7 == 0 ? 7 : (item.dayNum + 1) % 7;
            const target = this.weekTime.filter((tar) => tar.dayNum == dayNum);

            if (target.length && target[0].status) {
                this.$set(item, 'endTimeIsNext', nowEnd.isBefore(nowStart) || nowEnd.isSame(nowStart, 'minute'));
            } else {
                if (target.length && (nowEnd.isBefore(nowStart) || nowEnd.isSame(nowStart, 'minute'))) {
                    setTimeout(() => {
                        this.$set(item, 'endTime', '23:59');
                    }, 200);
                } else {
                    this.$set(item, 'endTimeIsNext', nowEnd.isBefore(nowStart) || nowEnd.isSame(nowStart, 'minute'));
                }
            }
        },
        //对时间进行校验
        checkFrom() {
            return new Promise((resolve, reject) => {
                let error = { check: true, msg: '' };

                // 初始化7天的时间段存储（key: 1-7）
                const dayMap = new Map();
                for (let day = 1; day <= 7; day++) {
                    dayMap.set(day, []);
                }

                // 遍历所有需要校验的时间段
                const allItems = this.weekTime.flatMap((week) =>
                    week.timeArr.map((item) => ({
                        ...item,
                        dayNum: week.dayNum,
                        title: week.title
                    }))
                );
                // 处理跨天影响次日的情况
                const processItem = (item) => {
                    const { dayNum, startTime, endTime, endTimeIsNext, title } = item;

                    // 解析分钟数（0-1440）
                    const parseTime = (time) => {
                        const [h, m] = time.split(':').map(Number);
                        return h * 60 + m;
                    };

                    const start = parseTime(startTime);
                    let end = parseTime(endTime);

                    // 生成当前时间段影响的区间
                    const ranges = [];
                    if (endTimeIsNext || end < start) {
                        // 拆分为当天区间和次日区间
                        ranges.push({ day: dayNum, start, end: 1440, title }); // 当天部分
                        const nextDay = dayNum === 7 ? 1 : dayNum + 1; // 周日次日是周一
                        ranges.push({ day: nextDay, start: 0, end: end, title }); // 次日部分
                    } else {
                        ranges.push({ day: dayNum, start, end, title });
                    }

                    // 检查所有受影响区间是否冲突
                    for (const range of ranges) {
                        for (const existing of dayMap.get(range.day)) {
                            if (range.start < existing.end && existing.start < range.end) {
                                const conflictDay = range.day;
                                error.msg = this.langReplace(this.$t('timeOverlap'), range.title);
                                return false;
                            }
                        }
                    }
                    // 无冲突则保存区间
                    ranges.forEach((range) => {
                        dayMap.get(range.day).push({
                            start: range.start,
                            end: range.end
                        });
                    });
                    return true;
                };

                // 执行校验
                error.check = allItems.every((item) => processItem(item));

                // 返回结果
                if (error.check) {
                    resolve(error);
                } else {
                    reject(error);
                    this.$message.error(error.msg);
                }
            });
        },
        addBtn(weekIndex, index) {
            this.weekTime[weekIndex].timeArr.splice(index + 1, 0, { startTime: '11:00', endTime: '23:00' });
        },
        deleteBtn(weekIndex, index) {
            this.weekTime[weekIndex].timeArr = this.weekTime[weekIndex].timeArr.filter((item, i) => index !== i);
        },
        applyToAll(weekIndex) {
            let arr = this.weekTime[weekIndex].timeArr;
            this.weekTime = this.weekTime.map((item) => {
                item.timeArr = JSON.parse(JSON.stringify(arr));
                return item;
            });
        },
        weekSwitchChange(val, weekIndex) {
            const lastDayNum = this.weekTime[weekIndex].dayNum - 1 == 0 ? 7 : this.weekTime[weekIndex].dayNum - 1;
            let target = this.weekTime.filter((item) => item.dayNum == lastDayNum)[0];
            if (!val) {
                const endTimeIsNext = target.timeArr.filter((tar) => tar.endTimeIsNext);
                if (endTimeIsNext && endTimeIsNext.length) {
                    this.isNextIndexArray = [lastDayNum, this.weekTime[weekIndex].dayNum];
                    this.visible = true;
                    this.thisDateObj = this.weekTime[weekIndex];
                    this.lastDateObj = target;
                }
            }
        },
        confirm() {
            let target = this.weekTime.filter((item) => item.dayNum == this.isNextIndexArray[0])[0];
            target.timeArr.map((item) => {
                if (item.endTimeIsNext) {
                    this.$set(item, 'endTime', '23:59');
                    this.$set(item, 'endTimeIsNext', false);
                }
            });
            this.visible = false;
        },
        cancelBtn() {
            let target = this.weekTime.filter((item) => item.dayNum == this.isNextIndexArray[1])[0];
            target.status = true;
            this.visible = false;
        },
        timeFormat(time, item) {
            const [hour, minute] = time.split(':');
            if (item && item.endTimeIsNext) {
                return '11:59 PM';
            }
            if (hour > 12) {
                return `${hour - 12}:${minute} PM`;
            } else {
                return `${time} AM`;
            }
        }
    }
};
</script>

<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-flatpicker.scss';

.weekSet {
    /*width: inherit;*/
    &--item {
        /*width: 100%;*/
        // background-color: #F5F5FA;
        border: 1px solid #e6e6e6;
        border-radius: 0.5rem;
        padding: 17px 20px;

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

            img {
                width: 100%;
                height: 100%;
                margin: 0;
                padding: 0;
            }
        }
    }
}

.all-btn {
    height: 28px;
}

.nextDay {
    margin-left: 10px;
    min-width: 30px;
}

.popupContent {
    width: 40%;
    margin: 0 auto;
    .timeArr {
        display: flex;
        background-color: #f2eefd;
        color: #8157e9;
        padding: 10px;
        .title {
            margin-right: 10px;
        }
    }
}

.closedItem {
    background-color: #f2eefd;
    color: #8157e9;
    padding: 10px;
}
.mg-10 {
    margin-top: 10px;
}
</style>
