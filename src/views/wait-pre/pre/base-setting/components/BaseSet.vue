<template>
    <div class="">
        <!--预约基础设置-->
        <LineTitle class="mb-20" :title="$t('reservationBaseSet')"></LineTitle>
        <div class="d-flex flex-column">
            <div class="d-flex align-items-center mt-12">
                <!--在线预约功能开关-->
                <div class="mr-12 color333">{{ $t('onlineReservationSwitch') }}</div>
                <b-form-checkbox :checked="onlineEnable" name="check-button" v-permiss="$route.name" switch inline @change="onlinePreChange"></b-form-checkbox>
            </div>
        </div>

        <!--分割线-->
        <div class="line mb-40 mt-40"></div>

        <div class="d-flex align-items-center">
            <div class="d-flex align-items-center flex-wrap">
                <!--允许提前预约的天数-->
                <div class="color333 mb-xs-12">{{ $t('advanceBooking') }}</div>
                <b-input-group class="tableNum-input ml-16 mr-16">
                    <b-form-input type="number" v-model="availableDay" :placeholder="$t('dayNum')" min="1" max="999" @input="validateInput" />
                </b-input-group>
                <div class="color333 mr-1 mb-xs-12">{{ $t('daysBooking') }}</div>
            </div>
            <!--保存-->
            <b-button class="w-94" variant="primary" @click="limitSave">{{ $t('save') }}</b-button>
        </div>

        <!--分割线-->
        <div class="line mb-40 mt-40"></div>

        <b-row>
            <!--预约短信验证-->
            <b-col lg="3" md="6" sm="12">
                <div class="d-flex align-items-center">
                    <div class="mr-12 color333">{{ $t('reservationSMSver') }}</div>
                    <b-form-checkbox :checked="onlineVerifyEnable" name="check-button" v-permiss="$route.name" switch inline @change="authenticationChange"></b-form-checkbox>
                </div>
            </b-col>
        </b-row>

        <!--分割线-->
        <div class="line mb-40 mt-40"></div>
    </div>
</template>

<script>
import { set_online_available_limit } from '@/api/modules/pre';
import vSelect from 'vue-select';
import { mapState } from 'vuex';
import { set_online_enable, set_online_verify_enable } from '@/api/modules/pre';

export default {
    components: {
        vSelect
    },
    props: {
        baseSetting: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            onlineEnable: true,
            onlineVerifyEnable: false,
            availableDay: 15
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    watch: {
        baseSetting(newVal) {
            this.onlineEnable = newVal.onlineEnable === 1;
            this.onlineVerifyEnable = newVal.onlineVerifyEnable === 1;
            this.availableDay = newVal.advanceReservationNum;
            //防止showReservation为null
            newVal.showReservation = newVal.showReservation || 0;
        }
    },
    methods: {
        // 在线预约功能开关
        onlinePreChange(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { merchantId } = this.userInfo;
            set_online_enable(merchantId)
                .then(() => {
                    this.$message.success();
                })
                .catch(() => {
                    this.onlineEnable = !this.onlineEnable;
                });
        },
        authenticationChange(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { merchantId } = this.userInfo;
            set_online_verify_enable(merchantId)
                .then(() => {
                    this.$message.success();
                })
                .catch(() => {
                    this.onlineVerifyEnable = !this.onlineVerifyEnable;
                });
        },
        limitSave() {
            if (this.$permissionIntercept(this.$route.name)) return;
            if (!String(this.availableDay).trim()) {
                return;
            }
            set_online_available_limit({
                availableDay: this.availableDay,
                merchantId: this.userInfo.merchantId
            }).then(() => {
                this.$message.success();
            });
        },
        validateInput() {
            // 确保输入是正整数且最多三位数字
            this.$nextTick(() => {
                this.availableDay = Math.max(1, Math.min(999, Math.round(this.availableDay)));
            });
        }
    }
};
</script>

<style lang="scss" scoped>
@import '@core/scss/vue/libs/vue-select.scss';
.tableNum-input {
    width: 40px;
    .form-control {
        text-align: center;
        padding: 0 !important;
    }
}
</style>
