<template>
    <div class="detailModal">
        <LineTitle :title="$t('orderDetail')"></LineTitle>
        <div>

        </div>
        <div @submit.prevent class="mt-20 pl-40">
            <div class="attribute">
                <div class="key-name">{{ $t('number') }}</div>
                <div class="key-value">{{ orderInfo.orderNo ? orderInfo.orderNo : '-'}}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('eatWay') }}</div>
                <div class="key-value">{{ selectDictLabel(returMmealTypeOPtions, orderInfo.type) }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('timeofOrder') }}</div>
                <div class="key-value">{{ setCreatTime(orderInfo.terminalCreatedAt) }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('tableNumber') }}</div>
                <div class="key-value">{{ orderInfo.cardNum ? orderInfo.cardNum : '-'}}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('custmer') }}</div>
                <div class="key-value">{{ orderInfo.customerName }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('phoneNumber') }}</div>
                <div class="key-value">{{ orderInfo.customerMobile }}</div>
            </div>
            <div class="attribute" v-if="orderInfo.deliveryAddress">
                <div class="key-name">{{ $t('deliveryAddress') }}</div>
                <div class="key-value">{{ orderInfo.deliveryAddress ? orderInfo.deliveryAddress : '-' }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('waiter') }}</div>
                <div class="key-value">{{ orderInfo.username }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('tip') }}</div>
                <div class="key-value">${{ orderInfo.tipPrice }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('totalAmount') }}</div>
                <div class="key-value">${{ orderInfo.price }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('paymentMethods') }}</div>
                <div class="key-value">{{ selectDictLabel(payTypeOption, orderInfo.payMethodTitle) || '-' }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('orderStatus') }}</div>
                <div class="key-value">{{ selectDictLabel(returnOrderStatusOPtions, orderInfo.status) }}</div>
            </div>
            <div class="attribute">
                <div class="key-name">{{ $t('payTime') }}</div>
                <div class="key-value">{{ setCreatTime(orderInfo.payTime) }}</div>
            </div>
        </div>

        <LineTitle :title="$t('mealDetails')"></LineTitle>
        <div class="table-thead mt-20">
            <div class="th-td w-70">{{$t('index')}}</div>
            <div class="th-td w-250">{{$t('dishName')}}</div>
            <div class="th-td w-70">{{$t('amount')}}</div>
            <div class="th-td w-70" v-if="!orderInfo.customerId">{{$t('unitPrice')}}</div>
            <div class="th-td w-70" v-if="orderInfo.customerId">{{$t('totalPrice')}}</div>
            <div class="th-td w-70" v-if="!orderInfo.customerId">{{$t('price')}}</div>
        </div>
        <div class="my-1" v-for="(meal, index) in itemInfos" :key="index">
            <div class="d-flex justify-content-between">
                <div class="w-70">{{ index + 1 }}</div>
                <div class="w-250">
                    <div class="goods-name">{{ meal.goodsName }}</div>
                    <div v-for="(item, index) in meal.attrItemNames" :key="index" class="mb-0 color999">
                        +{{ item }}
                    </div>
                </div>
                <div class="w-70">{{ meal.quantity }}</div>
                <div class="w-70" v-if="!orderInfo.customerId">${{meal.price}}</div>
                <div class="th-td w-70" v-if="orderInfo.customerId">{{meal.price}}</div>
                <div class="w-70" v-if="!orderInfo.customerId">${{meal.sumPrice}}</div>
            </div>
        </div>
        <div class="line mt-1"></div>
        <div class="mt-1">
            <b-form @submit.prevent id="payForm">
                <b-row>
                    <b-col cols="12" lg="4" md="4" sm="12"></b-col>
                    <b-col cols="12" lg="8" md="8" sm="12">
                        <b-table-simple class="group-table" responsive="lg" borderless>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('subtotal') }}</b-td>
                                <b-td class="text-right">${{ subTotalInfo.subTotal }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('discountMoney') }}</b-td>
                                <b-td class="text-right">-${{ subTotalInfo.discountPrice }}</b-td>
                            </b-tr>
                            <b-tr v-if="subTotalInfo.packagePrice">
                                <b-td class="text-right">{{ this.$t('packagePrice') }}</b-td>
                                <b-td class="text-right">${{ subTotalInfo.packagePrice }}</b-td>
                            </b-tr>
                            <b-tr v-if="subTotalInfo.deliveryPrice">
                                <b-td class="text-right">{{ this.$t('deliveryFee') }}</b-td>
                                <b-td class="text-right">${{ subTotalInfo.deliveryPrice }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('tax') }}</b-td>
                                <b-td class="text-right">${{ subTotalInfo.taxPrice }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('tip') }}</b-td>
                                <b-td class="text-right">${{ subTotalInfo.tipPrice }}</b-td>
                            </b-tr>
                            <b-tr>
                                <b-td class="text-right">{{ this.$t('total') }}</b-td>
                                <b-td class="text-right">{{ subTotalInfo.price ? `$${subTotalInfo.price}` :  '-'}}</b-td>
                            </b-tr>
                        </b-table-simple>
                    </b-col>
                </b-row>
            </b-form>
        </div>
    </div>
</template>
<script>
import { orderAllStatus } from '@/mixins/offlineOrderStatus'
import { formatAMPM, dateFormate } from '@/utils/time'

export default {
    props: {
        itemInfos: {
            type: Object,
            dafault: () => { }
        },
        orderInfo: {
            type: Object,
            dafault: () => { }
        },
        subTotalInfo: {
            type: Object,
            dafault: () => { }
        },
        colsMd: {
            type: [Number, String],
            default: 2
        }
    },
    mixins: [orderAllStatus],
    data() {
        return {};
    },
    methods: {
        setCreatTime(terminalCreatedAt) {
            if (!terminalCreatedAt) return '-'
            const hhss = formatAMPM(new Date(terminalCreatedAt).getTime(), "hh:mm:ss am/pm")
            const year = dateFormate(new Date(terminalCreatedAt).getTime(), "yyyy-MM-dd")
            return `${year} ${hhss}`
        },
    }
}
</script>

<style lang="scss" scoped>
.w-70 {
    width: 70px;
    text-align: center;
}
.w-250 {
    width: 250px;
}
.goods-name {
    margin-bottom: 20px;
    font-size: 16px;
    font-weight: 600;
}

.text-right {
    width: 44rem;
    text-align: right;
}

.word-break {
    width: 100%;
    word-wrap: break-word;
    word-break: break-all;
}

.detailModal {
    height: 70vh;
    overflow-y: scroll;
    overflow-x: hidden;
    padding: 0 1rem;
    .attribute {
        margin-bottom: 20px;
        display: flex;
        .key-name {
            width: 230px;
        }
        .key-value {
        }
    }
}

.table-thead {
    height: 50px;
    display: flex;
    justify-content: space-between;
    background-color: #f3f2f7;
    .th-td {
        line-height: 50px;
    }
}
</style>
