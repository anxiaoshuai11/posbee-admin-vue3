<template>
    <div class="base">
        <div class="w-100">
            <SubTitle :title="$t('pointsRuleSetting')"></SubTitle>
        </div>
        <!--积分功能开关-->
        <div class="default-card p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('pointSwitch')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="pointsEnable" name="check-button" switch inline @change="pointsSwitchChange(1, pointsEnable)"></b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">{{ $t('pointRemarks') }}</div>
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
            <validation-observer #default="{ invalid }">
                <div v-show="obtainType === '2'">
                    <validation-provider #default="{ errors }" :name="$t('dayTime')" rules="required|positive|integer">
                        <b-input-group :append="$t('hours')" class="input-group-merge w-112 mt-2">
                            <!--时长-->
                            <b-form-input type="number" v-model="obtainTime" :placeholder="$t('duration')" onkeyup="value = value.replace(/[^\d]/g,'')" />
                        </b-input-group>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </div>
                <!--保存-->
                <b-button class="w-94 mt-4" :disabled="invalid && obtainType === '2'" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
            </validation-observer>
        </div>
        <!--积分下单抵现-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('creditForOrderCash')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="redeemEnable" name="check-button" switch inline @change="pointsSwitchChange(2, redeemEnable)"></b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">{{ $t('creditSwitchTip') }}</div>
        </div>
        <!--积分规则-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <validation-observer #default="{ invalid }">
                <LineTitle :title="$t('pointRule')"></LineTitle>
                <validation-provider #default="{ errors }" name="earnNum" rules="twodigits|positiveNumber">
                    <div class="d-flex align-items-center mt-2">
                        <div class="color333 mr-1">{{ $t('orderACQ') }}</div>
                        <b-input-group prepend="$" class="input-group-merge w-220">
                            <b-form-input type="number" v-model="earnNum" :placeholder="$t('placeholder.howMoneyGet')" />
                        </b-input-group>
                        <div class="mx-2">= {{ $t('onePoints') }}</div>
                        <div class="mx-2" v-show="earnNum > 0">$1 = {{ formatNumber(earnNum) }} {{ $t('pts') }}</div>
                    </div>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
                <div class="color999 mt-2 font-small-2">{{ $t('pointCoinRuleTip') }}</div>
                <validation-provider #default="{ errors }" name="redeemNum" rules="onedigits|positiveNumber">
                    <div class="d-flex align-items-center mt-2">
                        <div class="color333 mr-1">{{ $t('orderCredit') }}</div>
                        <b-input-group :append="$t('pts')" class="input-group-merge w-220">
                            <b-form-input type="number" v-model="redeemNum" :placeholder="$t('placeholder.howMoneyCut')" />
                        </b-input-group>
                        <div class="mx-2">= $1</div>
                    </div>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
                <div class="color999 mt-2 font-small-2">{{ $t('pointCreditTip') }}</div>
                <!--保存-->
                <b-button class="w-94 mt-2" :disabled="invalid" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
            </validation-observer>
        </div>
        <!--积分过期规则-->
        <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
            <LineTitle :title="$t('integralExpirationRule')"></LineTitle>
            <b-form-group class="mt-2">
                <b-form-radio v-model="expireType" value="1">{{ $t('notPointAging') }}</b-form-radio>
                <b-form-radio class="mt-2" v-model="expireType" value="2">{{ $t('hasPointAging') }}</b-form-radio>
            </b-form-group>
            <!-- 设定时间 -->
            <div class="d-flex" v-if="expireType === '2'">
                <validation-provider #default="{ errors }" :name="$t('dayTime')" rules="required">
                    <b-form-group>
                        <el-date-picker
                            v-model="expireTime"
                            type="date"
                            format="MM/dd [11:59PM]"
                            value-format="yyyy-MM-dd"
                            :picker-options="{ disabledDate: selectYear }"
                            :default-value="new Date()"
                        ></el-date-picker>
                    </b-form-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
                <div class="ml-20 mt-8" v-show="expireTime">{{ $t('expirationTimeTips') }}</div>
            </div>
            <!--保存-->
            <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>
        </div>
        <!--订单退款自动扣除客户积分20240822去掉该功能-->
        <div v-if="false" class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
            <div class="d-flex color333 flex-start">
                <LineTitle :title="$t('refundAutoCheck')"></LineTitle>
                <b-form-checkbox class="ml-1" v-model="orderRefundDeductEnable" switch inline @change="pointsSwitchChange(3, orderRefundDeductEnable)"></b-form-checkbox>
            </div>
            <div class="mt-2 font-small-2 color999">{{ $t('closedAutoSwitch') }}</div>
        </div>
    </div>
</template>

<script>
import vSelect from 'vue-select';
import { timeStamp, localTimeFormat } from '@/utils/time';
import { mapState } from 'vuex';
import { point_setting_post, point_setting_get } from '@/api/modules/customer';
import { businessHours } from '@/mixins/businessHours';

export default {
    components: {
        vSelect
    },
    mixins: [businessHours],
    data() {
        return {
            waitSwitch: false,
            pointsEnable: false,
            orderObtainEnable: false,
            obtainType: '1',
            obtainTime: '',
            earnNum: '',
            redeemNum: null,
            expireTime: '',
            expireType: '1',
            //默认开启  退款自动扣除积分
            orderRefundDeductEnable: true,
            redeemEnable: true
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail', 'currentOrganization']),
        organizationId() {
            //如果是免密登录，currentOrganization中就不会有organizationId，只能取merchantDetail中的
            return this.currentOrganization?.organizationId || this.merchantDetail.organizationId;
        }
    },
    created() {
        this.getSetting();
    },
    methods: {
        // 保存
        saveIntervalBtn() {
            if (this.expireType == 2 && !this.expireTime) return;
            let expireTime = this.expireTime + ' 23:59:59';
            let data = {
                organizationId: this.organizationId,
                merchantId: this.merchantDetail.merchantId,
                orderObtainEnable: this.orderObtainEnable ? 1 : 0,
                obtainType: this.obtainType ? Number(this.obtainType) : 1,
                obtainTime: this.obtainTime ? Number(this.obtainTime) : '',
                earnNum: this.earnNum ? Number(this.earnNum) * 100 : '',
                redeemNum: this.redeemNum ? Number(this.redeemNum) : '',
                expireType: this.expireType ? Number(this.expireType) : 1,
                expireTime: Date.localTimestampToTimezone({ timestamp: timeStamp(expireTime), zone: 'America/Los_Angeles' })
            };
            point_setting_post(data).then(() => {
                this.$message.success();
                this.getSetting();
            });
        },
        //获取页面配置
        getSetting() {
            let params = {
                merchantId: this.merchantDetail.merchantId,
                organizationId: this.organizationId
            };
            point_setting_get(params).then((res) => {
                this.pointsEnable = res.pointsEnable === 1;
                this.orderObtainEnable = res.orderObtainEnable === 1;
                this.obtainType = JSON.stringify(res.obtainType);
                this.obtainTime = res.obtainTime;
                this.redeemEnable = res.redeemEnable === 1;
                this.earnNum = res.earnNum ? res.earnNum / 100 : res.earnNum;
                this.redeemNum = res.redeemNum;
                this.expireType = JSON.stringify(res.expireType);
                this.expireTime = res.expireTime == null ? '' : Date.intlDateTimeFormat({ timestamp: res.expireTime, format: 'YYYY-MM-DD hh:mm:ss', zone: 'America/Los_Angeles' });
                this.orderRefundDeductEnable = res.orderRefundDeductEnable === 1;
            });
        },
        //开关设置
        pointsSwitchChange(type, val) {
            let base = {
                organizationId: this.organizationId,
                merchantId: this.merchantDetail.merchantId,
                earnNum: this.earnNum ? Number(this.earnNum) * 100 : '',
                redeemNum: this.redeemNum ? Number(this.redeemNum) : ''
            };
            let params;
            if (type === 1) {
                //  积分功能开关
                params = {
                    ...base,
                    pointsEnable: val ? 1 : 0
                };
                point_setting_post(params).then(
                    (res) => {
                        this.$message.success();
                    },
                    (err) => {
                        this.pointsEnable = !val;
                    }
                );
            } else if (type === 2) {
                //积分下单抵现
                params = {
                    ...base,
                    redeemEnable: val ? 1 : 0
                };
                point_setting_post(params).then(
                    (res) => {
                        this.$message.success();
                    },
                    (err) => {
                        this.redeemEnable = !val;
                    }
                );
            } else if (type === 3) {
                // 退款自动扣除积分
                params = {
                    ...base,
                    orderRefundDeductEnable: val ? 1 : 0
                };
                point_setting_post(params).then(
                    (res) => {
                        this.$message.success();
                    },
                    (err) => {
                        this.orderRefundDeductEnable = !val;
                    }
                );
            }
        },
        selectYear(time) {
            let month = time.getMonth() + 1;
            let day = time.getDate();
            if (month == 2) {
                if (day == 29) {
                    return true;
                }
            }
            return false;
        },
        formatNumber(val) {
            let num = Number(1 / val);
            // 保留两位小数
            let fixed = num.toFixed(2);
            // 去掉末尾多余的 0 和小数点
            return fixed.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
        }
    }
};
</script>

<style lang="scss" scoped>
.base {
    width: 100%;
}
</style>
