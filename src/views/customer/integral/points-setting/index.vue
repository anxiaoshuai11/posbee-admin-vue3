<template>
    <div class="base">
        <!--积分功能开关-->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('pointSwitch')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="waitSwitch" name="check-button" switch inline @change="waitSwitchChange">
                </b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">{{ $t('peopleRemark') }}</div>
        </div>
        <!--积分获取-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('earnPoints')"></LineTitle>
            <div class="d-sm-flex align-items-center mt-2">
                <b-form-checkbox id="checkbox-1" v-model="status" name="checkbox-1" value="accepted"
                    unchecked-value="not_accepted">
                    {{ $t('orderAndPlace') }}
                </b-form-checkbox>
            </div>
            <b-button class="w-94 mt-4" variant="primary" @click="savePeopleLimitBtn">{{ $t('save') }}</b-button>
        </div>
        <!--积分获取到账时机-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('pointsTime')"></LineTitle>
            <b-form-group class="mt-2">
                <b-form-radio v-model="selected" name="some-radios" value="A">{{ $t('instantly') }}</b-form-radio>
                <b-form-radio class="mt-2" v-model="selected" name="some-radios" value="B">{{ $t('spell') }}</b-form-radio>
            </b-form-group>
            <!-- 设定时间 -->
            <div v-show="selected === 'B'">
                <b-input-group :append="$t('hours')" class="input-group-merge w-112 mt-2">
                    <!--时长-->
                    <b-form-input type="number" v-model="item.start" :placeholder="$t('duration')" />
                </b-input-group>
            </div>

            <!--保存-->
            <b-button class="w-94 mt-4" variant="primary" @click="saveBusinessBtn">{{ $t('save') }}</b-button>
        </div>
        <!--积分下单抵现-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle :title="$t('creditForOrderCash')"></LineTitle>
            <div class="d-flex align-items-center mt-2">
                <div class="color333 mr-1">下单获取</div>
                <b-input-group prepend="$" class="input-group-merge w-220">
                    <b-form-input type="number" v-model="item.start" :placeholder="$t('duration')" />
                </b-input-group>
                <div class="mx-2"> = 1 积分 </div>
            </div>
            <div class="color999 mt-2 font-small-2">客户下单后，以实付金额计算，按照以上的配置获取到对应的积分。<br /> 如配置$10=1积分(不满10元不获取积分),则客户下单实付金额为$33,则获取到3积分
            </div>
            <div class="d-flex align-items-center mt-2">
                <div class="color333 mr-1">下单抵现</div>
                <b-input-group append="积分" class="input-group-merge w-220">
                    <b-form-input type="number" v-model="item.start" :placeholder="$t('duration')" />
                </b-input-group>
                <div class="mx-2"> = $1 </div>
            </div>
            <div class="color999 mt-2 font-small-2">客户下单时，可以使用积分抵现。抵现比例按照以上的配置进行抵现。<br />
                如配置200积分=$1(不满200积分不进行抵现),则客户积分330,则可以抵现1元,剩余130积分</div>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!--积分过期规则-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('integralExpirationRule')"></LineTitle>
            <b-form-group class="mt-2">
                <b-form-radio v-model="selected" name="some-radios" value="A">积分不会过期，可永久使用</b-form-radio>
                <b-form-radio class="mt-2" v-model="selected" name="some-radios" value="B">积分会过期，需要配置清零日期</b-form-radio>
            </b-form-group>
            <!-- 设定时间 -->
            <div v-show="selected === 'B'">
                <b-form-group>

                    <el-date-picker v-model="datePicker" type="datetimerange" :start-placeholder="$t('startDate')"
                        :end-placeholder="$t('endDate')" format="yyyy-MM-dd hh:mm:ss A"
                        :default-time="['12:00:00', '08:00:00']">
                    </el-date-picker>
                </b-form-group>
            </div>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveBusinessBtn">{{ $t('save') }}</b-button>
        </div>
        <!--订单退款自动扣除客户积分-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle title="订单退款自动扣除客户积分"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="waitSwitch" name="check-button" switch inline @change="waitSwitchChange">
                </b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">如果关闭该功能后，则客户订单退款时将不会自动扣除客户积分</div>
        </div>
    </div>
</template>
  
<script>
import vSelect from 'vue-select'
import DaySet from '@/components/BusinessHours/DaySet'
import WeekSet from '@/components/BusinessHours/WeekSet'

import { dateFormate } from '@/utils/time'
import { mapState } from 'vuex'
import {
    get_wait_base_setting,
    set_wait_online_open,
    set_people_limit,
    set_wait_timer,
    get_wait_timer,
    merchant_business
} from '@/api/modules/wait'
import { businessHours } from '@/mixins/businessHours'

export default {
    components: {
        vSelect,
        DaySet,
        WeekSet,
    },
    mixins: [businessHours],
    data() {
        this.limitTimeTypeOption = [
            //按天设置
            { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            //按周设置
            { type: 'week', title: this.$t('weeklySetting'), availableType: 2, active: false },
        ]
        return {
            waitSwitch: false,
            peopleLimit: {
                minNum: '',
                maxNum: ''
            },
            limitTmeType: { type: 'day', title: this.$t('dailySetting'), availableType: 1, active: true },
            //客户等待时长区间
            intervalArr: [
                { start: 1, end: 20 }
            ],
            item: {
                start: ''
            },
            selected: "A"
        }
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    created() {
        this.getWaitSetting()
    },
    methods: {
        saveBusinessBtn() {
            let baseParams = {
                availableType: this.limitTmeType.availableType,
                merchantId: this.userInfo.merchantId,
                // reservationInterval
                type: 2,
            }
            if (this.limitTmeType.type === 'day') {

                this.$refs['DaySet'].checkFrom().then(res => {
                    this.dayBusiness(baseParams)
                }).catch(error => {
                    console.log('按天设置校验失败', error)
                })

            } else if (this.limitTmeType.type === 'week') {

                this.$refs['WeekSet'].checkFrom().then(res => {
                    this.weekBusiness(baseParams)
                }).catch(error => {
                    console.log('按周设置校验失败', error)
                })
            }
        },
        //保存按天设置
        dayBusiness(baseParams) {
            let businessTimeList = this.getDayBusiness()
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            }
            merchant_business(params).then(res => {
                this.$message.success()
            })
        },
        //保存按周设置
        weekBusiness(baseParams) {
            let businessTimeList = this.getWeekBusiness()
            let params = {
                ...baseParams,
                updateBusinessTime: {
                    businessTimeList
                }
            }
            merchant_business(params).then(res => {
                this.$message.success()
            })
        },
        saveIntervalBtn() {
            this.$refs['IntervalSet'].checkFrom().then(obj => {
                let timerOptionStr = this.intervalArr.map((item, index) => {
                    return {
                        id: index + 1,
                        text: `${item.start}-${item.end}mins`,
                        ...item
                    }
                })
                let params = {
                    merchantId: this.userInfo.merchantId,
                    timerOptionStr: JSON.stringify(timerOptionStr)
                }
                set_wait_timer(params).then(res => {
                    this.$message.success()
                })
            }).catch(error => {
                console.log('等位时长校验失败', error)
            })
        },
        //获取页面配置
        async getWaitSetting() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            get_wait_base_setting(params).then(res => {
                if (!res) {
                    return
                }
                const { onlineWaitlistOpen, padWaitlistOpen, dayAvailableTimeVO, weekAvailableTimeVO } = res
                if (onlineWaitlistOpen && padWaitlistOpen) {
                    this.waitSwitch = true
                }
                this.peopleLimit.minNum = res.minNum
                this.peopleLimit.maxNum = res.maxNum
                //按天或按周
                this.limitTmeType = this.limitTimeTypeOption.find(item => item.availableType === res.availableByType)
                //按天
                if (dayAvailableTimeVO?.length) {
                    this.setDayAvailableTimeVO(dayAvailableTimeVO)
                }

                //按周
                if (weekAvailableTimeVO.hasOwnProperty('1')) {
                    this.setWeekAvailableTimeVO(weekAvailableTimeVO)
                }
            })
            //获取客户等待时长区间配置
            get_wait_timer(params).then(res => {
                this.intervalArr = JSON.parse(res)
            })
        },
        //等位开关设置
        waitSwitchChange(val) {
            let params = {
                merchantId: this.userInfo.merchantId,
                status: val ? 1 : 0
            }
            set_wait_online_open(params).then(res => {
                this.$message.success()
            }, (err) => {
                this.waitSwitch = !val
            })
        },
        savePeopleLimitBtn() {
            let params = {
                ...this.peopleLimit,
                merchantId: this.userInfo.merchantId
            }
            set_people_limit(params).then(res => {
                this.$message.success()
            })
        }
    }
}

</script>
  
<style lang="scss" scoped>
.base {
    width: 100%;
}
</style>
  