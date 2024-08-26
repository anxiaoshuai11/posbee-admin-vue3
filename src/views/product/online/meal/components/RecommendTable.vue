<template>
    <section>
        <div class="w-100 lunch-hour-title d-flex justify-content-between align-items-center">
            <span>
                <span class="groupName">{{ selectedMenuName }}</span>
                <span v-show="mealList.length">({{ mealTotal }})</span>
            </span>
            <b-button variant="outline-primary" class="resetBtn cancel-btn h-32 align-items-center text-nowrap" @click="$refs.selectMealModal.visible = true" v-if="mealList.length">
                {{ $t('selectMeal') }}
            </b-button>
        </div>
        <b-table
            class="my-table"
            :items="mealList"
            responsive="lg"
            :fields="tableColumns"
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            show-empty
            primary-key="id"
            no-sort-reset
            no-local-sorting
            hover
            :empty-text="$t('tableNoData')"
            style="width: 100%; height: 500px; overflow-y: auto"
        >
            <template #empty>
                <div class="meal-empty-area">
                    <div class="content-box">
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
                        <div>{{ $t('addRecommendedMeals') }}</div>
                        <b-button variant="primary" class="btn w-100 mt-16" @click="$refs.selectMealModal.visible = true">
                            {{ $t('selectMeal') }}
                        </b-button>
                    </div>
                </div>
            </template>
            <template #cell(image)="{ item }">
                <img class="picture" :src="item.image" alt="" />
            </template>
            <template #cell(specification)="{ item }">
                <div>{{ setSpecification(item.mealSpecificationList) }}</div>
            </template>
            <template #cell(price)="{ item }">
                <div>{{ setPrice(item.mealSpecificationList) }}</div>
            </template>
            <template #cell(inventory)="{ item }">
                <div :class="setInventory(item.mealSpecificationList) === $t('outOfStock') && 'red-text'">{{ setInventory(item.mealSpecificationList) }}</div>
            </template>
            <template #cell(tax)="{ item }">
                <div :class="!item.taxNames && 'red-text'">{{ setTax(item.taxNames) }}</div>
            </template>
            <template #cell(actions)="{ item }">
                <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteSingle(item)">{{ $t('remove') }}</b-button>
            </template>
        </b-table>
        <Pagination :initPageSize="searchParams.pagination.pageSize" :tableData="mealList" :totalRows="mealTotal" @pagination="paginationFun" />

        <!--选择餐品-->
        <SelectMealModal ref="selectMealModal" :propsMenuType="3" />
    </section>
</template>

<script>
import { meal_recommend_remove_batch } from '@/api/modules/product';
import SelectMealModal from '@/views/product/components/SelectMealModal.vue';
import Pagination from '@/views/product/components/Pagination/index.vue';
import Ripple from 'vue-ripple-directive';
import { VBToggle } from 'bootstrap-vue';
import { mapState } from 'vuex';

export default {
    components: {
        SelectMealModal,
        Pagination
    },
    directives: {
        'b-toggle': VBToggle,
        Ripple
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['menuType', 'activeGroupId']),
        ...mapState('mealList', ['mealList', 'mealTotal', 'searchParams', 'selectedMenuName', 'mealIds', 'deleteType', 'mealKeyword'])
    },
    data() {
        return {
            sortBy: 'createTime',
            //默认降序
            sortDesc: true,
            tableColumns: [
                { key: 'image', label: this.$t('image'), i18Label: 'image', active: true },
                { key: 'name', label: this.$t('mealName'), i18Label: 'mealName', sortable: true, active: true },
                { key: 'specification', label: this.$t('specification'), i18Label: 'specification', active: true },
                { key: 'price', label: this.$t('cost'), i18Label: 'cost', active: true },
                { key: 'inventory', label: this.$t('inventory'), i18Label: 'inventory', active: true },
                { key: 'tax', label: this.$t('tax'), i18Label: 'tax', active: true },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ]
        };
    },
    watch: {
        sortDesc(newVal) {
            this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                orders: [{ column: 'name', asc: !newVal }]
            });
            this.$store.dispatch('mealList/getMealList');
        }
    },
    methods: {
        //翻页
        paginationFun(pagination) {
            this.$store.commit('mealList/SET_SEARCH_PARAMS', { pagination });
        },
        //单个删除
        deleteSingle(item) {
            this.$store.commit('mealList/SET_MEAL_IDS', [item.mealId]);
            this.$store.commit('mealList/SET_DELETE_TYPE', 1);
            this.deleteFun();
        },
        //删除
        deleteFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let content = '';
            if (this.deleteType === 1) {
                //单个删除
                content = this.$t('confirm.delete');
            } else if (this.deleteType === 2) {
                //批量删除
                content = this.$t('confirmDelSelectMeal');
            }
            this.$bus.$emit('confirmModal', {
                visible: true,
                content: content,
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    meal_recommend_remove_batch({
                        mealIds: this.mealIds,
                        menuType: this.menuType,
                        menuId: this.activeGroupId,
                        merchantId: this.merchantDetail.merchantId
                    }).then((res) => {
                        this.$store.dispatch('menuList/getGroupsList');
                        this.$store.dispatch('mealList/getMealList');
                        this.$message.success();
                        showSubmitLoading(false);
                        hideModal();
                        this.$store.commit('mealList/SET_DELETE_TYPE', 1); //单个/批量删除类型清空
                    });
                },
                cancelCallback: () => {}
            });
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
                price = `$${this.langReplace(this.$t('priceStartingFrom'), [Number(minPrice) / 100])}`;
            }
            return price;
        },
        //库存
        setInventory(list) {
            if (list.length === 1) {
                if (list[0].repertoryType === 2) {
                    return list[0].repertoryNum;
                } else {
                    switch (list[0].repertoryType) {
                        case 1:
                            return this.$t('unLimit');
                            break;
                        case 3:
                            return this.$t('outOfStock');
                            break;
                    }
                }
            } else if (list.length > 1) {
                const repertoryType = list[0].repertoryType;
                const repertoryNum = list[0].repertoryNum;
                const hasDiffrent = list.some((item) => item.repertoryType !== repertoryType || item.repertoryNum !== repertoryNum);
                if (hasDiffrent) {
                    return '--';
                } else {
                    switch (repertoryType) {
                        case 1:
                            return this.$t('unLimit');
                            break;
                        case 2:
                            return repertoryNum;
                            break;
                        case 3:
                            return this.$t('outOfStock');
                            break;
                    }
                }
            } else {
                return '--';
            }
        },
        //税
        setTax(taxNames) {
            const names = taxNames.map((item) => this.$t(item.nameKey));
            return names.join(',') || this.$t('notSet');
        }
    }
};
</script>

<style lang="scss" scoped>
.lunch-hour {
    width: calc(100% - 240px);
    margin: 0 24px 0 40px;

    &-title {
        width: 100%;
        height: 60px;
        font-size: 18px;
        font-weight: bold;
    }
}
.groupName {
    display: inline-block;
    max-width: 318px;
    line-height: 16px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
}
.picture {
    height: 25px;
}
.red-text {
    color: red;
}
.spe-height {
    display: flex;
    align-items: center;
    height: 30px;
}
::v-deep .my-table {
    max-height: 480px; /* 根据需要调整高度 */
    overflow-y: auto;
    /* 表头固定样式 */
    thead {
        position: sticky !important;
        top: -1px !important;
        z-index: 5 !important;
    }
    .table td {
        word-wrap: break-word;
        min-width: 60px !important;
        max-width: 150px !important;
    }
    .meal-empty-area {
        // width: 220px;
        height: 100%;
        margin: 0 auto;
        .content-box {
            height: 400px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            .btn {
                width: 220px !important;
            }
        }
    }
}
</style>
