<template>
    <Modal v-model="visible" :title="$t('orderDetail')" :confirmText="$t('confirmBtn')" @confirm="onCancel" @cancel="onCancel">
        <Details
            v-if="Object.keys(orderInfo).length"
            :itemInfos="itemInfos"
            :serviceFeeOrderVOList="serviceFeeOrderVOList"
            :orderInfo="orderInfo"
            :subTotalInfo="subTotalInfo"
            :taxList="taxList"
            :paymentInfos="paymentInfos"
            :colsMd="4"
        ></Details>
    </Modal>
</template>
<script>
import { offline_order_detail } from '@/api/modules/order';
import { orderAllStatus } from '@/mixins/offlineOrderStatus';
import { mapState } from 'vuex';
import Details from './Details';
export default {
    components: {
        Details
    },
    mixins: [orderAllStatus],
    data() {
        return {
            visible: false,
            itemInfos: {},
            orderInfo: {},
            subTotalInfo: {},
            taxList: [],
            paymentInfos: {}
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getForm(item) {
            let data = {
                customerId: item.customerId || '',
                orderId: item.orderId,
                shopId: item.merchantId || this.merchantDetail.merchantId
            };
            offline_order_detail(data)
                .then((res) => {
                    if (res) {
                        this.itemInfos = res.itemInfos;
                        this.orderInfo = res.orderInfo;
                        this.serviceFeeOrderVOList = res.serviceFeeOrderVOList;
                        this.subTotalInfo = res.subTotalInfo;
                        this.taxList = res.taxList;
                        this.paymentInfos = res.paymentInfos;
                    }
                })
                .catch((err) => {});
        },
        onCancel() {
            this.itemInfos = {};
            this.orderInfo = {};
            this.subTotalInfo = {};
            this.taxList = [];
            this.paymentInfos = {};
            this.visible = false;
        }
    }
};
</script>
<style lang="scss" scoped>
// .aaa {
//     display: flex;
//     justify-content: center;
//     align-items: center;
// }

// .bbb {
//     display: flex;
//     flex-direction: column;
//     justify-content: center;
//     align-items: center;
// }

// .detailModal {
//     height: 70vh;
//     overflow-y: scroll;
//     overflow-x: hidden;
//     padding: 0 1rem;
// }

// .form-control {
//     border: none !important;
// }

// .input-group-text {
//     border: none !important;
//     padding: 0.438rem 0.5rem 0.438rem 1rem !important;
// }

// ::v-deep .col-form-label {
//     color: #999999 !important;
// }

// #payForm ::v-deep .col-form-label {
//     text-align: right !important;
// }
</style>
