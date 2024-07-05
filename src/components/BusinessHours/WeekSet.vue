<template>
    <div class="d-flex flex-column align-items-start">
        <div class="weekSet mt-2" v-for="(week, weekIndex) in weekTime" :key="weekIndex">
            <div class="d-flex justify-content-between align-items-center">
                <div class="d-flex">
                    <div class="color333 font-small-4 mr-2" style="line-height: 2">{{ week.title }}</div>
                    <b-form-checkbox :checked="week.status" name="check-button" switch inline @change="(val) => weekSwitchChange(val, weekIndex)"></b-form-checkbox>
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
                <TimePicker v-model="item.startTime" :class="options.timePickerClass"></TimePicker>

                <slot name="startAfter" :data="item"></slot>

                <div class="ml-lg-2 mr-lg-2 ml-md-1 mr-md-1 xs-dis-none">{{ $t('to') }}</div>
                <!--结束时间-->
                <div class="mt-xs-12 d-none">{{ $t('endTime') }}</div>

                <TimePicker v-model="item.endTime" :class="options.timePickerClass"></TimePicker>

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
            weekTime: []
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
                this.weekTime = newVal;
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
                //开启的都需要校验
                let needCheckArr = this.weekTime.filter((item) => item.status);

                //是否都满足条件
                let checkArr = needCheckArr.map((week) => {
                    //保存开始时间和结束时间的时间戳，用于判断时间段重叠
                    let intervalArr = [];
                    //返回true或者false
                    return week.timeArr.every((item) => {
                        let startStamp = new Date(`${today} ${item.startTime}`).getTime();
                        let endStamp = new Date(`${today} ${item.endTime}`).getTime();

                        //判断开始时间不能大于结束时间
                        if (startStamp > endStamp) {
                            //单条时间段的设置中，结束时间不得早于开始时间，请检查。
                            error.msg = `【${week.title}】${this.$t('startTimeError')}`;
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
                            //中时间设置出现时间重叠，请检查。

                            // error.msg = `【${week.title}】${this.$t('timeOverlap')}`
                            error.msg = this.langReplace(this.$t('timeOverlap'), week.title);
                            return false;
                        }
                        return true;
                    });
                });
                error.check = checkArr.every((check) => check);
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
            this.weekTime[weekIndex].status = val;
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
</style>
