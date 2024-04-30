<template>
    <PSidebar
        :visible.sync="visible"
        :title="title"
        @cancel="cancelFun"
        @confirm="submitFun"
    >
        <validation-observer ref="couponForm" #default="{ invalid }">
            <div class="wrapper mt-40 d-flex mt-md-20 px-md-28">
                <div class="contentWrp w-100">
                    <div class="default-card p-28">
                        <!--                优惠类型-->
                        <div>
                            <div class="title">{{ $t("discountType") }}</div>
                            <div class="bformgroup">
                                <div
                                    class="bformradio"
                                    :class="{
                                        active: discountType === item.value,
                                    }"
                                    v-for="(item, index) in discountTypeOptions"
                                    :key="index"
                                    @click="changeDiscountType(item)"
                                >
                                    {{ item.text }}
                                </div>
                            </div>
                        </div>
                        <!--              折扣代码-->
                        <div class="mt-20">
                            <div class="title">{{ $t("discountCode") }}</div>
                            <validation-provider
                                #default="{ errors }"
                                :name="$t('discountCode')"
                                rules="required"
                            >
                                <b-input-group class="w-560">
                                    <b-form-input
                                        :placeholder="
                                            $t('discountCodePlaceholder')
                                        "
                                        v-model="code"
                                        @input="codeInputFun"
                                    ></b-form-input>
                                    <template #append>
                                        <b-button
                                            variant="primary"
                                            @click="getCouponCode"
                                            >{{ $t("randomCode") }}</b-button
                                        >
                                    </template>
                                </b-input-group>
                                <small class="text-danger">{{
                                    errors[0]
                                }}</small>
                            </validation-provider>
                            <div class="color999 my-12">
                                {{ $t("randomCodeTips") }}
                            </div>
                        </div>
                        <div class="mt-20 w-560 d-flex justify-content-between">
                            <!--                  折扣额-->
                            <div v-if="discountType == 1">
                                <div class="title">
                                    {{ $t("discountPrice") }}
                                </div>
                                <validation-provider
                                    #default="{ errors }"
                                    :name="$t('discountPrice')"
                                    rules="required"
                                >
                                    <b-input-group prepend="$">
                                        <b-form-input
                                            v-model="discountAmount"
                                            @input="priceInputFun"
                                        ></b-form-input>
                                    </b-input-group>
                                    <small class="text-danger">{{
                                        errors[0]
                                    }}</small>
                                </validation-provider>
                            </div>
                            <!--                  折扣比例-->
                            <div v-if="discountType == 2">
                                <div class="title">
                                    {{ $t("discountRatio") }}
                                </div>
                                <validation-provider
                                    #default="{ errors }"
                                    :name="$t('discountRatio')"
                                    rules="required|between:0,100"
                                >
                                    <b-input-group append="%">
                                        <b-form-input
                                            v-model="discountPercent"
                                            @input="percentInputFun"
                                        ></b-form-input>
                                    </b-input-group>
                                    <small class="text-danger">{{
                                        errors[0]
                                    }}</small>
                                </validation-provider>
                                <div class="color999 mt-12">
                                    {{
                                        langReplace($t("discountRatioTips"), [
                                            discountPercent || 0,
                                        ])
                                    }}
                                </div>
                            </div>
                            <div>
                                <div class="title">{{ $t("amountTotal") }}</div>
                                <validation-provider
                                    #default="{ errors }"
                                    :name="$t('amountTotal')"
                                    rules="postiveinteger|between:1,999999"
                                >
                                    <b-form-input
                                        v-model="repertoryNum"
                                    ></b-form-input>
                                    <small class="text-danger">{{
                                        errors[0]
                                    }}</small>
                                </validation-provider>
                            </div>
                        </div>
                        <!--          最低购买要求-->
                        <div class="mt-20">
                            <div class="title">{{ $t("minConsumption") }}</div>
                            <b-form-group v-slot="{ ariaDescribedby }">
                                <b-form-radio-group
                                    v-model="purchaseType"
                                    :aria-describedby="ariaDescribedby"
                                    name="radios-stacked"
                                    stacked
                                    @change="minAmountChange"
                                >
                                    <b-form-radio value="1">{{
                                        $t("noRequirement")
                                    }}</b-form-radio>
                                    <validation-provider
                                        #default="{ errors }"
                                        :name="$t('minConsumption')"
                                        :rules="{ required: purchaseType == 2 }"
                                    >
                                        <div
                                            class="mt-12 d-flex align-items-center"
                                        >
                                            <b-form-radio
                                                value="2"
                                            ></b-form-radio>
                                            <div class="text-nowrap">
                                                {{ $t("priceReaches") }}
                                            </div>
                                            <b-input-group
                                                prepend="$"
                                                class="w-120 mx-8"
                                            >
                                                <b-form-input
                                                    v-model="minAmount"
                                                    @input="minAmountInputFun"
                                                ></b-form-input>
                                            </b-input-group>
                                            <div
                                                class="text-nowrap"
                                                v-if="showLang"
                                            >
                                                时可以使用
                                            </div>
                                        </div>
                                        <small class="text-danger">{{
                                            errors[0]
                                        }}</small>
                                    </validation-provider>
                                </b-form-radio-group>
                            </b-form-group>
                        </div>
                        <!--          同享规则-->
                        <div class="mt-20">
                            <div class="title">{{ $t("sharingRule") }}</div>
                            <div class="color999 mb-12">
                                {{ $t("activityHint") }}
                            </div>
                            <b-form-checkbox v-model="pointsShareEnable">{{
                                $t("equalPoints")
                            }}</b-form-checkbox>
                        </div>
                    </div>
                    <div class="default-card p-28 mt-16">
                        <div class="title">{{ $t("effectiveTime") }}</div>
                        <div class="d-flex align-items-center mt-16">
                            <validation-provider
                                #default="{ errors }"
                                :name="$t('startDate')"
                                rules="required"
                            >
                                <div class="mr-40">
                                    <div>{{ $t("startDate") }}</div>

                                    <el-date-picker
                                        v-model="startDate"
                                        type="date"
                                        :placeholder="$t('position.prepareDate')"
                                    ></el-date-picker>
                                </div>
                                <small class="text-danger">{{
                                    errors[0]
                                }}</small>
                            </validation-provider>
                            <validation-provider
                                #default="{ errors }"
                                :name="$t('startTime')"
                                rules="required"
                            >
                                <div>
                                    <div>
                                        {{ $t("startTime") }} ({{ timezone }})
                                    </div>
                                    <el-time-picker
                                        v-model="startTime"
                                        :picker-options="pickerOptions"
                                        format="hh:mm A"
                                        :placeholder="$t('position.prepareTime')"
                                    ></el-time-picker>
                                </div>
                                <small class="text-danger">{{errors[0]}}</small>
                            </validation-provider>
                        </div>
                        <div class="d-flex align-items-center mt-16">
                            <div class="mr-40">
                                <div>{{ $t("endDate") }}</div>
                                <el-date-picker
                                    v-model="endDate"
                                    type="date"
                                    :placeholder="$t('position.prepareDate')"
                                    :disabled="isForever"
                                ></el-date-picker>
                            </div>
                            <div>
                                <div>{{ $t("endTime") }} ({{ timezone }})</div>
                                <div class="d-flex align-items-center">
                                    <el-time-picker
                                        v-model="endTime"
                                        :picker-options="pickerOptions"
                                        format="hh:mm A"
                                        :disabled="isForever"
                                        :placeholder="$t('position.prepareTime')"
                                    ></el-time-picker>
                                    <b-form-checkbox
                                        v-model="isForever"
                                        class="ml-20"
                                        >{{ $t("alwayValid") }}</b-form-checkbox
                                    >
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </validation-observer>
    </PSidebar>
</template>
<script>
import { getDict } from "@/api/modules/common";
import { coupon_code, coupon_detail } from "@/api/modules/coupon.js";
import { mapState } from "vuex";
import { timeStamp, getDateTimeZone, setDateTimeZone } from "@/utils/time.js";
import { priceLimit, codeLimit } from "@/utils/validators";
import { formatAMPM } from "@/utils/time";
import moment from 'moment';
export default {
    name: "AddCoupon",
    props:{
        timezoneOptions:{
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            visible: false,
            discountType: 1,
            discountTypeOptions: [
                { text: this.$t("fixedAmount"), value: 1 },
                { text: this.$t("percentage"), value: 2 },
            ],
            startDate: "",
            startTime: "",
            endDate: "",
            endTime: "",
            pickerOptions: {
                selectableRange: "00:00:00 - 23:59:59",
                format: "HH:mm A",
            },
            repertoryNum: 10000,
            purchaseType: 2,
            minAmount: "",
            code: "",
            discountAmount: "",
            discountPercent: "",
            isForever: false,
            pointsShareEnable: true,
            couponId: null
        };
    },
    computed: {
        ...mapState("user", ["merchantDetail"]),
        ...mapState("coupon", ["timezone"]),
        timezone() {
            let obj = this.timezoneOptions.find(
                (it) => it.value == this.merchantDetail.timeZone
            );
            return obj?.abbreviation;
        },
        timezoneNumber() {
            let obj = this.timezoneOptions.find(
                (it) => it.value == this.merchantDetail.timeZone
            );
            return obj?.value;
        },
        showLang() {
            return localStorage.getItem("posbee_lang") === "zh-hans";
        },
        title(){
            return this.couponId ? this.$t('editCoupon') : this.$t('addCoupon')
        }
    },
    methods: {
        open(couponId) {
            this.visible = true;
            if (!couponId) {
                this.couponId = null
                // 默认商户时区 开始日期
                this.startDate = Date.timeZoneNow()
                // 默认商户时区 开始时间
                this.startTime = Date.timeZoneNow()
                this.getCouponCode();
            }
            if (couponId) {
                this.couponId = couponId
                coupon_detail({ couponId: couponId }).then((res) => {

                    Object.assign(this.$data, res);
                    this.isForever = res.isForever === 1;
                    this.pointsShareEnable = res.pointsShareEnable === 1;
                    this.startDate = formatAMPM(res.startTime);
                    this.endDate = formatAMPM(res.endTime);
                    this.startTime = formatAMPM(res.startTime);
                    this.endTime = formatAMPM(res.endTime);
                    this.discountPercent = this.formatBy100(res.discountPercent);
                    this.discountAmount = this.except100(res.discountAmount);
                    this.minAmount = this.except100(res.minAmount);
                });
            }
        },
        getCouponCode() {
            coupon_code({ merchantId: this.merchantDetail.merchantId }).then(
                (res) => {
                    this.code = res;
                }
            );
        },
        cancelFun() {
            this.visible = false;
            this.discountType = 1;
            this.startDate = new Date();
            this.startTime = new Date();
            this.endDate = "";
            this.endTime = "";
            this.repertoryNum = 10000;
            this.purchaseType = 2;
            this.minAmount = "";
            this.code = "";
            this.discountAmount = "";
            this.discountPercent = "";
            this.isForever = false;
            this.pointsShareEnable = true;
            // this.timezoneOptions = [];

            this.$store.commit("coupon/SETCOUPONID", "");
        },
        submitFun() {
            this.$refs.couponForm.validate().then((success) => {
                if (!success) {
                    return;
                }
                
                // 转为时间戳
                const sT = timeStamp([moment(this.startDate).format("YYYY-MM-DD"), moment(this.startTime).format("HH:mm:ss")].join(' '))
                const eT = this.isForever ? "" : timeStamp([moment(this.endDate).format("YYYY-MM-DD"), moment(this.endTime).format("HH:mm:ss")].join(' '))
                // 将时间戳转为商户时区的时间
                let STimeZone  = getDateTimeZone(sT, this.timezoneNumber)
                let ETimeZone  = getDateTimeZone(eT, this.timezoneNumber)

                if(!moment(ETimeZone).isAfter(STimeZone) && !this.isForever){
                  this.$message.error(this.$t('startTimeAfterEndTime'))
                  return
                }
                const data = {
                    merchantId: this.merchantDetail.merchantId,
                    code: this.code,
                    couponId: this.couponId,
                    discountType: this.discountType,
                    [this.discountType == 1
                        ? "discountAmount"
                        : "discountPercent"]:
                        this.discountType == 1
                            ? this.formatBy100(Number(this.discountAmount))
                            : this.except100(Number(this.discountPercent)),
                    purchaseType: this.purchaseType,
                    minAmount: this.formatBy100(Number(this.minAmount)),
                    pointsShareEnable: this.pointsShareEnable ? 1 : 0,
                    repertoryNum: this.repertoryNum,
                    startTime: STimeZone,
                    endTime: ETimeZone,
                    isForever: this.isForever ? 1 : 0,
                };
                this.$emit("confirm", data);
            });
        },
        priceInputFun(value) {
            this.$nextTick(() => {
                //只能输入数字和小数
                this.discountAmount = priceLimit(value);
            });
        },
        percentInputFun(value) {
            this.$nextTick(() => {
                //只能输入数字和小数
                this.discountPercent = priceLimit(value);
            });
        },
        minAmountInputFun(value) {
            this.$nextTick(() => {
                //只能输入数字和小数
                this.minAmount = priceLimit(value);
            });
        },
        codeInputFun(value) {
            this.$nextTick(() => {
                //只能输入
                this.code = codeLimit(value);
            });
        },
        changeDiscountType(item) {
            this.discountType = item.value;
        },
        minAmountChange(val) {
            if (val == 1) {
                this.minAmount = "";
            }
        }
    },
};
</script>
<style scoped lang="scss">
.wrapper {
    width: 100%;
    height: 100vh;
    padding: 0 8vw;
    box-sizing: border-box;
    background-color: #fafafa;

    .contentWrp {
        height: calc(100vh - 116px);
        margin-left: 60px;
        overflow-x: hidden;
        overflow-y: scroll;
        -ms-overflow-style: none;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }
}

.title {
    margin-bottom: 0.5rem;
    color: #333333;
    font-weight: bold;
    font-size: 1.4rem;
}

.timeBox {
    width: 200px;
    height: 40px;
}

.bformgroup {
    width: 300px;
    height: 40px;
    display: flex;
    border: 1px solid #8157e9;
    border-radius: 8px;
    text-align: center;
    line-height: 40px;
    color: #8157e9;
    overflow: hidden;

    .bformradio {
        width: 150px;
    }

    .active {
        color: #fff;
        background-color: #695aff;
    }
}
</style>
