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
                    <!--订单信息-->
                    <div class="d-flex flex-wrap mt-20 mb-12">
                        <!--  station -->
                        <div v-if="orderMsgType === 1">
                            <b-form-checkbox v-model="orderInfoCheckAll" :indeterminate="orderInfoIndeterminate" @change="orderAllChange">{{ $t('orderInformation') }}</b-form-checkbox>
                            <div class="d-flex flex-wrap mt-20 mb-12">
                                <!--  Front Station  -->
                                <b-form-checkbox class="ml-40 mb-20" v-for="(item, index) in initOrderInfoOptions" v-model="otherChecked" :value="item.value" :key="index" @change="stationChangeFun">
                                    {{ item.label }}
                                </b-form-checkbox>
                            </div>
                        </div>
                        <!-- Online Order  -->
                        <div v-if="[2, 3].includes(orderMsgType)">
                            <b-form-checkbox v-model="onlineOrderCheckedAll" :indeterminate="onlineOrderIndeterminate" @change="onlineOrderAllChange">{{ $t('orderInformation') }}</b-form-checkbox>
                            <div class="d-flex flex-wrap mt-20 mb-12">
                                <b-form-checkbox
                                    class="ml-40 mb-20"
                                    v-for="(item, index) in initOlineOrderInfoOptions"
                                    v-model="onlineOrderChecked"
                                    :value="item.value"
                                    :key="index"
                                    @change="onlineOrderChangeFun"
                                >
                                    {{ item.label }}
                                </b-form-checkbox>
                            </div>
                        </div>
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
    props: {
        //小票的类型
        orderMsgType: {
            type: Number,
            default: 1
        }
    },
    data() {
        let initOrderInfoOptions = [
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
        let initOlineOrderInfoOptions = [
            { label: i18n.t('number'), value: 'orderSort' },
            { label: i18n.t('orderType'), value: 'ooOrderType' },
            { label: i18n.t('orderChannel_2'), value: 'ooChannel' },
            { label: i18n.t('foodCode'), value: 'ticketNum' },
            { label: i18n.t('timeofOrder'), value: 'createTime' },
            { label: i18n.t('server'), value: 'server' },
            { label: i18n.t('diningTable'), value: 'table' },
            { label: i18n.t('customersNumber'), value: 'customers' },
            { label: i18n.t('kioskDeviceName'), value: 'deviceName' },
            { label: i18n.t('orderLocator'), value: 'orderLocator' }
        ];
        this.storeInfoOptions = storeInfoOptions;
        //station
        this.orderInfoOptions = initOrderInfoOptions.map((item) => item.value);
        //在线订单和三方外卖的订单信息
        this.onlineOrderInfoOptions = initOlineOrderInfoOptions.map((item) => item.value);
        this.blankOptions = blankOptions;
        //全部
        this.merchantChecked = storeInfoOptions.map((item) => item.value);

        return {
            //门店信息
            storeInfo: [],
            //station订单其他信息
            otherChecked: [],
            onlineOrderChecked: [],
            //顶部留白
            topBlank: this.blankOptions[0],
            contraction: true,
            defaultVisible: true,
            initOrderInfoOptions,
            initOlineOrderInfoOptions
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
                    this.otherChecked = JSON.parse(JSON.stringify(this.orderInfoOptions));
                }
            }
        },
        onlineOrderCheckedAll: {
            get() {
                const { onlineOrderChecked, onlineOrderInfoOptions } = this;
                return onlineOrderChecked.length === onlineOrderInfoOptions.length;
            },
            set(val) {
                if (val) {
                    this.onlineOrderChecked = JSON.parse(JSON.stringify(this.onlineOrderInfoOptions));
                }
            }
        },
        orderInfoIndeterminate() {
            const { otherChecked, orderInfoOptions } = this;
            return Boolean(otherChecked.length && otherChecked.length < orderInfoOptions.length);
        },
        onlineOrderIndeterminate() {
            const { onlineOrderChecked, onlineOrderInfoOptions } = this;
            return Boolean(onlineOrderChecked.length && onlineOrderChecked.length < onlineOrderInfoOptions.length);
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                //数据回填
                if (!newVal.ticketConfig) {
                    //没有数据时使用默认数据
                    this.storeInfo = JSON.parse(JSON.stringify(this.merchantChecked));
                    this.otherChecked = JSON.parse(JSON.stringify(this.orderInfoOptions));
                    this.onlineOrderChecked = JSON.parse(JSON.stringify(this.onlineOrderInfoOptions));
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

                //订单信息回填
                this.otherChecked = [];
                this.onlineOrderChecked = [];
                this.orderInfoOptions.forEach((item) => {
                    //桌台跟服务员
                    if (['table', 'customers'].includes(item)) {
                        if (ticketConfig.tableInfo[item] && !this.otherChecked.includes(item)) {
                            this.otherChecked.push(item);
                        }
                    } else {
                        if (ticketConfig[item]?.showPart && !this.otherChecked.includes(item)) {
                            this.otherChecked.push(item);
                        }
                    }
                });
                this.stationChangeFun(this.otherChecked);
                //在线订单和三方外卖的订单信息
                this.onlineOrderInfoOptions.forEach((item) => {
                    //桌台跟服务员
                    if (['table', 'customers'].includes(item)) {
                        if (ticketConfig.tableInfo[item] && !this.onlineOrderChecked.includes(item)) {
                            this.onlineOrderChecked.push(item);
                        }
                    } else {
                        if (ticketConfig[item]?.showPart && !this.onlineOrderChecked.includes(item)) {
                            this.onlineOrderChecked.push(item);
                        }
                    }
                });
                this.onlineOrderChangeFun(this.onlineOrderChecked);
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
        setTicketConfigFun(newVal) {
            //订单号
            this.$bus.$emit('updateTicketConfig', 'orderSort', {
                showPart: newVal.includes('orderSort')
            });
            //取餐码
            this.$bus.$emit('updateTicketConfig', 'ticketNum', {
                showPart: newVal.includes('ticketNum')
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
            this.orderInfoOptions.map((key) => {
                obj[key] = val;
            });
            this.$bus.$emit('updateTicketConfig', 'order', {
                showPart: val,
                ...obj
            });
            this.stationChangeFun(this.otherChecked);
        },
        onlineOrderAllChange(val) {
            if (!val) {
                this.onlineOrderChecked = [];
            }
            let obj = {};
            this.orderInfoOptions.map((key) => {
                obj[key] = val;
            });
            this.$bus.$emit('updateTicketConfig', 'order', {
                showPart: val,
                ...obj
            });
            this.onlineOrderChangeFun(this.onlineOrderChecked);
        },
        stationChangeFun(newVal) {
            let obj = {};
            this.orderInfoOptions.map((key) => {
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
                showPart: Object.values(obj).some((v) => v === true),
                ...obj
            });
            //订单类型
            this.$bus.$emit('updateTicketConfig', 'orderType', {
                showPart: newVal.includes('orderType')
            });
            //订单渠道
            this.$bus.$emit('updateTicketConfig', 'channel', {
                showPart: newVal.includes('channel')
            });
            //除了ooOrderType和ooChannel其他的要跟otherChecked联动
            let checked = [];
            if (this.onlineOrderChecked.includes('ooOrderType')) {
                checked.push('ooOrderType');
            }
            if (this.onlineOrderChecked.includes('ooChannel')) {
                checked.push('ooChannel');
            }
            //去掉ooOrderType和ooChannel
            let filterStation = newVal.filter((item) => !['orderType', 'channel'].includes(item));
            this.onlineOrderChecked = [...checked, ...filterStation];
            //station的配置
            this.setTicketConfigFun(newVal);
        },
        onlineOrderChangeFun(newVal) {
            let obj = {};
            this.onlineOrderInfoOptions.map((key) => {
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
            if (obj.hasOwnProperty('ooOrderType')) {
                delete obj.ooOrderType;
            }
            if (obj.hasOwnProperty('ooChannel')) {
                delete obj.ooChannel;
            }
            //旧版本使用的是order模块，现在可以废弃
            this.$bus.$emit('updateTicketConfig', 'order', {
                showPart: Object.values(obj).some((v) => v === true),
                ...obj
            });

            this.$bus.$emit('updateTicketConfig', 'ooOrderType', {
                showPart: newVal.includes('ooOrderType')
            });
            this.$bus.$emit('updateTicketConfig', 'ooChannel', {
                showPart: newVal.includes('ooChannel')
            });
            //除了ooOrderType和ooChannel其他的要跟otherChecked联动
            let checked = [];
            if (this.otherChecked.includes('orderType')) {
                checked.push('orderType');
            }
            if (this.otherChecked.includes('channel')) {
                checked.push('channel');
            }
            //去掉ooOrderType和ooChannel
            let filterOnlineOrder = newVal.filter((item) => !['ooOrderType', 'ooChannel'].includes(item));
            this.otherChecked = [...checked, ...filterOnlineOrder];
            this.setTicketConfigFun(newVal);
        }
    }
};
</script>

<style lang="scss" scoped></style>
