<template>
    <Modal v-model.sync="show" size="md" @cancel="closeModal" @confirm="closeModal" :confirmText="$t('confirmBtn')">
        <div v-if="showTipCallBack.statusCode == '200'">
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
            showTipCallBack: {
                statusCode: '',
                ticketNum: '',
                orderSn: '',
                statusText: ''
            }
        };
    },
    computed: {
        ...mapState('order', ['infoData']),
        show: {
            get() {
                return this.infoData.visible
            },
            set(newVal) {
                this.showTipCallBack = this.infoData.info
                console.log(this.showTipCallBack, '>>>>>>>>>>>>showTipCallBack', this.infoData.info);
                this.$store.commit('order/SET_infoData_POPUP', { visible: newVal })
            }
        }
    },
    methods: {
        closeModal() {
            this.$store.commit('order/SET_infoData_POPUP', { visible: false, info: {} })
        }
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