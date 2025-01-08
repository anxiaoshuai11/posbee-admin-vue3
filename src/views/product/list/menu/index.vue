<template>
    <div class="pt-20">
        <b-form-group :label="$t('menu')" label-for="input-default" class="px-40 m-0">
            <b-row class="m-0">
                <b-col lg="3" md="6" sm="12" class="p-0">
                    <b-form-input v-model="kewords" :placeholder="$t('placeholder.inputmenuName')" />
                </b-col>
                <b-col lg="9" md="6" sm="12" class="pl-40">
                    <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="w-94" @click="searchBtnFun">
                        {{ $t('query') }}
                    </b-button>
                    <b-button class="resetBtn w-94 cancel-btn ml-20" variant="outline-primary" @click="kewords = ''">{{ $t('reset') }}</b-button>
                </b-col>
            </b-row>
        </b-form-group>
        <b-table
            class="mt-40"
            :items="tableData"
            responsive="lg"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            no-sort-reset
            no-local-sorting
            hover
            :empty-text="$t('tableNoData')"
        >
            <template v-slot:head(check)>
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox v-model="tableChecked" :value="item.id"></b-form-checkbox>
            </template>
            <template #cell(name)="{ item }">
                <b-link @click="editFun(item)" :to="{}" class="font-weight-bold d-block text-nowrap">{{ item.name }}</b-link>
            </template>
            <template #cell(actions)="{ item }">
                <div class="ws-noWrp">
                    <b-button variant="flat-primary" class="p-0" @click="editFun(item)">{{ $t('edit') }}</b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun([item.id])">{{ $t('delete') }}</b-button>
                </div>
            </template>
        </b-table>
        <Pagination :tableData="tableData" :totalRows="totalRows" @pagination="paginationFun" />
        <SortTableModal v-model="sortVisible" :title="$t('menuSort')" :columns="sortColumns" :tableData="sortTable" @confirm="sortConfirmFun"></SortTableModal>
    </div>
</template>

<script>
import { menu_page, menu_remove, menu_parents, menu_sort } from '@/api/modules/product';
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';

export default {
    mixins: [tableCheck],
    data() {
        this.tableColumns = [
            { key: 'check', label: '', width: '50px' },
            { key: 'name', label: this.$t('menuName') },
            { key: 'sort', label: this.$t('sort'), sortable: true },
            { key: 'createTime', label: this.$t('createdTime'), sortable: true },
            { key: 'actions', label: this.$t('actions') }
        ];
        this.sortColumns = [
            { key: 'sort', label: '' },
            { key: 'name', label: this.$t('menuName') }
        ];
        return {
            kewords: '',
            tableData: [],
            totalRows: 0,
            //选中
            tableChecked: [],
            //排序类型
            sortBy: 'createTime',
            //默认降序
            sortDesc: true,
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            sortVisible: false,
            sortTable: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        orders() {
            return {
                asc: !this.sortDesc,
                column: this.sortBy
            };
        }
    },
    watch: {
        sortVisible(newVal) {
            if (newVal) {
                this.sortTableList();
            }
        },
        orders(newVal) {
            this.menuTableList();
        }
    },
    mounted() {
        this.menuTableList();
        //更新列表
        this.$bus.$on('menuTableList', this.menuTableList);
    },
    beforeDestroy() {
        this.$bus.$off('menuTableList');
    },
    methods: {
        editFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('menuList/SET_ACTION_POPUP', {
                menuId: item.id,
                visible: true
            });
        },
        searchBtnFun() {
            this.pagination.pageNum = 1;
            this.menuTableList();
        },
        menuTableList() {
            menu_page({
                condition: {
                    // isDelete: 0
                    merchantId: this.merchantDetail.merchantId,
                    name: this.kewords
                },
                orders: [this.orders],
                ...this.pagination,
                searchCount: true
            }).then((res) => {
                this.totalRows = res.total;
                this.tableData =
                    res?.list.map((item) => {
                        item.createTime = Date.intlDateTimeFormat({ timestamp: item.createTime, format: 'MM/dd/yyyy hh:mm a' });
                        return item;
                    }) || [];
            });
        },
        sortTableList() {
            menu_parents({
                merchantId: this.merchantDetail.merchantId,
                menuName: ''
            }).then((res) => {
                this.sortTable = res;
            });
        },
        paginationFun(val) {
            this.pagination = val;
            this.menuTableList();
        },
        deleteFun(ids) {
            if (this.$permissionIntercept(this.$route.name)) return;
            ids = ids || this.tableChecked;
            if (!ids.length) {
                this.$message.show({
                    title: this.$t('selectedItems'),
                    icon: 'none',
                    variant: 'secondary'
                });
                return;
            }
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: this.$t('confirmDelExistMenu'),
                confirmCallback: ({ hideModal }) => {
                    menu_remove({
                        ids,
                        merchantId: this.merchantDetail.merchantId
                    }).then((res) => {
                        this.menuTableList();
                        this.$message.success();
                        hideModal();
                    });
                }
            });
        },
        sortConfirmFun(list) {
            menu_sort({
                merchantId: this.merchantDetail.merchantId,
                pbSortDTO: {
                    sorts: [...list]
                }
            }).then((res) => {
                this.menuTableList();
                this.sortVisible = false;
                this.$message.success();
            });
        }
    }
};
</script>

<style></style>
