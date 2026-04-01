<template>
    <!--口味加料库-->
    <div class="charging d-flex flex-column">
        <div class="d-flex justify-content-between align-content-center mb-12">
            <SubTitle :title="$t('charge')"></SubTitle>
            <div>
                <b-button variant="primary" @click="addChargingFun">+ {{ $t('addModifierGroup') }}</b-button>
            </div>
        </div>
        <div class="contract p-2">
            <div class="d-flex justify-content-between align-items-center">
                <h2 class="title">{{ titleWithCount }}</h2>
                <div class="d-flex align-items-center">
                    <!-- 删除 -->
                    <b-button class="resetBtn mr-8 w-94 cancel-btn" size="md" variant="outline-primary" @click="deleteFun(tableChecked)">
                        {{ $t('delete') }}
                    </b-button>
                    <b-form @submit="searchFun">
                        <div class="d-flex">
                            <b-form-input v-trim v-model="chargeName" class="search" trim ref="searchInput" :placeholder="$t('placeholder.inputchargeName')" />
                            <b-button class="search-btn" variant="primary" type="submit">
                                <feather-icon icon="SearchIcon" style="color: #d9d9d9" />
                            </b-button>
                        </div>
                    </b-form>
                </div>
            </div>
        </div>
        <div class="table_container d-flex justify-content-between flex-column flex-grow-1">
            <b-table
                v-loading="loading"
                class="table-responsive table_container"
                :items="tableData"
                :responsive="true"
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
                <template #head(check)>
                    <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox-group v-model="tableChecked">
                        <b-form-checkbox :value="item.id"></b-form-checkbox>
                    </b-form-checkbox-group>
                </template>
                <template #cell(name)="{ item }">
                    <b-link @click="editFun(item)" :to="{}" class="font-weight-bold d-block text-nowrap">
                        <div class="truncate-text">
                            {{ item.name }}
                        </div>
                    </b-link>
                </template>
                <template #cell(pluId)="{ item }">
                    <div @click="$copyFun(item.pluId)">{{ item.pluId }}</div>
                </template>
                <template #cell(optionTextArr)="{ item }">
                    <div class="color333" style="width: 40rem">
                        {{ item.optionTextArr.join('、') }}
                    </div>
                </template>
                <template #cell(createTime)="{ item }">
                    <div class="ws-noWrp">
                        <div class="color333 ws-noWrp">{{ Date.intlDateTimeFormat({ timestamp: item.createTime, format: 'MM/DD/YYYY hh:mm a' }) }}</div>
                    </div>
                </template>
                <template #cell(actions)="{ item }">
                    <div class="ws-noWrp">
                        <!--<b-button variant="flat-primary" class="p-0" @click="usageFun(item)">
                            {{ $t('usage') }}
                        </b-button>-->
                        <b-button variant="flat-primary" class="p-0" @click="editFun(item)">
                            {{ $t('edit') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="copyFun(item)">
                            {{ $t('copy') }}
                        </b-button>
                        <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFunOneItem(item)">
                            {{ $t('delete') }}
                        </b-button>
                    </div>
                </template>
            </b-table>
            <Pagination :tableData="tableData" :totalRows="totalRows" :pageSize="pagination.pageSize" @pagination="paginationFun" />
        </div>
        <!--新建口味加料库-->
        <ChargingActionPopup ref="ChargingActionPopup" @confirm="materialPageList"></ChargingActionPopup>
        <!--    使用情况弹框    -->
        <UsageModal ref="UsageModal" usageType="charging" :curItem="curItem"></UsageModal>
    </div>
</template>
<script>
import ChargingActionPopup from '@/views/product/list/charging/components/ChargingActionPopup.vue';
// 口味加料库
import { material_page, material_remove } from '@/api/modules/product';
import { mapState } from 'vuex';
import { tableCheck } from '@/mixins/tableCheck';
import UsageModal from '@/views/product/components/UsageModal.vue';

export default {
    name: 'Charging',
    components: { UsageModal, ChargingActionPopup },
    mixins: [tableCheck],
    data() {
        this.tableColumns = [
            { key: 'check', label: '' },
            { key: 'name', label: this.$t('charge') },
            { key: 'pluId', label: 'PLU' },
            { key: 'optionTextArr', label: this.$t('modifierName') },
            { key: 'createTime', label: this.$t('createdTime'), sortable: true },
            { key: 'actions', label: this.$t('actions') }
        ];
        return {
            chargeName: '',
            // 口味加料库列表
            tableData: [],
            //排序类型
            sortBy: 'createTime',
            //选中
            tableChecked: [],
            totalRows: 0,
            sortDesc: true,
            pagination: {
                pageNum: 1,
                pageSize: 25
            },
            curItem: {},
            loading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        orders() {
            return {
                asc: !this.sortDesc,
                column: this.sortBy
            };
        },
        // 显示口味加料全部数量的标题
        titleWithCount() {
            return this.totalRows ? `${this.$t('all')}(${this.totalRows})` : `${this.$t('all')}`;
        }
    },
    watch: {
        orders(newVal) {
            this.materialPageList();
        }
    },
    created() {
        this.$bus.$on('materialPageList', this.materialPageList);
    },
    beforeDestroy() {
        this.$bus.$off('materialPageList');
    },
    methods: {
        // 获取口味加料列表数据
        async materialPageList() {
            this.loading = true;
            try {
                const data = {
                    condition: {
                        merchantId: this.merchantDetail.merchantId,
                        name: this.chargeName
                    },
                    orders: [this.orders],
                    ...this.pagination,
                    searchCount: true
                };
                const res = await material_page(data);
                this.totalRows = res.total;
                this.tableData = res.list?.map((item) => {
                    item.optionTextArr = item.optionList.map((obj) => {
                        return `${obj.name}($${obj.price / 100})`;
                    });
                    return item;
                });
            } catch (e) {
            } finally {
                this.loading = false;
            }
        },
        // 切换每页数量
        paginationFun(val) {
            this.pagination = val;
            this.materialPageList();
        },
        // 修改口味加料信息
        editFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('chargingList/SET_ACTION_POPUP', {
                visible: true,
                id: item.id,
                copy: false
            });
        },
        // 复制口味加料
        copyFun(item) {
            console.log('item', item);
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('chargingList/SET_ACTION_POPUP', {
                visible: true,
                id: item.id,
                copy: true
            });
        },
        usageFun(item) {
            this.curItem = item;
            this.$refs.UsageModal.visible = true;
        },
        // 搜索口味加料
        searchFun() {
            this.chargeName = this.chargeName.trim();
            this.pagination.pageNum = 1;
            this.materialPageList();
        },
        // 删除口味加料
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
                content: this.$t('delMoifider'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    material_remove({
                        ids,
                        merchantId: this.merchantDetail.merchantId
                    })
                        .then((res) => {
                            this.materialPageList();
                            this.$message.success();
                            hideModal();
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                }
            });
        },
        deleteFunOneItem(item) {
            const ids = [item.id];
            console.log(item);
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: `${this.$t('confirmDelete')}[${item.name}]？`,
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    material_remove({
                        ids,
                        merchantId: this.merchantDetail.merchantId
                    })
                        .then((res) => {
                            this.materialPageList();
                            this.$message.success();
                            hideModal();
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                }
            });
        },
        // 新建口味加料库
        addChargingFun() {
            this.$store.commit('chargingList/SET_ACTION_POPUP', { visible: true });
        }
    }
};
</script>
<style scoped lang="scss">
.charging {
    flex: 1;
}

.contract {
    background: #ffffff;

    .title {
        font-weight: bold;
        font-size: 18px;
    }

    .deleted-btn {
        min-width: fit-content;
    }

    .search {
        border-top-right-radius: 0px; /* 右上角圆角半径 */
        border-bottom-right-radius: 0px; /* 右下角圆角半径 */
        &-btn {
            border-top-left-radius: 0px; /* 左上角圆角半径 */
            border-bottom-left-radius: 0px; /* 左下角圆角半径 */
        }
    }
}

.table_container {
    background: #ffffff;

    thead tr th {
        background: none;
    }
}

.custom-thead {
    th {
        background: #ffffff;
    }
}
.truncate-text {
    max-width: 200px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    width: 100%;
}
</style>
