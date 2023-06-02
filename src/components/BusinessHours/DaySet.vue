<template>
    <div class="daySet mt-2 d-flex flex-column align-items-start">
        <div class="mt-1" v-for="(item, index) in timeArr" :key="index">
            <!--每天-->
            <div class="color333 font-small-4 mr-20 mb-20" :class="titleClass">{{$t('everyDay')}}</div>
            <div class="daySet--item d-sm-flex align-items-center">
                <!--每天-->
                <div class="color333 font-small-4 mr-20 xs-dis-none" v-if="!options.titleWrp">{{$t('everyDay')}}</div>
                <!--开始时间-->
                <div class="lg-dis-none md-dis-none sm-dis-none">{{$t('startTime')}}</div>
                <TimePicker
                    v-model="item.startTime"
                    :class="options.timePickerClass"
                ></TimePicker>

                <slot name="startAfter" :data="item"></slot>

                <div class="ml-lg-2 mr-lg-2 ml-md-1 mr-md-1 xs-dis-none">—</div>
                <!--结束时间-->
                <div class="mt-xs-12 lg-dis-none md-dis-none sm-dis-none">{{$t('endTime')}}</div>
                <TimePicker
                    v-model="item.endTime"
                    :class="options.timePickerClass"
                ></TimePicker>

                <slot name="endAfter" :data="item"></slot>

                <!--按钮-->
                <div class="d-flex align-items-center w-lg-112 w-md-90 ml-2 xs-dis-none">
                    <PlusIcon @click="addBtn(index)"></PlusIcon>
                    <XIcon class="ml-lg-2 ml-md-2 ml-sm-1" @click="deleteBtn(index)"  v-show="timeArr.length > 1"></XIcon>
                </div>
                <div class="lg-dis-none md-dis-none sm-dis-none">
                    <!--add-->
                    <b-button
                        v-ripple.400="'rgba(234, 84, 85, 0.15)'"
                        variant="outline-primary"
                        class="w-100 mt-xs-20 lg-dis-none md-dis-none sm-dis-none"
                        @click="addBtn(index)"
                    >
                        {{$t('add')}}
                    </b-button>
                    <b-button
                        v-ripple.400="'rgba(234, 84, 85, 0.15)'"
                        variant="outline-danger"
                        class="w-100 mt-xs-20 lg-dis-none md-dis-none sm-dis-none"
                        @click="deleteBtn(index)"
                        v-show="timeArr.length > 1"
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
                        //标题独占一行
                        titleWrp: false
                    }
                }
            }
        },
        data() {
            return {
                timeArr: []
            }
        },
        computed: {
            titleClass() {
                return this.options.titleWrp ? '' : 'lg-dis-none md-dis-none sm-dis-none'
            }
        },
        watch: {
            timeArr: {
                handler(newVal) {
                    this.$emit('input', newVal)
                },
                deep: true
            },
            value: {
                handler(newVal) {
                    this.timeArr = newVal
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
                    //保存开始时间和结束时间的时间戳，用于判断时间段重叠
                    let intervalArr = []
                    if (this.timeArr.length === 1) {
                        return resolve(error)
                    }
                    //是否都满足条件
                    error.check = this.timeArr.every(item => {
                        let startStamp = new Date(`${today} ${item.startTime}`).getTime()
                        let endStamp = new Date(`${today} ${item.endTime}`).getTime()
                        //判断开始时间不能大于结束时间
                        if (startStamp > endStamp) {
                            //单条时间段的设置中，结束时间不得早于开始时间，请检查
                            error.msg = this.$t('startTimeError')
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
                            error.msg = this.$t('timeSettingsProcedure')
                            return false
                        }
                        return true
                    })
                    if (error.check) {
                        resolve(error)
                    } else {
                        reject(error)
                        this.$message.error(error.msg)
                    }
                })
            },
            addBtn(index) {
                this.timeArr.splice(index + 1, 0, {startTime: '11:00', endTime: '23:00'})
            },
            deleteBtn(index) {
                this.timeArr = this.timeArr.filter((item, i) => index !== i)
            }
        }
    }

</script>

<style lang="scss" scoped>
    @import '@core/scss/vue/libs/vue-flatpicker.scss';

    .daySet {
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
            }
        }
    }
</style>
