<template>
    <div class="d-flex flex-column align-items-start">
        <div class="weekSet mt-2" v-for="(week, weekIndex) in weekTime" :key="weekIndex">
            <div class="d-flex justify-content-between align-items-center">
                <div class="color333 font-small-4">{{week.title}}</div>
                <div class="d-flex">
                    <b-button
                        class="cancel-btn all-btn d-flex align-items-center justify-content-center mr-2"
                        variant="outline-primary"
                        @click="applyToAll(weekIndex)">
                        <!--应用到全部-->
                        <span class="color333 font-small-4">{{$t('applyAll')}}</span>
                    </b-button>
                    <b-form-checkbox
                        :checked="week.status"
                        name="check-button"
                        switch
                        inline
                        @change="(val) => weekSwitchChange(val, weekIndex)"
                    >
                    </b-form-checkbox>
                </div>
            </div>
            <div class="weekSet--item mt-1 d-sm-flex align-items-center" v-for="(item, index) in week.timeArr"
                 :key="index">
                <!--开始时间-->
                <div class="lg-dis-none md-dis-none sm-dis-none">{{$t('startTime')}}</div>
                <TimePicker
                    v-model="item.startTime"
                    :class="options.timePickerClass">
                </TimePicker>

                <slot name="startAfter" :data="item"></slot>

                <div class="ml-lg-2 mr-lg-2  ml-md-1 mr-md-1 xs-dis-none">—</div>
                <!--结束时间-->
                <div class="mt-xs-12 lg-dis-none md-dis-none sm-dis-none">{{$t('endTime')}}</div>

                <TimePicker
                    v-model="item.endTime"
                    :class="options.timePickerClass">
                </TimePicker>

                <slot name="endAfter" :data="item"></slot>

                <div class="d-flex align-items-center w-lg-112 w-md-90 ml-2 xs-dis-none">
                    <PlusIcon @click="addBtn(weekIndex, index)"></PlusIcon>
                    <XIcon class="ml-2" @click="deleteBtn(weekIndex, index)" v-show="week.timeArr.length > 1"></XIcon>
                </div>
                <div class="lg-dis-none md-dis-none sm-dis-none">
                    <b-button
                        v-ripple.400="'rgba(234, 84, 85, 0.15)'"
                        variant="outline-primary"
                        class="w-100 mt-xs-20 lg-dis-none md-dis-none sm-dis-none"
                        @click="addBtn(weekIndex, index)"
                    >{{$t('add')}}
                    </b-button>
                    <b-button
                        v-ripple.400="'rgba(234, 84, 85, 0.15)'"
                        variant="outline-danger"
                        class="w-100 mt-xs-20 lg-dis-none md-dis-none sm-dis-none"
                        @click="deleteBtn(weekIndex, index)"
                        v-show="week.timeArr.length > 1"
                    >
                        {{$t('delete')}}
                    </b-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
    import TimePicker from '@/components/TimePicker/TimePicker'
    import {dateFormate} from '@/utils/time'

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
                type: [Object],
                default: () => {
                    return {
                        //picker的class
                        timePickerClass: 'w-lg-280 w-md-220 w-sm-200',
                    }
                }
            }
        },
        data() {
            return {
                weekTime: []
            }
        },
        watch: {
            weekTime: {
                handler(newVal) {
                    this.$emit('input', newVal)
                },
                deep: true
            },
            value: {
                handler(newVal) {
                    this.weekTime = newVal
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
                    }
                    //当天
                    let today = dateFormate(new Date(), 'yyyy/MM/dd')
                    //开启的都需要校验
                    let needCheckArr = this.weekTime.filter(item => item.status)

                    //是否都满足条件
                    let checkArr = needCheckArr.map(week => {
                        //保存开始时间和结束时间的时间戳，用于判断时间段重叠
                        let intervalArr = []
                        //返回true或者false
                        return week.timeArr.every(item => {
                            let startStamp = new Date(`${today} ${item.startTime}`).getTime()
                            let endStamp = new Date(`${today} ${item.endTime}`).getTime()

                            //判断开始时间不能大于结束时间
                            if (startStamp > endStamp) {
                                //单条时间段的设置中，结束时间不得早于开始时间，请检查。
                                error.msg = `【${week.title}】${this.$t('startTimeError')}`
                                return false
                            }

                            //判断时间段是否重叠
                            let isOverlap = intervalArr.some(obj => {
                                //当前的开始时间是否介于已有的时间之间
                                if (startStamp > obj.startStamp && startStamp < obj.endStamp) {
                                    return true
                                }
                                //当前的结束时间是否介于已有的时间之间
                                if (endStamp > obj.startStamp && endStamp < obj.endStamp) {
                                    return true
                                }
                                //历史的开始时间是否介于当前的时间之间
                                if (obj.startStamp > startStamp && obj.startStamp < endStamp) {
                                    return true
                                }
                                //历史的结束时间是否介于当前的时间之间
                                if (obj.endStamp > startStamp && obj.endStamp < endStamp) {
                                    return true
                                }
                                //存两个相同的对象
                                if (startStamp === obj.startStamp && endStamp === obj.endStamp) {
                                    return true
                                }
                            })
                            intervalArr.push({startStamp, endStamp})

                            //时间重叠了
                            if (isOverlap) {
                                //中时间设置出现时间重叠，请检查。

                                // error.msg = `【${week.title}】${this.$t('timeOverlap')}`
                                error.msg = this.langReplace(this.$t('timeOverlap'), week.title)
                                return false
                            }
                            return true
                        })
                    })
                    error.check = checkArr.every(check => check)
                    if (error.check) {
                        resolve(error)
                    } else {
                        reject(error)
                        this.$message.error(error.msg)
                    }
                })
            },
            addBtn(weekIndex, index) {
                this.weekTime[weekIndex].timeArr.splice(index + 1, 0, {startTime: '11:00', endTime: '23:00'})
            },
            deleteBtn(weekIndex, index) {
                this.weekTime[weekIndex].timeArr = this.weekTime[weekIndex].timeArr.filter((item, i) => index !== i)
            },
            applyToAll(weekIndex) {
                let arr = this.weekTime[weekIndex].timeArr
                this.weekTime = this.weekTime.map(item => {
                    item.timeArr = JSON.parse(JSON.stringify(arr))
                    return item
                })
            },
            weekSwitchChange(val, weekIndex) {
                this.weekTime[weekIndex].status = val
            }
        }
    }

</script>

<style lang="scss" scoped>
    @import '@core/scss/vue/libs/vue-flatpicker.scss';

    .weekSet {
        /*width: inherit;*/
        &--item {
            /*width: 100%;*/
            background-color: #F5F5FA;
            border-radius: 4px;
            padding: 17px 20px;

            &-btn {
                width: 32px;
                height: 32px;
                border-radius: 50%;
                border: 2px solid #E6E6E6;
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
