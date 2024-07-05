<template>
    <Modal :title="$t('itemSort')" v-model="visible" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <div class="pl-20 font-weight-bolder">{{ activeGroupName }}</div>
        <b-row class="p-20">
            <b-col>
                <div class="table-container">
                    <b-table
                        v-show="sortList.length"
                        ref="dragTable"
                        class="border-e6e6e6 w-100"
                        :items="sortList"
                        responsive="lg"
                        :fields="tableColumns"
                        show-empty
                        primary-key="id"
                        no-sort-reset
                        hover
                        :empty-text="$t('tableNoData')"
                    >
                        <template #cell(sort)="{ item }">
                            <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                        </template>
                        <template #cell(specification)="{ item }">
                            {{ setSpecification(item.mealSpecificationList) }}
                        </template>
                        <template #cell(price)="{ item }">
                            {{ setPrice(item.mealSpecificationList) }}
                        </template>
                        <template #cell(sortNum)="{ item, index }">
                            <b-form-input
                                type="number"
                                @keydown="(event) => positiveInteger(event)"
                                v-model="item.sort"
                                @keyup.enter="(event) => inputBlur(event, index)"
                                @blur="(event) => inputBlur(event, index)"
                            />
                        </template>
                    </b-table>
                </div>
            </b-col>
        </b-row>
        <Pagination :tableData="sortList" :totalRows="mealTotal" @pagination="paginationFun" />
    </Modal>
</template>

<script>
import { meal_others_page, meal_others_sort } from '@/api/modules/product';
import draggable from 'vuedraggable';
import Sortable from 'sortablejs';
import { positiveInteger } from '@/utils/validators';
import Pagination from '@/views/product/components/Pagination/index.vue';
import { mapState } from 'vuex';

export default {
    components: {
        draggable,
        Pagination
    },
    data() {
        return {
            sortList: [],
            oldList: [],
            mealTotal: 0,
            tableColumns: [
                {
                    key: 'sort',
                    label: '',
                    thStyle: { width: '24px' }
                },
                {
                    key: 'name',
                    label: this.$t('mealName')
                },
                {
                    key: 'specification',
                    label: this.$t('specification')
                },
                {
                    key: 'price',
                    label: this.$t('cost')
                },
                { key: 'sortNum', label: this.$t('sort'), thStyle: { width: '120px' } }
            ],
            orders: [
                {
                    asc: true,
                    column: 'sort'
                }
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
        ...mapState('mealList', ['selectedMenuName', 'mealIds', 'deleteType', 'mealKeyword', 'tableColumns']),
        ...mapState('menuList', ['activeGroupId', 'menuType', 'activeGroupName'])
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.getMealList();
                this.$nextTick(() => {
                    this.initSort(this.$refs.dragTable);
                });
            }
        }
    },
    created() {},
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
                ...this.pagination, //翻页
                searchCount: true
            };
            meal_others_page(params).then((res) => {
                this.sortList = res.list || [];
                this.sortList.sort((a, b) => a.sort - b.sort);
                this.sortList.map((item, index) => {
                    item.sort = (this.pagination.pageNum - 1) * this.pagination.pageSize + index + 1;
                });
                this.oldList = JSON.parse(JSON.stringify(this.sortList));
                this.mealTotal = res.total;
            });
        },
        //初始化排序方法
        initSort(element) {
            this.$nextTick(() => {
                const el = element.$el.querySelectorAll('.table > tbody')[0];
                this.sortable = Sortable.create(el, {
                    ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                    onEnd: ({ newIndex, oldIndex }) => {
                        let newList = [...this.sortList];
                        this.sortList = [];
                        let temp = newList[oldIndex];
                        newList.splice(oldIndex, 1);
                        newList.splice(newIndex, 0, temp);
                        this.$nextTick(() => {
                            // const sorts = newList.map((item, index) => item.sort);
                            const sorts = newList.map((item, index) => (this.pagination.pageNum - 1) * this.pagination.pageSize + index + 1);
                            sorts.sort((a, b) => a - b);
                            this.sortList = newList.map((item, sort) => {
                                item.sort = sorts[sort];
                                return {
                                    ...item,
                                    index: sort + 1
                                };
                            });
                        });
                    },
                    handle: '.cursor-pointer'
                });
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
                this.$store.dispatch('mealList/getMealList');
                this.visible = false;
                this.$message.success();
            });
        },
        modalConfirmFun(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$emit('confirm', this.sortList, val);
        },
        inputBlur(e, oldIndex) {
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
            let newIndex = Number(e.target.value) - (this.pagination.pageNum - 1) * this.pagination.pageSize - 1;
            let newList = [...this.sortList];
            this.sortList = [];
            let temp = newList[oldIndex];
            newList.splice(oldIndex, 1);
            // 当输入数字小于当前页最小排序值
            if (Number(e.target.value) < this.oldList[0].sort) {
                newIndex = 0;
            }
            // 当输入数字大于当前页最大排序值
            if (Number(e.target.value) > this.oldList[this.oldList.length - 1].sort) {
                newIndex = newList.length;
            }
            newList.splice(newIndex, 0, temp);

            this.$nextTick(() => {
                let sorts = newList.map((item, index) => (this.pagination.pageNum - 1) * this.pagination.pageSize + index + 1);
                // 当输入数字小于当前页最小排序值
                if (Number(e.target.value) < this.oldList[0].sort) {
                    sorts[0] = Number(e.target.value);
                }
                // 当输入数字大于当前页最大排序值
                if (Number(e.target.value) > this.oldList[this.oldList.length - 1].sort) {
                    sorts[sorts.length - 1] = Number(e.target.value);
                }
                sorts.sort((a, b) => a - b);
                this.sortList = newList.map((item, sort) => {
                    item.sort = sorts[sort];
                    return {
                        ...item,
                        index: sort + 1
                    };
                });
            });
        },
        //翻页
        paginationFun(val) {
            this.pagination = val;
            this.getMealList();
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
                    price = `$${Number(minPrice) / 100}`;
                } else {
                    price = `$${this.langReplace(this.$t('priceStartingFrom'), Number(minPrice) / 100)}`;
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
                    price = `$${Number(minPrice) / 100}`;
                } else {
                    price = `$${this.langReplace(this.$t('priceStartingFrom'), [Number(minPrice) / 100])}`;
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
    max-height: 500px; /* 设置容器的固定高度 */
    overflow-y: auto; /* 添加垂直滚动条 */
}
.sort-table-class {
    [aria-label='Sort'] {
        width: 70px;
    }
}
</style>
