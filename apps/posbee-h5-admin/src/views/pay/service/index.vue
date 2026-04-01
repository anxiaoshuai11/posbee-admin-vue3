<template>
    <div class="default-card p-40 p-xs-28">
        <div class="flex-box">
            <LineTitle :title="$t('serviceCharge')"></LineTitle>
            <div>
                <b-button variant="outline-primary" class="mr-12" @click="openSort">{{ $t('sort') }}</b-button>
                <b-button variant="primary" @click="openModal">{{ $t('addServiceCharge') }}</b-button>
            </div>
        </div>
        <b-table style="width: 100%" responsive outlined striped hover show-empty class="mt-16 ws-noWrp" :items="serviceTable" :fields="tableColumns">
            <template #cell(serviceFeeName)="{ item }">
                <div class="text-truncate" style="width: 250px">{{ item.serviceFeeName }}</div>
            </template>
            <template #cell(feeType)="{ item }">
                <div>{{ item.feeType == 1 ? $t('fixedPercent') : $t('fixedAmount') }}</div>
            </template>
            <template #cell(fee)="{ item }">
                <div>{{ item.feeType == 1 ? divideNums(Number(item.feeRatio), 1000) + '%' : '$' + divideNums(Number(item.feeAmount), 100) }}</div>
            </template>
            <template #cell(taxRate)="{ item }">
                <div>{{ item.taxInfo.length ? item.taxInfo.join(',') : '-' }}</div>
            </template>
            <template #cell(orderChannel)="{ item }">
                <div>
                    <span v-for="(i, index) in item.orderChannel" :key="index">
                        <span v-show="i == 2">Pos</span>
                        <span v-show="i == 1">Online</span>
                        <span v-show="i == 3">Kiosk</span>
                        <span v-show="index < item.orderChannel.length - 1">/</span>
                    </span>
                </div>
            </template>
            <template #cell(orderType)="{ item }">
                <div>
                    <span v-for="(i, index) in item.orderType" :key="index">
                        <span v-show="i == 1">{{ orderTypeOptions.dineIn || $t('dine') }}</span>
                        <span v-show="i == 12">{{ orderTypeOptions.walkIn || $t('walkIn') }}</span>
                        <span v-show="i == 3">{{ orderTypeOptions.pickup || $t('pickup') }}</span>
                        <span v-show="i == 4">{{ orderTypeOptions.curbside || $t('carPickUp') }}</span>
                        <span v-show="i == 2">{{ orderTypeOptions.delivery || $t('delivery') }}</span>
                        <span v-show="index < item.orderType.length - 1">/</span>
                    </span>
                </div>
            </template>
            <template #cell(actions)="{ item }">
                <b-button variant="flat-primary" class="p-0 mr-8" @click="openEditModal(item.id)">
                    {{ $t('edit') }}
                </b-button>
                <b-button variant="flat-primary" class="p-0" @click="deleteServiceFee(item)">
                    {{ $t('delete') }}
                </b-button>
            </template>
            <template v-slot:empty>
                <div class="empty-table">
                    <img src="@/assets/image/report/nodata.svg" alt="" />
                    {{ $t('noMoreData') }}
                </div>
            </template>
        </b-table>
        <SortModal @confirmData="getList" :list="serviceTable" ref="sortModal"></SortModal>
        <AddServiceFeeModal :id="currentId" @confirmData="getList" ref="addEditModal" :orderTypeOptions="orderTypeOptions"></AddServiceFeeModal>
    </div>
</template>
<script>
import SortModal from './components/SortModal.vue';
import AddServiceFeeModal from './components/AddServiceFeeModal.vue';
import { search_service_fee, delete_service_set } from '@/api/modules/pay';
import { mapState } from 'vuex';
import { divideNums } from '@/utils/calculate';

export default {
    components: { SortModal, AddServiceFeeModal },
    props: {
        orderTypeOptions: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        this.tableColumns = [
            { key: 'serviceFeeName', label: this.$t('name') },
            { key: 'feeType', label: this.$t('moneyOrNot') },
            { key: 'fee', label: this.$t('fee') },
            { key: 'taxRate', label: this.$t('taxRate') },
            { key: 'orderChannel', label: this.$t('orderChannel') },
            { key: 'orderType', label: this.$t('eatWay') },
            { key: 'actions', label: this.$t('actions') }
        ];
        return {
            serviceTable: [],
            currentId: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.getList();
    },
    methods: {
        divideNums,
        getList() {
            search_service_fee({ merchantId: this.merchantDetail.merchantId }).then((data) => {
                this.serviceTable = data;
            });
        },
        openSort() {
            this.$refs.sortModal.visible = true;
        },
        openModal() {
            this.currentId = null;
            this.$refs.addEditModal.visible = true;
        },
        openEditModal(id) {
            this.currentId = id;
            this.$refs.addEditModal.visible = true;
        },
        deleteServiceFee(item) {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('confirmDeleteServiceFee'),
                content: this.langReplace(this.$t('confirmDeleteServiceFeeTips'), [item.serviceFeeName]),
                confirmCallback: ({ hideModal }) => {
                    delete_service_set({ id: item.id }).then((res) => {
                        this.$message.success();
                        this.getList();
                        this.$bus.$emit('confirmModal', { visible: false });
                    });
                }
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.flex-box {
    display: flex;
    justify-content: space-between;
}
</style>
