<template>
    <div class="default-card" :class="cardClass">
        <div class="d-flex align-items-center mb-20" v-if="title">
            <LineTitle class="mr-20" :title="title"></LineTitle>
            <b-form-checkbox v-show="showSwitch" v-model="switchChecked" v-permiss="$route.name" name="check-button" switch inline @change="switchChange"></b-form-checkbox>
        </div>
        <!--插槽-->
        <slot name="top"></slot>
        <SmsEditor :defaultHTML="defaultHTML" @change="editorChangeFun" :variable="variableArr" :previewRemark="previewRemark"></SmsEditor>
        <!--保存-->
        <b-button v-show="showSaveBtn" class="w-94 mt-32" variant="primary" @click="saveFun">
            {{ $t('save') }}
        </b-button>
    </div>
</template>

<script>
import SmsEditor from '@/components/SmsEditor/SmsEditor';
export default {
    components: {
        SmsEditor
    },
    props: {
        smsId: {
            type: String,
            default: ''
        },
        //插入变量的数组
        defaultVariable: {
            type: Array,
            default: () => []
        },
        title: {
            type: String,
            default: ''
        },
        //是否需要padding
        noPadding: {
            type: Boolean,
            default: false
        },
        //是否显示switch
        showSwitch: {
            type: Boolean,
            default: true
        },
        //是否显示保存按钮
        showSaveBtn: {
            type: Boolean,
            default: true
        },
        defaultSwitch: {
            type: Boolean,
            default: false
        },
        previewRemark: {
            type: String,
            default: ''
        },
        defaultHTML: {
            type: String,
            default: ''
        }
    },
    data() {
        this.allVariable = [
            //客户名称
            { key: 'customer_name', text: this.$t('customerName'), value: 'Lily' },
            //门店名称
            { key: 'merchant_name', text: this.$t('merName'), value: 'Front' },
            //变量N
            { key: 'wait_table_num', text: 'N', value: 'N' },
            //等位号码
            { key: 'wait_num', text: this.$t('waitNumber'), value: 'Axx' },
            //等位URL
            { key: 'invite_url', text: this.$t('waitUrl'), value: 'https://xxxxx' },
            //反馈URL
            { key: 'feedback_url', text: this.$t('feedbackURL'), value: 'https://xxxxx' },
            // {key: 'wait_num', text: '桌号'},
            //就餐人数
            { key: 'people_num', text: this.$t('numberDiners'), value: 'xxx' },
            //时间
            { key: 'time', text: this.$t('dayTime'), isTime: true, value: 'xxxx-xx-xx xx:xx' },
            //自动过号时间
            { key: 'noshow_time', text: this.$t('automaticTime'), isTime: true, value: 'xxxx-xx-xx xx:xx' },
            //以下为预约的
            //预约时间
            { key: 'reservation_time', text: this.$t('reservationTime'), isTime: true, value: 'xxxx-xx-xx xx:xx' },
            //预约URL
            { key: 'notice_url', text: this.$t('reservationURL'), value: 'https://xxxxx' },
            //预约人数
            // {key: 'customer_num', text: this.$t('reservationPeople'), value: 'xxx'},
            { key: 'customer_num', text: this.$t('numberOfGuests'), value: 'xxx' },
            //提醒时间
            { key: 'time', text: this.$t('reminderTime'), isTime: true, value: 'xxxx-xx-xx xx:xx' },
            //收货人(客户名称)
            { key: 'consignee', text: this.$t('customerName'), value: 'xxx' },
            //餐厅地址
            { key: 'merchant_address', text: this.$t('restaurantAddress'), value: 'xxx' },
            //门店电话
            { key: 'merchant_phone', text: this.$t('storePhone'), value: 'xxxxxxx' },
            //取餐号/桌号
            { key: 'merchant_table_number', text: this.$t('orderNumber'), value: 'xxx' },
            { key: 'restaurant_name', text: this.$t('restaurantName'), value: 'xxx' },
            //点餐地址
            { key: 'online_url', text: this.$t('orderReceiptLink'), value: 'https://xxxxx' },
            //订单号
            { key: 'order_number', text: this.$t('orderNumber'), value: 'xxxxxxxxx' },
            //线上点餐地址
            { key: 'online_Ordering_url', text: this.$t('onlineOrderingAddress'), value: 'https://xxxxx' },
            //支付金额
            { key: 'total_amount', text: this.$t('payAmount'), value: '$xx' },
            //积分数量
            { key: 'point_num', text: this.$t('pointsQuantity'), value: 'N' },
            //积分余额
            { key: 'remind_point', text: this.$t('pointsBalance'), value: 'N' },
            //评价链接
            { key: 'review_link', text: this.$t('reviewLink'), value: 'https://xxxxx' }
        ];
        return {
            switchChecked: false,
            SMS: {},
            variableArr: []
        };
    },
    computed: {
        cardClass() {
            if (this.noPadding) {
                return '';
            }
            if (!this.showSaveBtn) {
                return 'pl-40 pr-40 pl-xs-28 pr-xs-28';
            }
            return 'p-40 p-xs-28';
        }
    },
    watch: {
        defaultVariable: {
            handler(newVal) {
                this.variableArr = newVal
                    ?.map((item) => {
                        let obj = this.allVariable.find((obj) => item === obj.key);
                        return obj;
                    })
                    .filter((item) => item !== undefined);
            },
            immediate: true
        },
        defaultSwitch: {
            handler(newVal) {
                this.switchChecked = newVal;
            },
            immediate: true
        },
        SMS: {
            handler(newVal) {
                this.$emit('change', newVal);
            },
            deep: true
        }
    },
    methods: {
        saveFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { smsId, switchChecked } = this;
            this.$emit('saveBtn', { smsId, switchChecked, ...this.SMS });
        },
        editorChangeFun(val) {
            this.SMS = val;
        },
        switchChange(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$emit('switchChange', { smsId: this.smsId, switch: val });
        }
    }
};
</script>

<style></style>
