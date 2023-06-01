<template>
    <Modal v-model="visible" title="订单详情" confirmText="确认" @confirm="visible = false" @cancel="visible = false">
        <DetailComponent :formData="formData"></DetailComponent>
    </Modal>
</template>
<script>
import {
    order_list_detail
} from '@/api/modules/order'
import DetailComponent from '../../refundList/components/DetailFormList.vue'
export default {
    components:{
        DetailComponent
    },
    props:{
        formData:{
            type:Object,
            default:() =>{}
        }
    },
    data() {
        return {
            visible: false,
        };
    },
}


</script>
<style lang="scss" scoped>

.form-control {
    border: none !important;
}

.input-group-text {
    border: none !important;
    padding: 0.438rem 0.5rem 0.438rem 1rem !important;
}

::v-deep .col-form-label {
    color: #999999 !important;
}

#payForm ::v-deep .col-form-label {
    text-align: right !important;
}
</style>