<template>
    <Modal v-model="visible" :title="$t('orderDetail')" :confirmText="$t('confirmBtn')" @confirm="onCancel" @cancel="visible = false">
        <Details v-if="formData" :isDetailModal="true" :formData.sync="formData" :colsMd="4" :cancelDetail="cancelDetail"></Details>
    </Modal>
</template>
<script>
import { order_list_detail, order_cancel_reason_detail } from '@/api/modules/order';
import { orderAllStatus } from '@/mixins/orderStatus';
import { mapState } from 'vuex';
import { formatAMPM } from '@/utils/time';
import Details from '../../components/Details';

export default {
    components: {
        Details
    },
    mixins: [orderAllStatus],
    data() {
        return {
            visible: false,
            formData: {},
            cancelDetail: {}
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('app', ['systemLanguage'])
    },
    filters: {
        formatAMPM
    },
    methods: {
        getForm(val) {
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            };
            let headers = {
                languageId: this.systemLanguage.id
            };
            order_list_detail(headers, data).then((res) => {
                this.formData = res;
                if (res.orderStatus === 9) {
                    this.orderCancelReasonDetail(res.orderId);
                }
            });
        },
        orderCancelReasonDetail(orderId) {
            order_cancel_reason_detail(orderId).then((res) => {
                this.cancelDetail = res;
            });
        },
        onCancel() {
            this.formData = {};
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
