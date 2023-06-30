<template>
    <Modal v-model="visible" :title="$t('orderDetail')" :confirmText="$t('confirmBtn')" @confirm="onCancel"
        @cancel="visible = false">

        <Details v-if="formData" :isDetailModal="true" :formData.sync="formData" :colsMd="2"></Details>

    </Modal>
</template>
<script>
import {
    order_list_detail
} from '@/api/modules/order'
import { orderAllStatus } from '@/mixins/orderStatus'
import { mapState } from 'vuex'
import { formatAMPM } from '@/utils/time'

import Details from '../../components/Details'
export default {
    components:{
        Details
    },
    mixins: [orderAllStatus],
    data() {
        return {
            visible: false,
            formData: {},
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    filters: {
        formatAMPM
    },
    methods: {
        getForm(val) {
           
            let data = {
                merchantId: this.userInfo.merchantId,
                orderId: val.orderId
            }
            order_list_detail(data).then(res => {
                console.log(res, '页面详情');
                if (res) {
                    this.formData = res
                }

            }).catch(err => { })
        },
        onCancel(){
            this.formData = {}
            this.visible = false
        }
    }
}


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