<template>
    <div>
        <b-row class="mb-20 px-16">
            <b-col lg="6" md="12" sm="12" class="p-0">
                <v-select
                    v-model="language"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    label="name"
                    :options="ticketLanguage"
                    :placeholder="$t('selectLangPlease')"
                    :clearable="false"
                    @input="langChangeFun"
                />
                <div class="ticket--slider mt-20">
                    <div class="mb-12 font-weight-bolder">{{ $t('fontSizeAdjustment') }}</div>
                    <vue-slider v-model="sliderValue" :min="1" @change="sliderChangeFun" :max="100" direction="ltr" />
                </div>
                <div class="ticket-instructions mt-12">{{ $t('textAdjustmentTips') }}</div>
                <div class="mt-12">
                    <span class="mr-12">{{ $t('lineSpacing') }}</span>
                    <b-form-spinbutton v-model="lineSpacing" inline min="0" max="6" @input="lineSpacingChangeFun" />
                </div>
            </b-col>
        </b-row>
        <b-row class="m-0">
            <b-col lg="12" md="12" sm="12" class="p-0">
                <vue-perfect-scrollbar ref="styleScrollbar" :settings="{ maxScrollbarLength: 150 }" style="height: calc(100vh - 480px)">
                    <!--页眉-->
                    <AppCollapse id="transaction-merchant-option">
                        <AppCollapseItem :isVisible.sync="merchantVisible" @visible="merchantVisibleChange">
                            <template slot="header">
                                <CollapseHeader :title="$t('pageHeader')" :contraction="merchantContraction"></CollapseHeader>
                            </template>
                            <b-row class="p-0 bg-FAFAFA mx-0 mt-20">
                                <b-col cols="12" class="p-20 mx-0">
                                    <b-form-checkbox v-model="isCheckAll" :indeterminate="indeterminate" @change="MerchantAllChange">{{ $t('merchantInformation') }}</b-form-checkbox>
                                    <div class="d-flex flex-wrap mt-20 mb-40">
                                        <b-form-checkbox class="ml-40" v-for="(item, index) in storeInfoOptions" v-model="storeInfo" :value="item.value" :key="index" @change="merchantInfoChangeFun">
                                            {{ item.label }}
                                        </b-form-checkbox>
                                    </div>
                                    <!--订单信息-->
                                    <b-form-checkbox v-model="orderInfoCheckAll" :indeterminate="orderInfoIndeterminate" @change="orderAllChange">{{ $t('orderInformation') }}</b-form-checkbox>
                                    <div class="d-flex flex-wrap mt-20 mb-12">
                                        <b-form-checkbox
                                            class="ml-40 mb-20"
                                            v-for="(item, index) in orderInfoOptions"
                                            v-model="otherChecked"
                                            :value="item.value"
                                            :key="index"
                                            @change="orderInfoChange"
                                        >
                                            {{ item.label }}
                                        </b-form-checkbox>
                                    </div>
                                    <div class="d-flex align-items-center pt-20">
                                        <span class="mr-20">{{ $t('topBlank') }}</span>
                                        <v-select
                                            style="background-color: #ffffff"
                                            class="w-160"
                                            v-model="topBlank"
                                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                            label="label"
                                            :options="blankOptions"
                                            :clearable="false"
                                            @input="topBlankFun"
                                        />
                                    </div>
                                </b-col>
                            </b-row>
                        </AppCollapseItem>
                    </AppCollapse>
                    <!--交易信息-->
                    <AppCollapse id="tip-info-option">
                        <AppCollapseItem :isVisible.sync="tranVisible" @visible="tranVisibleChange">
                            <template slot="header">
                                <CollapseHeader :title="$t('tipInformation')" :contraction="tranContraction"></CollapseHeader>
                            </template>
                            <b-row class="p-0 bg-FAFAFA mx-0 mt-20">
                                <b-col cols="12" class="d-flex pl-20 pr-20 pt-20 m-0 flex-wrap">
                                    <!--交易ID-->
                                    <b-form-checkbox class="mr-40 mb-20" v-model="tranIdCheck" value="tranId">{{ $t('transactionID') }}</b-form-checkbox>
                                    <!--交易时间-->
                                    <b-form-checkbox class="mr-40 mb-20" v-model="tranTimeCheck" value="tranTime">{{ $t('transactionTime') }}</b-form-checkbox>
                                    <!--支付方式-->
                                    <b-form-checkbox class="mr-40 mb-20" v-model="tranPayMethodCheck" value="tranPayMethod">{{ $t('paymentMethods') }}</b-form-checkbox>
                                    <!--金额信息-->
                                    <b-form-checkbox class="mr-40 mb-20" v-model="tranAmountCheck" value="tranAmount">{{ $t('amountInformation') }}</b-form-checkbox>
                                    <!--小费信息-->
                                    <b-form-checkbox class="mr-40 mb-20" v-model="tipInfoCheck" value="tipInfo">{{ $t('addTip') }}</b-form-checkbox>
                                    <b-form-checkbox class="mr-40 mb-20" v-model="extraTipCheck" value="extraTip">
                                        <div class="d-flex align-items-center">
                                            <span>Extra Tip</span>
                                            <div id="extra-tip" class="popover-icon ml-8"></div>
                                        </div>
                                    </b-form-checkbox>
                                    <b-form-checkbox class="mr-40 mb-20" v-model="signatureAreaCheck" value="signatureArea">{{ $t('signatureArea') }}</b-form-checkbox>
                                    <b-popover target="extra-tip" triggers="hover" placement="top">
                                        <div>{{ $t('extraTip') }}</div>
                                    </b-popover>
                                </b-col>
                            </b-row>
                        </AppCollapseItem>
                    </AppCollapse>
                    <!--页脚-->
                    <AppCollapse id="transaction-footer-option">
                        <AppCollapseItem :isVisible.sync="footerVisible" @visible="footerVisibleChange">
                            <template slot="header">
                                <CollapseHeader :title="$t('pagefooter')" :contraction="footerContraction"></CollapseHeader>
                            </template>
                            <b-row class="p-0 pt-20 pb-40 bg-FAFAFA mx-0 mt-20">
                                <b-col cols="12" class="p-20 m-0">
                                    <div>
                                        <b-form-checkbox class="" v-model="bottomTextCheck" value="bottomText">{{ $t('bottomCopyWriting') }}</b-form-checkbox>
                                        <b-form-textarea class="mt-20" v-model="bottomTextInstructions" :placeholder="$t('placeholder.copyWritingContent')" rows="4" maxlength="300" />
                                    </div>
                                    <div class="d-flex">
                                        <!--交易类型-->
                                        <b-form-checkbox class="mr-40 mt-40" value="tradingType" v-model="tradingTypeCheck">{{ $t('transactionType') }}</b-form-checkbox>
                                        <b-form-checkbox class="mr-40 mt-40" value="customerCopy" v-model="customerCopyCheck">{{ $t('customerCopy') }}</b-form-checkbox>
                                        <b-form-checkbox class="mr-40 mt-40" value="merchantCopy" v-model="merchantCopyChecked">{{ $t('merchantCopy') }}</b-form-checkbox>
                                    </div>
                                    <div class="d-flex mt-24">
                                        <b-form-checkbox v-model="printerTimeCheck" value="printerTime">{{ $t('printTime') }}</b-form-checkbox>
                                        <b-form-checkbox class="ml-20" v-model="printerNameCheck" value="printerName">{{ $t('printerName') }}</b-form-checkbox>
                                    </div>
                                    <div class="d-flex align-items-center pt-20">
                                        <span class="mr-20">{{ $t('bottomBlank') }}</span>
                                        <v-select
                                            style="background-color: #ffffff"
                                            class="w-160"
                                            v-model="bottomBlank"
                                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                            label="label"
                                            :options="blankOptions"
                                            :clearable="false"
                                            @input="bottomBlankFun"
                                        />
                                    </div>
                                </b-col>
                            </b-row>
                        </AppCollapseItem>
                    </AppCollapse>
                </vue-perfect-scrollbar>
            </b-col>
        </b-row>
    </div>
</template>

<script>
import { BFormSpinbutton } from 'bootstrap-vue';
import { mapState } from 'vuex';
import CollapseHeader from '../components/CollapseHeader';
import { storeInfoOptions, orderInfoOptions, blankOptions } from '@/dictionary/printer';

export default {
    components: {
        BFormSpinbutton,
        CollapseHeader
    },
    data() {
        this.storeInfoOptions = storeInfoOptions;
        this.orderInfoOptions = orderInfoOptions;
        this.blankOptions = blankOptions;
        //全部
        this.merchantChecked = storeInfoOptions.map((item) => item.value);
        this.orderInfoChecked = orderInfoOptions.map((item) => item.value);
        return {
            //门店信息
            storeInfo: [],
            //订单其他信息
            otherChecked: [],
            //交易ID
            tranIdCheck: [],
            //交易时间
            tranTimeCheck: [],
            //支付方式
            tranPayMethodCheck: [],
            //金额信息
            tranAmountCheck: [],
            //小费信息
            tipInfoCheck: [],
            extraTipCheck: [],
            signatureAreaCheck: [],
            //顶部留白
            topBlank: this.blankOptions[0],
            //底部文案
            bottomTextCheck: [],
            bottomTextInstructions: null,
            tradingTypeCheck: [],
            //顾客联
            customerCopyCheck: [],
            //商家联
            merchantCopyChecked: [],
            //打印时间
            printerTimeCheck: [],
            printerNameCheck: [],
            bottomBlank: this.blankOptions[0],
            //展开隐藏
            merchantVisible: true,
            tranVisible: true,
            footerVisible: true,
            merchantContraction: true,
            tranContraction: true,
            footerContraction: true
        };
    },
    computed: {
        ...mapState('printer', ['schemeDetail', 'ticketLanguage', 'language', 'sliderValue', 'lineSpacing']),
        isCheckAll: {
            get() {
                const { storeInfo, storeInfoOptions } = this;
                return storeInfo.length === storeInfoOptions.length;
            },
            set(val) {
                if (val) {
                    this.storeInfo = this.merchantChecked;
                }
            }
        },
        indeterminate() {
            const { storeInfo, storeInfoOptions } = this;
            return Boolean(storeInfo.length && storeInfo.length < storeInfoOptions.length);
        },
        orderInfoCheckAll: {
            get() {
                const { otherChecked, orderInfoOptions } = this;
                return otherChecked.length === orderInfoOptions.length;
            },
            set(val) {
                if (val) {
                    this.otherChecked = this.orderInfoChecked;
                }
            }
        },
        orderInfoIndeterminate() {
            const { otherChecked, orderInfoOptions } = this;
            return Boolean(otherChecked.length && otherChecked.length < orderInfoOptions.length);
        }
    },
    watch: {
        otherChecked(newVal) {
            let obj = {};
            this.orderInfoChecked.map((key) => {
                obj[key] = newVal.includes(key);
            });
            //去掉deviceName
            if (obj.hasOwnProperty('deviceName')) {
                delete obj.deviceName;
            }
            this.$bus.$emit('updateTicketConfig', 'order', {
                ...obj
            });
            this.$bus.$emit('updateTicketConfig', 'order', {
                ...obj
            });
            //订单号
            this.$bus.$emit('updateTicketConfig', 'orderSort', {
                showPart: newVal.includes('orderSort')
            });
            //取餐码
            this.$bus.$emit('updateTicketConfig', 'ticketNum', {
                showPart: newVal.includes('ticketNum')
            });
            //订单类型
            this.$bus.$emit('updateTicketConfig', 'orderType', {
                showPart: newVal.includes('orderType')
            });
            //订单渠道
            this.$bus.$emit('updateTicketConfig', 'channel', {
                showPart: newVal.includes('channel')
            });
            //下单时间
            this.$bus.$emit('updateTicketConfig', 'createTime', {
                showPart: newVal.includes('createTime')
            });
            //服务员
            this.$bus.$emit('updateTicketConfig', 'server', {
                showPart: newVal.includes('server')
            });
            //桌台和顾客人数
            this.$bus.$emit('updateTicketConfig', 'tableInfo', {
                showPart: newVal.includes('table') || newVal.includes('customers'),
                table: newVal.includes('table'),
                customers: newVal.includes('customers')
            });
            //设备名称
            this.$bus.$emit('updateTicketConfig', 'deviceName', {
                showPart: newVal.includes('deviceName')
            });
        },
        schemeDetail: {
            handler(newVal) {
                if (!newVal.ticketConfig) {
                    return;
                }
                Object.assign(this.$data, this.$options.data());
                this.storeInfo = this.merchantChecked;
                const { ticketConfig } = newVal;
                if (ticketConfig.merchant) {
                    let check = [];
                    for (let key in ticketConfig.merchant) {
                        let bool = ticketConfig.merchant[key];
                        if (bool && typeof bool === 'boolean' && key !== 'showPart') {
                            check.push(key);
                        }
                    }
                    this.storeInfo = check;
                }
                //订单信息
                ticketConfig.orderSort?.showPart && this.otherChecked.push('orderSort');
                ticketConfig.ticketNum?.showPart && this.otherChecked.push('ticketNum');
                ticketConfig.orderType?.showPart && this.otherChecked.push('orderType');
                ticketConfig.channel?.showPart && this.otherChecked.push('channel');
                ticketConfig.createTime?.showPart && this.otherChecked.push('createTime');
                ticketConfig.server?.showPart && this.otherChecked.push('server');
                ticketConfig.tableInfo?.table && this.otherChecked.push('table');
                ticketConfig.tableInfo?.customers && this.otherChecked.push('customers');
                ticketConfig.deviceName?.showPart && this.otherChecked.push('deviceName');

                if (ticketConfig.other?.topBlank) {
                    this.topBlank = this.blankOptions.find((item) => item.value === ticketConfig.other?.topBlank);
                }
                if (ticketConfig.other?.bottomBlank) {
                    this.bottomBlank = this.blankOptions.find((item) => item.value === ticketConfig.other?.bottomBlank);
                }

                ticketConfig.tranId?.showPart && this.tranIdCheck.push('tranId');
                ticketConfig.tranTime?.showPart && this.tranTimeCheck.push('tranTime');
                ticketConfig.tranPayMethod?.showPart && this.tranPayMethodCheck.push('tranPayMethod');
                ticketConfig.tranAmount?.showPart && this.tranAmountCheck.push('tranAmount');
                ticketConfig.tipInfo?.showPart && this.tipInfoCheck.push('tipInfo');

                ticketConfig.extraTip?.showPart && this.extraTipCheck.push('extraTip');
                ticketConfig.signatureArea?.showPart && this.signatureAreaCheck.push('signatureArea');

                ticketConfig.footer?.customerCopy && this.customerCopyCheck.push('customerCopy');
                ticketConfig.footer?.merchantCopy && this.merchantCopyChecked.push('merchantCopy');
                ticketConfig.footer?.tradingType && this.tradingTypeCheck.push('tradingType');
                ticketConfig.footer?.printerTime && this.printerTimeCheck.push('printerTime');
                ticketConfig.footer?.printerName && this.printerNameCheck.push('printerName');
                ticketConfig.footer?.bottomText && this.bottomTextCheck.push('bottomText');

                this.bottomTextInstructions = ticketConfig.footer.bottomTextInstructions;
                //全部不勾选默认折叠
                if (!this.storeInfo.length) {
                    this.merchantVisible = false;
                    this.contraction = false;
                }
            },
            deep: true,
            immediate: true
        },
        tranIdCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'tranId', {
                showPart: newVal.length > 0
            });
        },
        tranTimeCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'tranTime', {
                showPart: newVal.length > 0
            });
        },
        tranPayMethodCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'tranPayMethod', {
                showPart: newVal.length > 0
            });
        },
        tranAmountCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'tranAmount', {
                showPart: newVal.length > 0
            });
        },
        tipInfoCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'tipInfo', {
                showPart: newVal.length > 0
            });
        },
        signatureAreaCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'signatureArea', {
                showPart: newVal.length > 0
            });
        },
        extraTipCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'extraTip', {
                showPart: newVal.length > 0
            });
        },
        bottomTextCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                bottomText: newVal.length > 0
            });
        },
        tradingTypeCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                tradingType: newVal.length > 0
            });
        },
        customerCopyCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                customerCopy: newVal.length > 0
            });
        },
        merchantCopyChecked(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                merchantCopy: newVal.length > 0
            });
        },
        printerTimeCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                printerTime: newVal.length > 0
            });
        },
        printerNameCheck(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                printerName: newVal.length > 0
            });
        },
        bottomTextInstructions(newVal) {
            this.$bus.$emit('updateTicketConfig', 'footer', {
                bottomTextInstructions: newVal
            });
        }
    },
    mounted() {
        this.$bus.$on('setScrollPosition', this.setScrollPosition);
    },
    beforeDestroy() {
        this.$bus.$off('setScrollPosition', this.setScrollPosition);
    },
    methods: {
        setScrollPosition(type) {
            let top = 0;
            if (['merchant', 'order'].includes(type)) {
                top = document.getElementById(`transaction-merchant-option`).offsetTop;
            } else if (['tranId', 'tranTime', 'tranPayMethod', 'tranAmount', 'tipInfo'].includes(type)) {
                top = document.getElementById(`tip-info-option`).offsetTop;
            } else if (['footer'].includes(type)) {
                top = document.getElementById(`transaction-footer-option`).offsetTop;
            }
            this.$refs['styleScrollbar'].$el.scrollTo({
                top: top
            });
        },
        langChangeFun(val) {
            this.$store.commit('printer/SET_LANGUAGE', val);
            this.$bus.$emit('langSelectFun', val);
        },
        sliderChangeFun(val) {
            this.$store.commit('printer/SET_SLIDER_VALUE', val);
            this.$bus.$emit('sliderChangeFun', val);
        },
        lineSpacingChangeFun(val) {
            this.$store.commit('printer/SET_LINE_SPACING', val);
        },
        merchantInfoChangeFun(val) {
            this.$bus.$emit('updateTicketConfig', 'merchant', {
                showPart: val.length !== 0,
                logo: val.includes('logo'),
                name: val.includes('name'),
                address: val.includes('address'),
                mobile: val.includes('mobile')
            });
        },
        merchantVisibleChange(val) {
            this.merchantContraction = val;
        },
        tranVisibleChange(val) {
            this.tranContraction = val;
        },
        footerVisibleChange(val) {
            this.footerContraction = val;
        },
        MerchantAllChange(val) {
            if (!val) {
                this.storeInfo = [];
            }
            let obj = {};
            this.merchantChecked.map((key) => {
                obj[key] = val;
            });
            this.$bus.$emit('updateTicketConfig', 'merchant', {
                showPart: val,
                ...obj
            });
        },
        topBlankFun(val) {
            this.$bus.$emit('updateTicketConfig', 'other', {
                topBlank: val.value
            });
        },
        bottomBlankFun(val) {
            this.$bus.$emit('updateTicketConfig', 'other', {
                bottomBlank: val.value
            });
        },
        orderInfoChange(val) {
            this.$bus.$emit('updateTicketConfig', 'order', {
                showPart: val.length !== 0,
                orderSort: val.includes('orderSort'),
                ticketNum: val.includes('ticketNum'),
                orderType: val.includes('orderType'),
                channel: val.includes('channel'),
                createTime: val.includes('createTime'),
                server: val.includes('server'),
                table: val.includes('table'),
                customers: val.includes('customers')
            });
        },
        orderAllChange(val) {
            if (!val) {
                this.otherChecked = [];
            }
            let obj = {};
            this.orderInfoChecked.map((key) => {
                obj[key] = val;
            });
            this.$bus.$emit('updateTicketConfig', 'order', {
                showPart: val,
                ...obj
            });
        }
    }
};
</script>

<style lang="scss" scoped></style>
