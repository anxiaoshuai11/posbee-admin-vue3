<template>
    <div>
        <!-- 游客短信模版 -->
        <SmsTemplate
            ref="guestTemplate"
            id="kioskGuestSms"
            :showSwitch="true"
            :defaultSwitch="kioskOrderMemberSuccessEnable"
            smsId="kioskGuestSms"
            class="smsPosition mt-32"
            :defaultHTML="guestContent"
            :title="$t('kioskOrderSmsNotification')"
            :defaultVariable="guestVariables"
            :showSaveBtn="false"
            @switchChange="(val) => handleGuestSwitchChange(val)"
            @change="(val) => handleGuestChange(val)"
        >
            <template #top>
                <div class="mt-1 posOrder-placeholder" style="margin-bottom: 20px">
                    {{ $t('kioskOrderSmsDescription') }}
                </div>
                <div class="mt-20 mb-20">
                    <span class="mr-10 fs-16 fw-700">{{ $t('guestSmsTemplate') }}</span>
                </div>
            </template>
        </SmsTemplate>
        <!-- 会员短信模版 -->
        <SmsTemplate
            ref="memberTemplate"
            id="kioskMemberSms"
            smsId="kioskMemberSms"
            class="smsPosition"
            :defaultHTML="memberContent"
            :defaultVariable="memberVariables"
            :showSaveBtn="false"
            @change="(val) => handleMemberChange(val)"
        >
            <template #top>
                <div class="mt-20 mb-20">
                    <span class="mr-10 fs-16 fw-700">{{ $t('memberSmsTemplate') }}</span>
                    <span class="fs-12" v-show="paymentToVipEnable">{{ $t('payToMemberOrderCompletionSmsNote') }}</span>
                </div>
            </template>
        </SmsTemplate>
        <!-- 统一保存按钮 -->
        <b-button class="w-94 ml-40 mb-32" variant="primary" @click="saveAllBtn">
            {{ $t('save') }}
        </b-button>
    </div>
</template>

<script>
import SmsTemplate from '@/components/SmsTemplate/SmsTemplate.vue';
import { mapState } from 'vuex';
import { order_base_post } from '@/api/modules/order';

export default {
    name: 'KioskOrderSmsSetting',
    components: {
        SmsTemplate
    },
    data() {
        return {
            kioskOrderMemberSuccessEnable: false,
            guestContent: '',
            memberContent: '',
            guestData: {},
            memberData: {},
            // 变量配置
            guestVariables: ['restaurant_name', 'customer_name', 'merchant_address', 'online_Ordering_url', 'order_number', 'total_amount']
        };
    },
    props: {
        orderData: {
            type: Object,
            default: () => ({})
        },
        //支付即会员是否开启
        paymentToVipEnable: {
            type: Boolean,
            default: false
        },
        pointsEnable: {
            type: Boolean,
            default: false
        },
        featureEnable: {
            type: Boolean,
            default: false
        }
    },
    watch: {
        orderData: {
            handler(newVal) {
                if (newVal && Object.keys(newVal).length > 0) {
                    this.init();
                }
            },
            immediate: true,
            deep: true
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        // 会员变量列表：根据评价功能开关动态计算
        memberVariables() {
            let variables = ['restaurant_name', 'customer_name', 'merchant_address', 'online_Ordering_url', 'order_number', 'total_amount'];
            // 如果积分功能开启，添加积分参数
            if (this.pointsEnable) {
                variables.push('point_num', 'remind_point');
            }
            // 如果评价功能开启，添加评价参数
            if (this.featureEnable) {
                variables.push('review_link');
            }
            return variables;
        }
    },
    methods: {
        init() {
            if (!this.orderData || Object.keys(this.orderData).length === 0) {
                return;
            }
            const res = this.orderData;
            this.kioskOrderMemberSuccessEnable = res.kioskOrderMemberSuccessEnable == 1;
            // 游客内容
            this.guestContent = res.kioskOrderGuestSuccessContent;
            // 会员内容
            this.memberContent = this.pointsEnable || res.kioskOrderMemberSuccessContentModified ? res.kioskOrderMemberSuccessContent : res.kioskOrderGuestSuccessContent;
        },
        handleGuestChange(val) {
            this.guestData = val;
        },
        handleMemberChange(val) {
            this.memberData = val;
        },
        handleGuestSwitchChange(val) {
            this.kioskOrderMemberSuccessEnable = val.switch;
        },
        // 统一保存
        saveAllBtn() {
            let param = this.deepClone(this.orderData || {});
            param.kioskOrderGuestSuccessContent = this.guestData?.submitText || '';
            param.kioskOrderMemberSuccessEnable = this.kioskOrderMemberSuccessEnable ? 1 : 0;
            param.kioskOrderMemberSuccessContent = this.memberData?.submitText || '';

            order_base_post(param).then((res) => {
                this.$message.success();
                this.$emit('refresh');
            });
        }
    }
};
</script>

<style scoped lang="scss"></style>
