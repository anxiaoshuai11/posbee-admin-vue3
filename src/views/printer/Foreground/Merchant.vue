<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('pageHeader')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-0 bg-FAFAFA mx-0 mt-20">
                <b-col cols="12" class="p-20 mx-0">
                    <b-form-checkbox v-model="isCheckAll" :indeterminate="indeterminate" @change="MerchantAllChange">{{ $t('merchantInformation') }}</b-form-checkbox>
                    <div class="d-flex flex-wrap mt-20 mb-40">
                        <b-form-checkbox class="ml-40" v-for="(item, index) in storeInfoOptions" v-model="storeInfo" :value="item.value" :key="index" @change="merchantInfoChangeFun">
                            {{ item.label }}
                        </b-form-checkbox>
                    </div>
                    <b-form-checkbox v-model="orderInfoCheckAll" :indeterminate="orderInfoIndeterminate" @change="orderAllChange">{{ $t('orderInformation') }}</b-form-checkbox>
                    <div class="d-flex flex-wrap mt-20 mb-12">
                        <b-form-checkbox class="ml-40 mb-20" v-for="(item, index) in orderInfoOptions" v-model="otherChecked" :value="item.value" :key="index" @change="orderInfoChange">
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
</template>

<script>
import { mapState } from 'vuex';
import CollapseHeader from '../components/CollapseHeader';
import { storeInfoOptions, blankOptions } from '@/dictionary/printer';
import i18n from '@/libs/i18n';
export default {
    components: {
        CollapseHeader
    },
    data() {
        this.storeInfoOptions = storeInfoOptions;
        this.orderInfoOptions = [
            { label: i18n.t('number'), value: 'orderSort' },
            { label: i18n.t('orderType'), value: 'orderType' },
            { label: i18n.t('orderChannel_2'), value: 'channel' },
            { label: i18n.t('foodCode'), value: 'ticketNum' },
            { label: i18n.t('timeofOrder'), value: 'createTime' },
            { label: i18n.t('server'), value: 'server' },
            { label: i18n.t('diningTable'), value: 'table' },
            { label: i18n.t('customersNumber'), value: 'customers' },
            { label: i18n.t('kioskDeviceName'), value: 'deviceName' },
            { label: i18n.t('orderLocator'), value: 'orderLocator' }
        ];
        this.blankOptions = blankOptions;
        //全部
        this.merchantChecked = storeInfoOptions.map((item) => item.value);
        this.orderInfoChecked = this.orderInfoOptions.map((item) => item.value);
        return {
            //门店信息
            storeInfo: [],
            //订单其他信息
            otherChecked: [],
            //顶部留白
            topBlank: this.blankOptions[0],
            contraction: true,
            defaultVisible: true
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeDetail']),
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
            //去掉号码牌
            if (obj.hasOwnProperty('orderLocator')) {
                delete obj.orderLocator;
            }
            //旧版本使用的是order模块，现在可以废弃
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
            //订单类型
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
            //号码牌
            this.$bus.$emit('updateTicketConfig', 'orderLocator', {
                showPart: newVal.includes('orderLocator')
            });
        },
        schemeDetail: {
            handler(newVal) {
                //数据回填
                if (!newVal.ticketConfig) {
                    //没有数据时使用默认数据
                    if (newVal.type === 1) {
                        this.storeInfo = this.merchantChecked;
                        this.otherChecked = this.orderInfoChecked;
                    } else if (newVal.type === 2) {
                        this.storeInfo = [];
                        this.otherChecked = ['orderSort', 'orderType', 'ticketNum', 'createTime'];
                    }
                    return;
                }
                Object.assign(this.$data, this.$options.data());
                const { ticketConfig } = newVal;
                if (ticketConfig.merchant) {
                    this.topBlank = this.blankOptions.find((item) => item.value === ticketConfig.merchant.topBlank);
                    let check = [];
                    for (let key in ticketConfig.merchant) {
                        let bool = ticketConfig.merchant[key];
                        if (bool && typeof bool === 'boolean' && key !== 'showPart') {
                            check.push(key);
                        }
                    }
                    this.storeInfo = check;
                }
                if (ticketConfig.order) {
                    let check = [];
                    for (let key in ticketConfig.order) {
                        let bool = ticketConfig.order[key];
                        if (typeof bool === 'boolean' && bool && key !== 'showPart') {
                            check.push(key);
                        }
                    }
                    this.otherChecked = check;
                }
                if (ticketConfig.deviceName?.showPart && !this.otherChecked.includes('deviceName')) {
                    this.otherChecked.push('deviceName');
                }
                if (ticketConfig.orderLocator.showPart && !this.otherChecked.includes('orderLocator')) {
                    this.otherChecked.push('orderLocator');
                }
                //全部不勾选默认折叠
                if (!this.storeInfo.length && !this.otherChecked?.length) {
                    this.defaultVisible = false;
                    this.contraction = false;
                }
            },
            immediate: true
        }
    },
    methods: {
        visibleChange(val) {
            this.contraction = val;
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
        merchantInfoChangeFun(val) {
            this.$bus.$emit('updateTicketConfig', 'merchant', {
                showPart: val.length !== 0,
                logo: val.includes('logo'),
                name: val.includes('name'),
                address: val.includes('address'),
                mobile: val.includes('mobile')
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
        topBlankFun(val) {
            this.$bus.$emit('updateTicketConfig', 'merchant', {
                topBlank: val.value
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
