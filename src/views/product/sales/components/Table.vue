<template>
    <section>
        <b-table :items="tableData" responsive="lg" :fields="tableColumns" show-empty primary-key="id" no-sort-reset no-local-sorting hover :empty-text="$t('tableNoData')">
            <template v-slot:head(check)="{ item }">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox v-model="tableChecked" :value="item.id"></b-form-checkbox>
            </template>
            <template #cell(createTime)="{ item }">
                <div>
                    <div>{{ item.createTime | formatAMPM('hh:mm:ss AM/PM') }}</div>
                    <div class="color999">
                        {{ item.createTime | formatAMPM('yyyy-MM-dd') }}
                    </div>
                </div>
            </template>
            <template #cell(actions)="{ item }">
                <b-button variant="flat-primary" class="p-0" @click="$emit('edit', item)">{{ $t('edit') }}</b-button>
                <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun(item)">{{ $t('delete') }}</b-button>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
    </section>
</template>

<script>
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';
import { sales_class_page, salesclass_remove } from '@/api/modules/product';
import { formatAMPM } from '@/utils/time';

export default {
    props: {
        kewords: {
            type: [String],
            default: ''
        }
    },
    mixins: [tableCheck],
    filters: {
        formatAMPM
    },
    data() {
        this.tableColumns = [
            { key: 'check', label: '' },
            { key: 'name', label: this.$t('saleClass') },
            { key: 'description', label: this.$t('describle') },
            { key: 'createTime', label: this.$t('createdTime') },
            { key: 'actions', label: this.$t('actions') }
        ];
        return {
            tableData: [],
            tableChecked: [],
            totalRows: 0,
            pagination: {
                pageNum: 1,
                pageSize: 10
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    created() {
        this.salesClassPage();
        this.$bus.$on('salesClassPage', this.salesClassPage);
    },
    beforeDestroy() {
        this.$bus.$off('salesClassPage');
    },
    methods: {
        salesClassPage() {
            let params = {
                condition: {
                    isDelete: 0,
                    merchantId: this.merchantDetail.merchantId,
                    name: this.kewords
                },
                orders: [
                    {
                        asc: false,
                        column: 'createTime'
                    }
                ],
                ...this.pagination,
                searchCount: true
            };
            sales_class_page(params).then((res) => {
                this.tableData = res.list || [];
                this.totalRows = res.total;
            });
        },
        paginationFun(val) {
            this.pagination = val;
            this.salesClassPage();
        },
        deleteFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('confirmDelSalesClass'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    salesclass_remove({
                        id: item.id,
                        merchantId: this.merchantDetail.merchantId
                    }).then((res) => {
                        this.salesClassPage();
                        this.$message.success();
                        showSubmitLoading(false);
                        hideModal();
                    });
                }
            });
        }
    }
};
</script>

<style></style>
