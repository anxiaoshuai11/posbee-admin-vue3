<template>
    <div>
        <!--客户下单成功后，自动发送该信息 - 游客短信模版-->
        <SmsTemplate
            ref="orderSuccessGuestTemplate"
            id="orderSuccessGuest"
            smsId="orderSuccessGuest"
            class="smsPosition mt-32"
            :defaultSwitch="confirmSmsEnable"
            :defaultHTML="SMSsetting.confirmSmsContent"
            :title="$t('template.orderSuccess')"
            :defaultVariable="orderSuccessGuestVariables"
            :showSaveBtn="false"
            @switchChange="(val) => handleOrderSuccessGuestSwitchChange(val)"
            @change="(val) => handleOrderSuccessGuestChange(val)"
        >
            <template #top>
                <div class="mt-20 mb-20">
                    <span class="mr-10 fs-16 fw-700">{{ $t('guestSmsTemplate') }}</span>
                </div>
            </template>
        </SmsTemplate>
        <!--客户下单成功后，自动发送该信息 - 会员短信模版-->
        <SmsTemplate
            ref="orderSuccessMemberTemplate"
            id="orderSuccessMember"
            smsId="orderSuccessMember"
            class="smsPosition mb-32"
            :defaultHTML="SMSsetting.confirmSmsMemberContent"
            :defaultVariable="orderSuccessMemberVariables"
            :showSaveBtn="false"
            @change="(val) => handleOrderSuccessMemberChange(val)"
        >
            <template #top>
                <div class="mt-20 mb-20">
                    <span class="mr-10 fs-16 fw-700">{{ $t('memberSmsTemplate') }}</span>
                    <span class="fs-12" v-show="paymentToVipEnable">{{ $t('payToMemberOrderCompletionSmsNote') }}</span>
                </div>
            </template>
        </SmsTemplate>
        <!-- 统一保存按钮 - 订单成功 -->
        <b-button class="w-94 ml-40 mb-32" variant="primary" @click="saveOrderSuccessAll">
            {{ $t('save') }}
        </b-button>
        <!--自提/车道自提：订单已准备就绪，自动发送信息 - 游客短信模版-->
        <SmsTemplate
            ref="orderReadyGuestTemplate"
            id="orderReadyGuest"
            smsId="orderReadyGuest"
            class="smsPosition"
            :defaultSwitch="pickupReadySmsEnable"
            :defaultHTML="SMSsetting.pickupReadySmsContent"
            :title="$t('selfOrderReady', { x: target })"
            :defaultVariable="orderReadyGuestVariables"
            :showSaveBtn="false"
            @switchChange="(val) => handleOrderReadyGuestSwitchChange(val)"
            @change="(val) => handleOrderReadyGuestChange(val)"
        >
            <template #top>
                <div class="mt-20 mb-20">
                    <span class="mr-10 fs-16 fw-700">{{ $t('guestSmsTemplate') }}</span>
                </div>
            </template>
        </SmsTemplate>
        <!--自提/车道自提：订单已准备就绪，自动发送信息 - 会员短信模版-->
        <SmsTemplate
            ref="orderReadyMemberTemplate"
            id="orderReadyMember"
            smsId="orderReadyMember"
            class="smsPosition"
            :defaultHTML="SMSsetting.pickupReadySmsMemberContent"
            :defaultVariable="orderReadyMemberVariables"
            :showSaveBtn="false"
            @change="(val) => handleOrderReadyMemberChange(val)"
        >
            <template #top>
                <div class="mt-20 mb-20">
                    <span class="mr-10 fs-16 fw-700">{{ $t('memberSmsTemplate') }}</span>
                    <span class="fs-12" v-show="paymentToVipEnable">{{ $t('payToMemberOrderCompletionSmsNote') }}</span>
                </div>
            </template>
        </SmsTemplate>
        <!-- 统一保存按钮 - 订单准备就绪 -->
        <b-button class="w-94 ml-40 mb-32" variant="primary" @click="saveOrderReadyAll">
            {{ $t('save') }}
        </b-button>
    </div>
</template>
<script>
import SmsTemplate from '@/components/SmsTemplate/SmsTemplate.vue';
import { online_sms_content, pickup_sms_content, online_sms_enable, pickup_sms_enable, online_setting_get } from '@/api/modules/order';
import { mapState } from 'vuex';
import { language_dingstyle_map } from '@/api/modules/language';
export default {
    components: {
        SmsTemplate
    },
    props: {
        pointsEnable: {
            type: Boolean,
            default: false
        },
        paymentToVipEnable: {
            type: Boolean,
            default: false
        },
        featureEnable: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            confirmSmsEnable: false,
            pickupReadySmsEnable: false,
            //服务的获取的页面配置
            SMSsetting: {},
            // 数据收集
            orderSuccessGuestData: {},
            orderSuccessMemberData: {},
            orderReadyGuestData: {},
            orderReadyMemberData: {},
            target: ''
        };
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        // 订单成功短信变量列表 - 游客
        orderSuccessGuestVariables() {
            return ['merchant_name', 'consignee', 'online_url', 'total_amount'];
        },
        // 订单成功短信变量列表 - 会员
        orderSuccessMemberVariables() {
            let variables = ['merchant_name', 'consignee', 'online_url', 'total_amount'];
            // 如果积分功能开启，添加积分参数
            if (this.pointsEnable) {
                variables.push('point_num', 'remind_point');
            }
            // 如果评价功能开启，添加评价参数
            if (this.featureEnable) {
                variables.push('review_link');
            }
            return variables;
        },
        // 订单准备就绪短信变量列表 - 游客
        orderReadyGuestVariables() {
            return ['merchant_name', 'consignee', 'order_number', 'total_amount'];
        },
        // 订单准备就绪短信变量列表 - 会员
        orderReadyMemberVariables() {
            let variables = ['merchant_name', 'consignee', 'order_number', 'total_amount'];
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
    created() {
        this.getSms();
        this.getOrderTypeMap();
    },
    methods: {
        getSms() {
            let params = {
                merchantId: this.userInfo.merchantId
            };
            online_setting_get(params).then((res) => {
                if (res.onlineOrderSmsSettingVO) {
                    let { onlineOrderSmsSettingVO } = res;
                    this.SMSsetting = onlineOrderSmsSettingVO;
                    this.SMSsetting.confirmSmsMemberContent =
                        this.pointsEnable || onlineOrderSmsSettingVO.confirmSmsMemberContentModified ? onlineOrderSmsSettingVO.confirmSmsMemberContent : onlineOrderSmsSettingVO.confirmSmsContent;
                    this.SMSsetting.pickupReadySmsMemberContent =
                        this.pointsEnable || onlineOrderSmsSettingVO.pickupReadySmsMemberContentModified
                            ? onlineOrderSmsSettingVO.pickupReadySmsMemberContent
                            : onlineOrderSmsSettingVO.pickupReadySmsContent;
                    // 开关
                    this.confirmSmsEnable = onlineOrderSmsSettingVO.confirmSmsEnable === 1;
                    this.pickupReadySmsEnable = onlineOrderSmsSettingVO.pickupReadySmsEnable === 1;
                }
            });
        },
        // 数据收集方法
        handleOrderSuccessGuestChange(val) {
            this.orderSuccessGuestData = val;
        },
        handleOrderSuccessMemberChange(val) {
            this.orderSuccessMemberData = val;
        },
        handleOrderReadyGuestChange(val) {
            this.orderReadyGuestData = val;
        },
        handleOrderReadyMemberChange(val) {
            this.orderReadyMemberData = val;
        },
        // 开关变化处理
        handleOrderSuccessGuestSwitchChange(val) {
            //客户下单成功 开关状态
            online_sms_enable(this.userInfo.merchantId)
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.confirmSmsEnable = !val.switch;
                });
        },
        handleOrderReadyGuestSwitchChange(val) {
            pickup_sms_enable(this.userInfo.merchantId)
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.pickupReadySmsEnable = !val.switch;
                });
        },
        // 统一保存 - 订单成功
        saveOrderSuccessAll() {
            let data = {
                merchantId: this.userInfo.merchantId,
                content: (this.orderSuccessGuestData?.submitText || '').replace(/[\u200B-\u200D\uFEFF]/g, ''),
                memberContent: (this.orderSuccessMemberData?.submitText || '').replace(/[\u200B-\u200D\uFEFF]/g, '')
            };
            online_sms_content(data).then((res) => {
                this.$message.success();
            });
        },
        // 统一保存 - 订单准备就绪
        saveOrderReadyAll() {
            let data = {
                merchantId: this.userInfo.merchantId,
                content: (this.orderReadyGuestData?.submitText || '').replace(/[\u200B-\u200D\uFEFF]/g, ''),
                memberContent: (this.orderReadyMemberData?.submitText || '').replace(/[\u200B-\u200D\uFEFF]/g, '')
            };
            pickup_sms_content(data).then((res) => {
                this.$message.success();
            });
        },
        getOrderTypeMap() {
            language_dingstyle_map(this.merchantDetail.merchantId).then((res) => {
                this.target = (res.pickup || this.$t('pickup')) + '/' + (res.curbside || this.$t('carPickUp'));
            });
        }
    }
};
</script>
