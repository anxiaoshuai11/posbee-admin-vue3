<template>
    <Modal v-model="visible" :title="$t('importChecked')" size="lg" modal-class="check-modal">
        <b-row class="p-0 m-0 d-flex justify-content-center">
            <b-col lg="12" md="12" sm="12">
                <section v-show="step === 1" class="check-class">
                    {{ $t('fileChecking') }}
                </section>
                <section v-show="step === 2" class="">
                    <div class="check-title">检查到错误（12）行：</div>
                    <b-table class="mt-1" :items="tableData" :fields="tableColumns" hover>
                    </b-table>
                </section>
            </b-col>
        </b-row>
        <div slot="footer" v-show="step !== 1"></div>
    </Modal>
</template>
<script>
import { import_check } from '@/api/modules/product'
export default {
    data() {
        return {
            visible: false,
            step: 2,
            tableColumns: [
                { key: 'name', label: this.$t('image') },
                { key: 'row', label: this.$t('image') },
                { key: 'reson', label: this.$t('image') },
            ],
            tableData:[]
        };
    },
}

</script>
<style lang="scss" scoped>
.check-modal {
    .modal-lg {
        width: 800px;
    }
}

.check-class {
    padding: 10rem;
    text-align: center;
    font-size: 18px;
    font-weight: 700;
}

.check-title {
    margin-top: 3rem;
    font-size: 14px;
    font-weight: 700;
}
</style>