<template>
    <div class="w-100">
        <div class="table-area-title d-flex justify-content-between align-items-center" v-if="activeAreaName || tableList.length">
            <span class="ml-28">
                <span class="areaName">{{ activeAreaName }}</span>
                <span v-show="tableList.length">({{ tableTotal }})</span>
            </span>
            <div class="d-flex" style="gap: 12px" v-if="tableList.length">
                <b-button variant="outline-primary" class="cancel-btn" @click="moveOpen()">
                    {{ $t('move') }}
                </b-button>
                <b-button v-if="globalTableTotal > 1" variant="outline-primary" class="cancel-btn" @click="deleteFun()">
                    {{ $t('delete') }}
                </b-button>
                <b-button variant="outline-primary" class="btn-icon resetBtn ws-noWrp cancel-btn custom-button" @click="$refs.tableSortModal.visible = true">
                    <svg width="16" height="16" viewBox="0 0 40 40" fill="none" stroke="#000000" xmlns="http://www.w3.org/2000/svg">
                        <path d="M25.5 34V6L30.5 10.322" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                        <path d="M15.5 6V34L10.5 29.678" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </b-button>
            </div>
        </div>
        <div class="table-container">
            <b-table class="my-table" :items="tableList" responsive="lg" :fields="tableColumns" show-empty primary-key="id" no-sort-reset no-local-sorting hover :empty-text="$t('tableNoData')">
                <template v-slot:head(check)>
                    <el-tooltip class="item" v-model="showTooltip" :content="`${langReplace($t('selectTableNum'), String(allTableChceked.length))}`" placement="top" :manual="true">
                        <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
                    </el-tooltip>
                </template>
                <template #cell(check)="{ item }">
                    <b-form-checkbox v-model="tableChecked" :value="item.id"></b-form-checkbox>
                </template>
                <template #cell(actions)="{ item }">
                    <b-button variant="flat-primary" class="p-0" @click="editFun(item)">{{ $t('edit') }}</b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="moveOpen(item)">
                        {{ $t('move') }}
                    </b-button>
                    <b-button v-if="globalTableTotal > 1" variant="flat-primary" class="p-0 ml-24" @click="deleteFun(item)">
                        {{ $t('delete') }}
                    </b-button>
                </template>
                <template #empty>
                    <div class="default-card lunch-hour-empty-area">
                        <div class="content-box" v-if="!isUseSearchParam">
                            <svg width="72" height="72" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path opacity="0.6" d="M25 44H75L89 58H11L25 44Z" fill="#8C929A" />
                                <path d="M24 21C24 18.7909 25.7909 17 28 17H74C76.2091 17 78 18.7909 78 21V64C78 66.2091 76.2091 68 74 68H28C25.7909 68 24 66.2091 24 64V21Z" fill="white" />
                                <path
                                    opacity="0.6"
                                    fill-rule="evenodd"
                                    clip-rule="evenodd"
                                    d="M30 28C30 26.8954 30.8954 26 32 26H70C71.1046 26 72 26.8954 72 28V40C72 41.1046 71.1046 42 70 42H32C30.8954 42 30 41.1046 30 40V28ZM30 47.5C30 46.6716 30.6716 46 31.5 46H70.5C71.3284 46 72 46.6716 72 47.5C72 48.3284 71.3284 49 70.5 49H31.5C30.6716 49 30 48.3284 30 47.5ZM31.5 54C30.6716 54 30 54.6716 30 55.5C30 56.3284 30.6716 57 31.5 57H50.5C51.3284 57 52 56.3284 52 55.5C52 54.6716 51.3284 54 50.5 54H31.5Z"
                                    fill="#DCE1E7"
                                />
                                <path
                                    d="M11 58H28.9914C29.8844 58 30.6691 58.592 30.9144 59.4506L32.0856 63.5494C32.3309 64.408 33.1156 65 34.0086 65H65.9914C66.8844 65 67.6691 64.408 67.9144 63.5494L69.0856 59.4506C69.3309 58.592 70.1156 58 71.0086 58H89V80C89 82.2091 87.2091 84 85 84H15C12.7909 84 11 82.2091 11 80V58Z"
                                    fill="#DBE1EB"
                                />
                            </svg>
                            <div>{{ $t('noTable') }}</div>
                            <b-button variant="primary" class="w-100 mt-16" @click="$emit('tableEditOpen')">
                                <feather-icon icon="PlusIcon" size="16" />
                                {{ $t('createTable') }}
                            </b-button>
                        </div>
                        <div v-else>{{ $t('noTable') }}</div>
                    </div>
                </template>
            </b-table>
        </div>
        <Pagination :tableData="tableList" :totalRows="tableTotal" @pagination="paginationFun" v-show="isUseSearchParam || tableList.length" />
        <!--移动-->
        <TableMoveModal ref="moveTableModal" :moveList="moveList" :activeArea="activeArea" :areaList="areaList" @confirm="moveSubmitFun" />
        <!--排序-->
        <TableSortModal ref="tableSortModal" :activeArea="activeArea" @getTableList="$emit('getTableList')" />
    </div>
</template>

<script>
import { table_delete_batch, table_update_batch } from '@/api/modules/tableManage';
// import { tableCheck } from '@/mixins/tableCheck';
import TableMoveModal from './TableMoveModal.vue';
import TableSortModal from './TableSortModal.vue';
import Pagination from '@/views/product/components/Pagination/index.vue';
import { mapState } from 'vuex';

export default {
    props: {
        tableList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        areaList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        activeArea: {
            type: Object,
            default: null
        },
        tableTotal: {
            type: Number,
            default: 0
        },
        globalTableTotal: {
            type: Number,
            default: 0
        },
        isUseSearchParam: {
            type: Boolean,
            default: false
        }
    },
    components: {
        TableMoveModal,
        TableSortModal,
        Pagination
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    // mixins: [tableCheck],
    data() {
        return {
            showTooltip: false,
            moveList: [], //移动的桌台
            allTableChceked: [], //所有页面选中桌台
            tableChecked: [], // 当前页面选中桌台id
            isCheckAll: false, // 用于存储全选复选框选中状态
            tableColumns: [
                { key: 'check', label: '' },
                { key: 'name', label: this.$t('tableName'), i18Label: 'tableName', active: true },
                { key: 'peopleNumber', label: this.$t('seats'), i18Label: 'seats', active: true },
                { key: 'remarks', label: this.$t('describle'), i18Label: 'describle', active: true },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ],
            activeAreaName: '' //当前区域名称
        };
    },
    watch: {
        //当前页桌台列表
        tableList: {
            handler(newVal) {
                //确保跨页时也能保持选中状态
                //选中当前页中，能匹配跨页选中的桌台
                this.tableChecked = this.allTableChceked.map((item) => item.id).filter((id) => newVal.some((tItem) => tItem.id === id));
            },
            immediate: true
        },
        //当前区域
        activeArea: {
            handler(newVal) {
                //切换分组时，所有选中数据清零
                this.allTableChceked = [];
                this.tableChecked = [];
                this.activeAreaName = newVal ? newVal.name : '';
            }
        },
        //当前页选中桌台
        tableChecked(newVal) {
            if (newVal.length) {
                this.showTooltip = true;
                this.debounceFun(() => {
                    this.showTooltip = false;
                }, 2000)();
            } else {
                this.showTooltip = false;
            }
            this.allTableChceked = this.allTableChceked.filter((item) => !this.tableList.some((tItem) => tItem.id === item.id)); //从所有页面选中桌台中删除当前页加载的桌台id
            this.allTableChceked = this.allTableChceked.concat(this.tableList.filter((item) => newVal.includes(item.id))); //把当前页选中的桌台加入所有页面选中桌台

            this.isCheckAll = this.tableList.length && this.tableList.every((item) => this.allTableChceked.some((selectedTable) => selectedTable.id === item.id)); // 如果所有行都选中了，则全选复选框也选中
            // newVal.forEach((id) => {
            //     //把当前页选中的桌台加入所有页面选中桌台
            //     // 在 tableList 中查找与当前 ID 对应的桌台对象
            //     const selectedTable = this.tableList.find((item) => item.id === id);
            //     // 如果找到了匹配的桌台对象，则将其添加到选中的桌台数组中
            //     if (selectedTable) {
            //         this.allTableChceked.push(selectedTable);
            //     }
            // });
        }
    },

    created() {
        this.defaultColumns = this.tableColumns;
    },

    methods: {
        // 全选复选框的选中事件
        checkAllChange(checked) {
            // 设置所有行复选框的状态为与全选复选框相同
            this.tableChecked = checked ? this.tableList.map((item) => item.id) : [];
        },
        //编辑
        editFun(item) {
            this.$emit('tableEditOpen', item);
        },
        //删除
        deleteFun(item) {
            let content = '';
            let params = [];

            if (this.allTableChceked.length === 0) {
                //无勾选桌台
                if (!item) {
                    //批量处理
                    this.$message.error(this.$t('selectTableFirst'));
                    return;
                } else {
                    //单个删除
                    content = this.langReplace(this.$t('confirmDelOneTable'), [item.name]);
                    params = [item.id];
                }
            } else if (this.allTableChceked.length === 1) {
                //勾选一个桌台
                //单个删除
                content = this.langReplace(this.$t('confirmDelOneTable'), [this.allTableChceked[0].name]);
                params = this.allTableChceked.map((citem) => citem.id);
            } else {
                //勾选多个桌台
                content = this.langReplace(this.$t('confirmDelSelectTable'), [this.allTableChceked.length]);
                params = this.allTableChceked.map((citem) => citem.id);
            }

            // 检查：如果删除后会没有桌台（选中数量 >= 全局桌台总数），则拦截
            if (params.length >= this.globalTableTotal) {
                this.$message.error(this.$t('reserveAtLeastOneTable'));
                return;
            }
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('deleteTable'),
                content: content,
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    table_delete_batch(params).then((res) => {
                        this.$emit('getAreaList');
                        this.$emit('updateGlobalTableTotal');
                        this.$message.success();
                        showSubmitLoading(false);
                        hideModal();
                    });
                },
                cancelCallback: () => {}
            });
        },
        //移动
        moveOpen(item) {
            if (!item && !this.allTableChceked.length) {
                this.$message.error(this.$t('selectTableFirst'));
                return;
            }
            this.moveList = this.allTableChceked.length ? this.allTableChceked : [item];
            this.$refs.moveTableModal.visible = true;
        },
        //提交移动
        moveSubmitFun(areaId) {
            const params = this.moveList.map((item) => {
                return { id: item.id, areaId };
            });
            table_update_batch(params).then((res) => {
                this.$message.success();
                this.$emit('getAreaList');
                this.$refs.moveTableModal.visible = false;
            });
        },
        //翻页
        paginationFun(pagination) {
            this.$emit('changePage', pagination);
        }
    }
};
</script>

<style lang="scss" scoped>
.table {
    width: calc(100% - 240px);
    margin: 0 24px 0 40px;

    &-area-title {
        width: 100%;
        height: 60px;
        font-size: 18px;
        font-weight: bold;
    }
}
.lunch-hour-empty-area {
    // height: calc(100vh - 290px);
    margin: 12px auto 0 auto;
    display: flex;
    align-items: center;
    justify-content: center;
    .content-box {
        width: 220px;
        text-align: center;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        .import-btn {
            margin-left: 16px;
            color: #7367f0 !important;
            border-color: #7367f0 !important;
            background-color: #fff !important;
        }
    }
}
.areaName {
    max-width: 318px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
}
.table-container {
    height: 490px; /* 设置最大高度 */
    overflow-y: auto; /* 垂直滚动 */
}
::v-deep .my-table {
    /* 表头固定样式 */
    thead {
        position: sticky !important;
        top: -1px !important;
        z-index: 5 !important;
    }

    .table td {
        word-wrap: break-word;
        min-width: 60px;
        max-width: 240px;
    }
    thead tr th {
        border-top: none !important;
    }
}
</style>
