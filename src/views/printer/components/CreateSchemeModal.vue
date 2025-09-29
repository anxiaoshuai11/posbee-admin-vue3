<template>
    <Modal v-model="visible" size="md" :title="$t('selectTypeReceiptAdd')" :confirmText="$t('sure')" @confirm="confirm" @cancel="visible = false">
        <div class="py-20">
            <template v-if="['front'].includes(modalType)">
                <div>{{ $t('frontend') }}</div>
                <div class="item-wrp cursor-pointer" :class="setActiveFun(item)" v-for="item in frontOptions" :key="item.value" @click="current = item">{{ item.label }}</div>
            </template>
            <template v-if="['front', 'kitchen'].includes(modalType)">
                <div class="mt-32">{{ $t('kitchen') }}</div>
                <div class="item-wrp cursor-pointer" :class="setActiveFun(item)" v-for="item in kitchenOptions" :key="item.value" @click="current = item">{{ item.label }}</div>
            </template>
        </div>
    </Modal>
</template>

<script>
export default {
    props: {
        //弹窗类型，分为前台front，后厨kitchen
        modalType: {
            type: String,
            default: 'front'
        }
    },
    data() {
        this.frontOptions = [
            { label: this.$t('orderTicket'), value: 1 },
            { label: this.$t('transactionPrinter'), value: 4 },
            { label: this.$t('reportPrinter'), value: 6 },
            { label: this.$t('cashExpenditureReceipt'), value: 10 }
        ];
        this.kitchenOptions = [
            { label: this.$t('kitchenTicket'), value: 2 },
            { label: this.$t('packagePrinter'), value: 5 }
        ];
        return {
            visible: false,
            current: {}
        };
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                return;
            }
            this.current = this.modalType === 'front' ? this.frontOptions[0] : this.kitchenOptions[0];
        }
    },
    methods: {
        setActiveFun(item) {
            return this.current?.value === item.value ? 'item-active' : '';
        },
        confirm({ hideModal }) {
            if (!this.current?.value) {
                return;
            }
            this.$emit('confirm', this.current.value);
            hideModal();
        }
    }
};
</script>

<style lang="scss" scoped>
.item-wrp {
    width: 100%;
    height: 46px;
    border: 1px solid #e6e6e6;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 16px;
}
.item-active {
    background-color: #ece3fe;
    border: 1px solid #7367f0;
}
</style>
