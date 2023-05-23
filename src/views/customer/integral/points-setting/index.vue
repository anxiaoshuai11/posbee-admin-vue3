<template>
    <div class="base">
        <!--积分功能开关-->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('pointSwitch')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="pointsEnable" name="check-button" switch inline
                    @change="pointsSwitchChange(1, pointsEnable)">
                </b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">{{ $t('peopleRemark') }}</div>
        </div>
        <!--下单获取积分-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('earnPoints')"></LineTitle>
            <div class="d-sm-flex align-items-center mt-2">
                <b-form-checkbox id="checkbox-1" v-model="orderObtainEnable">
                    {{ $t('orderAndPlace') }}
                </b-form-checkbox>
            </div>
            <b-button class="w-94 mt-4" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!--积分到账时机-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('pointsTime')"></LineTitle>
            <b-form-group class="mt-2">
                <b-form-radio v-model="obtainType" value="1">{{ $t('instantly') }}</b-form-radio>
                <b-form-radio class="mt-2" v-model="obtainType" value="2">{{ $t('spell') }}</b-form-radio>
            </b-form-group>
            <!-- 设定时间 -->
            <div v-show="obtainType === '2'">
                <validation-provider #default="{ errors }" name="obtainTime" rules="required|positive|integer">
                    <b-input-group :append="$t('hours')" class="input-group-merge w-112 mt-2">
                        <!--时长-->
                        <b-form-input type="number" v-model="obtainTime" :placeholder="$t('duration')" />
                    </b-input-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </div>
            <!--保存-->
            <b-button class="w-94 mt-4" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!--积分下单抵现-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('creditForOrderCash')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="redeemEnable" name="check-button" switch inline
                    @change="pointsSwitchChange(2, redeemEnable)">
                </b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">如果关闭该功能后，则客户下单的时候将无法使用积分抵现</div>
        </div>
        <!--积分规则-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <LineTitle title="积分规则"></LineTitle>
            <validation-provider #default="{ errors }" name="earnNum" rules="positive">
                <div class="d-flex align-items-center mt-2">
                    <div class="color333 mr-1">下单获取</div>
                    <b-input-group prepend="$" class="input-group-merge w-220">
                        <b-form-input type="number" v-model="earnNum" placeholder="多少钱获取积分" />
                    </b-input-group>
                    <div class="mx-2"> = 1 积分 </div>
                </div>
                <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
            <div class="color999 mt-2 font-small-2">客户下单后，以实付金额计算，按照以上的配置获取到对应的积分。<br />
                如配置$10=1积分(不满10元不获取积分),则客户下单实付金额为$33,则获取到3积分
            </div>
            <validation-provider #default="{ errors }" name="redeemNum" rules="positive">
                <div class="d-flex align-items-center mt-2">
                    <div class="color333 mr-1">下单抵现</div>
                    <b-input-group append="积分" class="input-group-merge w-220">
                        <b-form-input type="number" v-model="redeemNum" placeholder="多少积分抵扣一块钱" />
                    </b-input-group>
                    <div class="mx-2"> = $1 </div>
                </div>
                <small class="text-danger">{{ errors[0] }}</small>
            </validation-provider>
            <div class="color999 mt-2 font-small-2">客户下单时，可以使用积分抵现。抵现比例按照以上的配置进行抵现。<br />
                如配置200积分=$1(不满200积分不进行抵现),则客户积分330,则可以抵现1元,剩余130积分</div>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!--积分过期规则-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('integralExpirationRule')"></LineTitle>
            <b-form-group class="mt-2">
                <b-form-radio v-model="expireType" value="1">积分不会过期，可永久使用</b-form-radio>
                <b-form-radio class="mt-2" v-model="expireType" value="2">积分会过期，需要配置清零日期</b-form-radio>
            </b-form-group>
            <!-- 设定时间 -->
            <div v-show="expireType === '2'">
                <validation-provider #default="{ errors }" name="expireTime" rules="required">
                    <b-form-group>
                        <el-date-picker v-model="expireTime" type="date"  format="MM/dd 11:59 A"
                            value-format="timestamp">
                        </el-date-picker>
                    </b-form-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </div>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!--订单退款自动扣除客户积分-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle title="订单退款自动扣除客户积分"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="orderRefundDeductEnable" switch inline
                    @change="pointsSwitchChange(3, orderRefundDeductEnable)">
                </b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">如果关闭该功能后，则客户订单退款时将不会自动扣除客户积分</div>
        </div>
    </div>
</template>
  
<script>
import vSelect from 'vue-select'


import { formatAMPM } from '@/utils/time'
import { mapState } from 'vuex'
import {
    point_setting_post,
    point_setting_get
} from '@/api/modules/customer'
import { businessHours } from '@/mixins/businessHours'

export default {
    components: {
        vSelect,

    },
    mixins: [businessHours],
    data() {

        return {
            waitSwitch: false,
            pointsEnable: false,
            orderObtainEnable: false,
            obtainType: "1",
            obtainTime: '',
            earnNum: '',
            redeemNum: null,
            expireTime: '',
            expireType: '1',
            //默认开启  退款自动扣除积分
            orderRefundDeductEnable: true,
            redeemEnable: true,
        }
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    created() {
        this.getSetting()
    },
    methods: {
        // 保存
        saveIntervalBtn() {
            let data = {
                merchantId: this.userInfo.merchantId,
                orderObtainEnable: this.orderObtainEnable ? 1 : 0,
                obtainType: this.obtainType ? Number(this.obtainType) : 1,
                obtainTime: this.obtainTime ? Number(this.obtainTime) : '',
                earnNum: this.earnNum ? Number(this.earnNum) : '',
                redeemNum: this.redeemNum ? Number(this.redeemNum) : '',
                expireType: this.expireType ? Number(this.expireType) : 1,
                expireTime: this.expireTime,
            }
            point_setting_post(data).then(res => {
                this.$message.success()
                this.getSetting()
            })

        },
        //获取页面配置
        getSetting() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            point_setting_get(params).then(res => {
                console.log(res, '获取');
                this.pointsEnable = res.pointsEnable === 1
                this.orderObtainEnable = res.orderObtainEnable === 1
                this.obtainType = JSON.stringify(res.obtainType)
                this.obtainTime = res.obtainTime
                this.redeemEnable = res.redeemEnable === 1
                this.earnNum = res.earnNum
                this.redeemNum = res.redeemNum
                this.expireType = JSON.stringify(res.expireType)
                this.expireTime = res.expireTime
                this.orderRefundDeductEnable = res.orderRefundDeductEnable === 1
                console.log(this.expireTime,'>>>', formatAMPM(res.expireTime, 'MM/dd'), );
            })

        },
        //开关设置
        pointsSwitchChange(type, val) {
            let params;
            if (type === 1) { //  积分功能开关
                params = {
                    merchantId: this.userInfo.merchantId,
                    pointsEnable: val ? 1 : 0,
                }
                point_setting_post(params).then(res => {
                    this.$message.success()
                }, (err) => {
                    this.pointsEnable = !val
                })
            } else if (type === 2) { //积分下单抵现
                params = {
                    merchantId: this.userInfo.merchantId,
                    redeemEnable: val ? 1 : 0,
                }
                point_setting_post(params).then(res => {
                    this.$message.success()
                }, (err) => {
                    this.redeemEnable = !val
                })
            } else if (type === 3) { // 退款自动扣除积分
                params = {
                    merchantId: this.userInfo.merchantId,
                    orderRefundDeductEnable: val ? 1 : 0
                }
                point_setting_post(params).then(res => {
                    this.$message.success()
                }, (err) => {
                    this.orderRefundDeductEnable = !val
                })
            }

        },
    }
}

</script>
  
<style lang="scss" scoped>
.base {
    width: 100%;
}
</style>
  