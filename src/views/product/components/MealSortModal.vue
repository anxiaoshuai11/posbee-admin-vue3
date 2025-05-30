<template>
    <Modal :title="$t('itemSort')" v-model="visible" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <div class="pl-20 font-weight-bolder">{{ activeGroupName }}</div>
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
                        no-local-sorting
                        :sort-by.sync="sortBy"
                        hover
                        :empty-text="$t('tableNoData')"
                        @sort-changed="onSortChanged"
                    >
                        <template #cell(sort)="{ item }">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>
                        <template #cell(name)="{ item }">
                            {{ item.name }}
                        </template>
                        <template #cell(specification)="{ item }">
                            {{ setSpecification(item.mealSpecificationList) }}
                        </template>
                        <template #cell(price)="{ item }">
                            {{ item.price }}
                        </template>
                        <template #cell(sortNum)="{ item, index }">
                            <b-form-input
                                type="number"
                                @keydown="(event) => positiveInteger(event)"
                                v-model="item.sort"
                                @keyup.enter="(event) => inputBlur(event, item.index)"
                                @blur="(event) => inputBlur(event, item.index)"
                            />
                        </template>
                    </b-table>
                </div>
            </b-col>
        </b-row>
        <Pagination :tableData="showList" :totalRows="mealTotal" :initPageSize="100" @pagination="paginationFun" />
    </Modal>
</template>

<script>
import { meal_others_page, meal_others_sort } from '@/api/modules/product';
import draggable from 'vuedraggable';
import Sortable from 'sortablejs';
import { positiveInteger } from '@/utils/validators';
import { decimalDisplay } from '@/utils/calculate';
import { createSmartSorter } from '@/utils/smartSorter';
import Pagination from '@/views/product/components/Pagination/index.vue';
import { mapState } from 'vuex';

export default {
    components: {
        draggable,
        Pagination
    },
    data() {
        return {
            showList: [],
            sortList: [],
            oldList: [],
            mealTotal: 0,
            sortBy: '',
            tableColumns: [
                {
                    key: 'sort',
                    label: '',
                    thStyle: { width: '24px' }
                },
                {
                    key: 'name',
                    label: this.$t('mealName'),
                    sortable: true
                },
                {
                    key: 'specification',
                    label: this.$t('specification')
                },
                {
                    key: 'price',
                    label: this.$t('cost'),
                    sortable: true
                },
                { key: 'sortNum', label: this.$t('sort'), thStyle: { width: '120px' } }
            ],
            orders: [
                { column: 'sort', asc: true },
                { column: 'id', asc: true }
            ],
            pagination: {
                pageSize: 100,
                pageNum: 1
            },
            visible: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealIds', 'deleteType', 'mealKeyword']),
        ...mapState('menuList', ['activeGroupId', 'menuType', 'activeGroupName']),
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
                this.getMealList();
                this.$nextTick(() => {
                    this.initSort(this.$refs.dragTable);
                });
            } else {
                this.sortBy = '';
                this.pagination = {
                    pageSize: 25,
                    pageNum: 1
                };
            }
        },
        sortList: {
            handler(newVal) {
                this.showList = newVal.slice(this.startIndex, this.endIndex);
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
        //获取餐品列表
        getMealList() {
            let params = {
                condition: {
                    mealName: this.mealKeyword, //餐品名称
                    menuId: this.activeGroupId, //菜单id
                    menuType: this.menuType, //菜单类型1、2、3、4
                    merchantId: this.merchantDetail.merchantId
                },
                orders: this.orders, //排序
                pageSize: 1000,
                pageNum: 1,
                //翻页
                searchCount: true
            };
            meal_others_page(params).then((res) => {
                this.sortList = res.list || [];
                this.sortList.sort((a, b) => a.sort - b.sort);
                this.sortList.map((item, index) => {
                    item.sort = index + 1;
                    item.index = index + 1;
                    item.price = this.setPrice(item.mealSpecificationList);
                });
                this.oldList = JSON.parse(JSON.stringify(this.sortList));
                this.mealTotal = res.total;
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
                            item.sort = sorts[sort];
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
            const sorts = this.sortList.map((item) => {
                return {
                    id: item.mealId,
                    sort: item.sort
                };
            });
            const params = {
                menuId: this.activeGroupId,
                menuType: this.menuType,
                merchantId: this.merchantDetail.merchantId,
                sorts
            };
            meal_others_sort(params).then(() => {
                this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                    pagination: {
                        pageSize: 25,
                        pageNum: 1
                    },
                    orders: [
                        { column: 'sort', asc: true },
                        { column: 'id', asc: true }
                    ]
                });
                this.$store.dispatch('mealList/getMealList');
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
                    item.sort = sorts[sort];
                    item.index = sorts[sort];
                    return item;
                });
            });
        },
        onSortChanged({ sortBy, sortDesc }) {
            // 恢复刚刚打开弹窗时候的排序（取消餐品名称排序）
            if (this.sortBy && !sortDesc) {
                this.sortBy = '';
                this.sortList = JSON.parse(JSON.stringify(this.oldList));
                return;
            }
            const sorter = createSmartSorter(sortBy, sortDesc);
            const newSortList = this.sortList.sort(sorter);

            let sorts = newSortList.map((item, index) => index + 1);
            sorts.sort((a, b) => a - b);
            this.sortList = newSortList.map((item, sort) => {
                item.sort = sorts[sort];
                item.index = sorts[sort];
                return item;
            });
        },
        //翻页
        paginationFun(val) {
            this.pagination = val;
            // this.getMealList()
        },
        //规格名称
        setSpecification(list) {
            let specification = '--';
            if (list.length > 1) {
                specification = list[0]?.name + '~' + list[list.length - 1]?.name;
            } else if (list.length === 1) {
                specification = list[0]?.name;
            }
            return specification;
        },
        //价格
        setPrice(list) {
            if (!list.length) {
                return '--';
            }
            let price = '';
            if (this.menuType === 1 || this.menuType === 3) {
                // 初始化最低价和最高价
                let minPrice = list[0].price;
                let maxPrice = list[0].price;
                // 遍历数组更新最低价和最高价
                list.forEach((item) => {
                    if (item.price < minPrice) {
                        minPrice = item.price;
                    }
                    if (item.price > maxPrice) {
                        maxPrice = item.price;
                    }
                });
                if (minPrice === maxPrice) {
                    price = `$${decimalDisplay(Number(minPrice) / 100, 2)}`;
                } else {
                    price = `$${this.langReplace(this.$t('priceStartingFrom'), [decimalDisplay(Number(minPrice) / 100, 2)])}`;
                }
            } else if (this.menuType === 2 || this.menuType === 4) {
                // 初始化最低价和最高价
                let minPrice = list[0].priceLh;
                let maxPrice = list[0].priceLh;
                // 遍历数组更新最低价和最高价
                list.forEach((item) => {
                    if (item.priceLh < minPrice) {
                        minPrice = item.priceLh;
                    }
                    if (item.priceLh > maxPrice) {
                        maxPrice = item.priceLh;
                    }
                });
                if (minPrice === maxPrice) {
                    price = `$${decimalDisplay(Number(minPrice) / 100, 2)}`;
                } else {
                    price = `$${this.langReplace(this.$t('priceStartingFrom'), [decimalDisplay(Number(minPrice) / 100, 2)])}`;
                }
            }

            return price;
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
</style>
