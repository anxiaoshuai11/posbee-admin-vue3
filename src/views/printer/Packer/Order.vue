<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('orderInformation')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                    <div>
                        <b-form-checkbox v-model="isCheckAllPrice" :indeterminate="indeterminatePrice" @change="checkAllPriceFun">{{ $t('priceInformation') }}</b-form-checkbox>
                        <div class="d-flex flex-wrap mb-40">
                            <b-form-checkbox class="ml-40 mt-20" v-for="(item, index) in priceOptions" v-model="priceChecked" :value="item.value" :key="index">
                                <div class="d-flex">
                                    <span>{{ item.label }}</span>
                                    <div v-if="item.value === 'serviceFee'" id="service-free-tip" class="popover-icon ml-8" v-on:mouseenter="showTipsPopover" v-on:mouseleave="hideTipsPopover"></div>
                                </div>
                            </b-form-checkbox>
                        </div>
                    </div>
                    <div class="d-flex">
                        <b-form-checkbox v-model="trading" value="trading">{{ $t('transactionInformation') }}</b-form-checkbox>
                        <b-form-checkbox class="ml-28" v-model="tipSuggestions" value="tipSuggestions">{{ $t('tipInformation') }}</b-form-checkbox>
                    </div>
                </b-col>
                <b-popover target="service-free-tip" placement="top">
                    <span>{{ $t('onlyDeliveryOrdersTip') }}</span>
                </b-popover>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
import CollapseHeader from '../components/CollapseHeader';
import { orderOptions, priceOptions } from '@/dictionary/printer';
import { mapState } from 'vuex';

export default {
    components: {
        CollapseHeader
    },
    data() {
        this.orderOptions = orderOptions;
        this.priceOptions = priceOptions;
        //默认选中的值
        this.defaultOrder = orderOptions.map((item) => item.value);
        this.defaultPrice = priceOptions.map((item) => item.value);
        return {
            contraction: true,
            defaultVisible: true,
            //订单信息
            orderChecked: [],
            //价格信息
            priceChecked: [],
            // 交易
            trading: [],
            //小费信息
            tipSuggestions: []
        };
    },
    computed: {
        ...mapState('printer', ['schemeDetail', 'submitParams']),
        isCheckAllOrder: {
            get() {
                const { orderChecked, orderOptions } = this;
                return orderChecked.length === orderOptions.length;
            },
            set(val) {
                if (val) {
                    this.orderChecked = this.defaultOrder;
                }
            }
        },
        indeterminateOrder() {
            const { orderChecked, orderOptions } = this;
            return Boolean(orderChecked.length && orderChecked.length < orderOptions.length);
        },
        isCheckAllPrice: {
            get() {
                const { priceChecked, priceOptions } = this;
                return priceChecked.length === priceOptions.length;
            },
            set(val) {
                if (val) {
                    this.priceChecked = this.defaultPrice;
                }
            }
        },
        indeterminatePrice() {
            const { priceChecked, priceOptions } = this;
            return Boolean(priceChecked.length && priceChecked.length < priceOptions.length);
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                if (!newVal.ticketConfig) {
                    //没有数据时使用默认值
                    if (newVal.type === 1) {
                        this.orderChecked = this.defaultOrder;
                        this.priceChecked = this.defaultPrice;
                    } else {
                        this.priceChecked = [];
                    }
                    return;
                }
                Object.assign(this.$data, this.$options.data());
                const { ticketConfig } = newVal;
                if (ticketConfig.pay) {
                    let orderDetail = [];
                    this.orderOptions.map((item) => {
                        let bool = ticketConfig.pay[item.value];
                        if (typeof bool === 'boolean' && bool && item.value !== 'showPart') {
                            orderDetail.push(item.value);
                        }
                    });

                    this.orderChecked = orderDetail;
                }
                //交易信息
                this.trading = ticketConfig.trading?.showPart ? ['trading'] : [];
                //小费信息
                this.tipSuggestions = ticketConfig.tipSuggestions?.showPart ? ['tipSuggestions'] : [];

                if (ticketConfig.expense) {
                    let check = [];
                    for (let key in ticketConfig.expense) {
                        let bool = ticketConfig.expense[key];
                        if (typeof bool === 'boolean' && bool && key !== 'showPart') {
                            check.push(key);
                        }
                    }
                    this.priceChecked = check;
                }

                if (!this.orderChecked.length && !this.priceChecked.length && !this.tipChecked.length) {
                    this.contraction = false;
                    this.defaultVisible = false;
                }
            },
            immediate: true
        },
        orderChecked(newVal) {
            //是否显示其他订单信息
            let obj = {};
            this.defaultOrder.map((key) => {
                obj[key] = newVal.includes(key);
            });
            this.$bus.$emit('updateTicketConfig', 'pay', {
                showPart: newVal.length !== 0,
                ...obj
            });
        },
        priceChecked(newVal) {
            //是否显示其他订单信息
            let obj = {};
            this.defaultPrice.map((key) => {
                obj[key] = newVal.includes(key);
            });
            this.$bus.$emit('updateTicketConfig', 'expense', {
                showPart: newVal.length !== 0,
                ...obj
            });
        },
        trading(newVal) {
            this.$bus.$emit('updateTicketConfig', 'trading', {
                showPart: newVal.length > 0
            });
        },
        tipSuggestions(newVal) {
            this.$bus.$emit('updateTicketConfig', 'tipSuggestions', {
                showPart: newVal.length > 0
            });
        }
    },
    methods: {
        showTipsPopover() {
            this.$root.$emit('bv::show::popover', 'service-free-tip');
        },
        hideTipsPopover() {
            this.$root.$emit('bv::hide::popover', 'service-free-tip');
        },
        visibleChange(val) {
            this.contraction = val;
        },
        checkAllOrderInfo(val) {
            if (!val) {
                this.orderChecked = [];
            }
        },
        checkAllPriceFun(val) {
            if (!val) {
                this.priceChecked = [];
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.titleWrp {
    height: 64px;
    border-bottom: 1px solid #e6e6e6;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.contraction {
    transform: rotate(-90deg);
}
</style>
