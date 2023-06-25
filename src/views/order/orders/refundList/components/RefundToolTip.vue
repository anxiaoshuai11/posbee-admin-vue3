<template>
    <Modal v-model.sync="show" size="md" @cancel="show = false" @confirm="show = false" :confirmText="$t('confirmBtn')">
        <div v-if="showTipCallBack.statusCode == 200">
            <h4>{{ $t('refundSuccess') }}</h4>
            <div>{{ $t('template.refundSuccessTip') }}</div>
        </div>
        <div v-else>
            <h4>#{{ showTipCallBack.ticketNum }}({{ showTipCallBack.orderSn }}), {{ $t('refundBeingFailed') }}</h4>
            <div>{{ showTipCallBack.statusText }}({{ showTipCallBack.statusCode }})</div>
        </div>
    </Modal>
</template>
<script>
import { mapState } from 'vuex'
export default {
    data() {
        return {
            showTipCallBack:{}
        };
    },
    computed: {
        ...mapState('order', ['infoData']),
        show: {
            get() {
                console.log(this.infoData, '--------infoData');
                return this.infoData.visible
            },
            set(newVal) {
                //
                console.log(newVal, '>>>>>>>>>>>>');
                this.$store.commit('order/SET_infoData_POPUP', { visible: newVal })
            }
        }
    },
    mounted() {
        this.showTipCallBack = this.infoData?.info
        console.log(this.showTipCallBack, 'this.showTipCallBack');
    },
    methods: {

    }
}


</script>
<style lang="scss" scoped>
.mt-half {
    margin-top: 0.5rem
}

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