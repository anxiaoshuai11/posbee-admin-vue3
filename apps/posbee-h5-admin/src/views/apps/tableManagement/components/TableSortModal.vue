<template>
    <Modal :title="$t('tableSort')" v-model="visible" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <div class="pl-20 font-weight-bolder">{{ activeArea ? activeArea.name : '' }}</div>
        <b-row class="p-20">
            <b-col>
                <div class="table-container">
                    <b-table
                        ref="dragTable"
                        class="border-e6e6e6 w-100"
                        :items="showList"
                        responsive="lg"
                        :fields="tableColumns"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        hover
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(sort)="">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>

                        <template #cell(sequence)="{ item, index }">
                            <b-form-input
                                type="number"
                                @keydown="(event) => positiveInteger(event)"
                                v-model="item.sequence"
                                @keyup.enter="(event) => inputBlur(event, item.index)"
                                @blur="(event) => inputBlur(event, item.index)"
                            />
                        </template>
                    </b-table>
                </div>
            </b-col>
        </b-row>
        <Pagination :tableData="showList" :totalRows="tableTotal" @pagination="paginationFun" />
    </Modal>
</template>

<script>
import { table_page, table_update_batch } from '@/api/modules/tableManage';
import draggable from 'vuedraggable';
import Sortable from 'sortablejs';
import { positiveInteger } from '@/utils/validators';
import Pagination from '@/views/product/components/Pagination/index.vue';
import { mapState } from 'vuex';

export default {
    props: {
        activeArea: {
            type: Object,
            default: null
        }
    },
    components: {
        draggable,
        Pagination
    },
    data() {
        return {
            showList: [],
            sortList: [],
            oldList: [],
            tableTotal: 0,
            tableColumns: [
                {
                    key: 'sort',
                    label: '',
                    thStyle: { width: '24px' }
                },
                {
                    key: 'name',
                    label: this.$t('tableName')
                },
                {
                    key: 'peopleNumber',
                    label: this.$t('seats')
                },
                {
                    key: 'remarks',
                    label: this.$t('remark')
                },
                { key: 'sequence', label: this.$t('sort'), thStyle: { width: '120px' } }
            ],
            pagination: {
                pageSize: 25,
                pageNum: 1
            },
            visible: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        startIndex() {
            return (this.pagination.pageNum - 1) * this.pagination.pageSize;
        },
        endIndex() {
            return this.pagination.pageNum * this.pagination.pageSize;
        }
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.getTableList();
                this.$nextTick(() => {
                    this.initSort(this.$refs.dragTable);
                });
            } else {
                this.pagination = {
                    pageSize: 25,
                    pageNum: 1
                };
            }
        },
        sortList: {
            handler(newVal) {
                this.showList = this.sortList.slice(this.startIndex, this.endIndex);
            },
            deep: true
        },
        pagination: {
            handler(newVal) {
                this.showList = this.sortList.slice(this.startIndex, this.endIndex);
            },
            deep: true
        }
    },
    methods: {
        positiveInteger,
        //获取桌台列表
        getTableList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                areaId: this.activeArea.areaId,
                searchParam: '',
                orderBy: 'asc',
                pageSize: 1000,
                pageNum: 1
            };
            table_page(params).then((res) => {
                this.sortList = res.list || [];
                this.sortList.sort((a, b) => a.sequence - b.sequence);
                this.sortList.map((item, index) => {
                    item.sequence = index + 1;
                    item.index = index + 1;
                });
                this.oldList = JSON.parse(JSON.stringify(this.sortList));
                this.tableTotal = res.total;
            });
        },
        //初始化排序方法
        initSort(element) {
            const el = element.$el.querySelectorAll('.table > tbody')[0];
            this.sortable = Sortable.create(el, {
                ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                onEnd: ({ newIndex, oldIndex }) => {
                    let newList = [...this.sortList];
                    this.sortList = [];
                    let temp = newList[this.startIndex + oldIndex];
                    newList.splice(this.startIndex + oldIndex, 1);
                    newList.splice(this.startIndex + newIndex, 0, temp);
                    this.$nextTick(() => {
                        const sorts = newList.map((item, index) => index + 1);
                        sorts.sort((a, b) => a - b);
                        this.sortList = newList.map((item, sort) => {
                            item.sequence = sorts[sort];
                            item.index = sorts[sort];
                            return item;
                        });
                    });
                },
                handle: '.cursor-pointer'
            });
        },
        //提交保存
        submitFun() {
            const params = this.sortList.map((item) => {
                return { id: item.id, sequence: item.sequence };
            });
            table_update_batch(params).then(() => {
                this.$emit('getTableList');
                this.visible = false;
                this.$message.success();
            });
        },
        inputBlur(e, oldSort) {
            const oldIndex = oldSort - 1;
            if (e.target.value === '') {
                e.target.value = oldIndex + 1;
            }
            if (e.target.value === '0') {
                e.target.value = 1;
            }
            // 当输入数字超出最大餐品数量，更改为最后一个
            if (Number(e.target.value) > this.mealTotal) {
                e.target.value = this.mealTotal;
            }
            let newIndex = Number(e.target.value) - 1;
            let newList = [...this.sortList];
            // this.sortList = [];
            let temp = newList[oldIndex];
            newList.splice(oldIndex, 1);
            newList.splice(newIndex, 0, temp);
            this.$nextTick(() => {
                let sorts = newList.map((item, index) => index + 1);
                sorts.sort((a, b) => a - b);
                this.sortList = newList.map((item, sort) => {
                    item.sequence = sorts[sort];
                    item.index = sorts[sort];
                    return item;
                });
            });
        },
        //翻页
        paginationFun(val) {
            this.pagination = val;
        }
    }
};
</script>

<style lang="scss">
.h-24vh {
    height: 60vh;
}
.table-container {
    max-height: 55vh; /* 设置容器的固定高度 */
    overflow-y: auto; /* 添加垂直滚动条 */
}
.sort-table-class {
    [aria-label='Sort'] {
        width: 70px;
    }
}
</style>
