<template>
    <div class="default-card p-40 p-xs-28">
        <LineTitle :title="$t('onlinePayWay')"></LineTitle>
        <ul class="mt-1">
            <div v-for="(item, index) in channelList" :key="index" class="email-media-list-item">
                <b-media tag="li" vertical-align="center">
                    <template v-slot:aside>
                        <b-form-checkbox v-model="item.enable" :value="1" :unchecked-value="0" :disabled="[2, 6].includes(item.paymentChannelId) && item.onlineTransactionFeeEnable !== 1" />
                    </template>

                    <div v-if="item.paymentChannelId === 1">
                        <h5 class="mt-0 mb-1">{{ item.payChannelName }}</h5>
                        <p class="mb-0 color999">
                            {{ $t('template.payInStoreContent') }}
                        </p>
                    </div>
                    <div class="d-flex justify-content-between align-items-center" :class="{ 'mt-24': item.onlineTransactionFeeEnable ? 'mt-24' : '' }" v-if="[2, 6].includes(item.paymentChannelId)">
                        <div>
                            <h5 class="mt-0 mb-1">{{ item.payChannelName }}</h5>
                            <p class="mb-0 colorFF3A3A" v-if="item.onlineTransactionFeeEnable !== 1">
                                {{ $t('template.payInCardConent') }}
                            </p>
                        </div>
                        <div @click="visible = true" style="cursor: pointer">
                            <i class="el-icon-service color695AFF"></i>
                        </div>
                    </div>
                </b-media>
                <div v-if="item.enable" class="d-flex align-items-center selected-box">
                    <span>{{ $t('usageScenarioSelection') }}</span>
                    <div class="channel-box">
                        <span class="mr-8">{{ orderTypeOptions.dineIn || $t('dine') }}</span>
                        <el-switch v-model="item.dineInEnable" active-color="#13ce66" :active-value="1" :inactive-value="0"></el-switch>
                    </div>
                    <div class="channel-box">
                        <span class="mr-8">{{ orderTypeOptions.pickup || $t('pickup') }}</span>
                        <el-switch v-model="item.pickupEnable" active-color="#13ce66" :active-value="1" :inactive-value="0"></el-switch>
                    </div>
                    <div class="channel-box">
                        <span class="mr-8">{{ orderTypeOptions.curbside || $t('carPickUp') }}</span>
                        <el-switch v-model="item.driveThruEnable" active-color="#13ce66" :active-value="1" :inactive-value="0"></el-switch>
                    </div>
                    <div class="channel-box">
                        <span class="mr-8">{{ orderTypeOptions.delivery || $t('delivery') }}</span>
                        <el-switch v-model="item.deliveryEnable" active-color="#13ce66" :active-value="1" :inactive-value="0"></el-switch>
                    </div>
                </div>
            </div>
        </ul>
        <b-button class="w-94 mt-2" variant="primary" @click="saveIntervalBtn">{{ $t('save') }}</b-button>

        <!-- 客服电话 -->
        <Modal v-model="visible" :title="$t('serviceMobile')" size="md">
            <b-row class="mb-20 mt-20 servePhone">
                <b-col cols="12" md="12">
                    <b-link class="font-weight-bolder" style="font-size: 1.5rem">{{ serviceMobile }}</b-link>
                </b-col>
            </b-row>
            <div slot="footer">
                <b-button variant="outline-primary" @click="visible = false">{{ $t('iKnow') }}</b-button>
            </div>
        </Modal>
    </div>
</template>

<script>
import { payment_channel, payment_channel_Enable } from '@/api/modules/pay';
import { get_common_dictionary } from '@/api/modules/wait';
import { flat } from 'postcss-rtl/lib/affected-props';
import { mapState } from 'vuex';
export default {
    components: {},
    props: {
        orderTypeOptions: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            inStoreSwitch: false,
            cardPointSwitch: false,
            cardPointSwitchDisabled: true,
            visible: false,
            channelList: [
                {
                    enable: 0,
                    extent: null,
                    merchantId: null,
                    payChannelName: this.$t('storePay'),
                    paymentChannelId: 1,
                    type: 1,
                    dineInEnable: 0,
                    pickupEnable: 0,
                    driveThruEnable: 0,
                    deliveryEnable: 0
                },
                {
                    enable: 0,
                    extent: null,
                    merchantId: null,
                    payChannelName: this.$t('cardPoint'),
                    paymentChannelId: 2,
                    type: 1,
                    dineInEnable: 0,
                    pickupEnable: 0,
                    driveThruEnable: 0,
                    deliveryEnable: 0
                },
                {
                    enable: 0,
                    extent: null,
                    merchantId: null,
                    payChannelName: 'Apple Pay',
                    paymentChannelId: 2,
                    type: 1,
                    dineInEnable: 0,
                    pickupEnable: 0,
                    driveThruEnable: 0,
                    deliveryEnable: 0
                }
            ],
            serviceMobile: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.getPaymentChannel();
        this.getCustomerPhone();
    },
    methods: {
        //获取支付方式
        getPaymentChannel() {
            let params = {
                merchantId: this.merchantDetail.merchantId
            };
            payment_channel(params).then((res) => {
                this.channelList = res;
            });
        },

        //获取客服电话
        getCustomerPhone() {
            get_common_dictionary({ code: 'CUSTOMER_SERVICE_MOBILE' }).then((res) => {
                this.serviceMobile = res.codeValue[0].value;
            });
        },
        saveIntervalBtn() {
            let data = this.channelList;
            payment_channel_Enable(data)
                .then((res) => {
                    this.$message.success();
                })
                .finally(() => {
                    this.getPaymentChannel();
                });
        }
    }
};
</script>

<style lang="scss" scoped>
.email-media-list-item {
    border: 1px solid #e6e6e6;
    padding: 20px;
    width: 100%;
    max-width: 76rem;
    &:nth-child(2) {
        border-top: none;
    }
}

ul {
    padding-left: 0 !important;
}

.servePhone {
    text-align: center;
}

.el-icon-service {
    font-size: 2rem;
}
.selected-box {
    margin-left: 38px;
    margin-top: 10px;
    padding: 10px 20px;
    background: #f7f7f7;
    .channel-box {
        margin-left: 50px;
    }
}
</style>
