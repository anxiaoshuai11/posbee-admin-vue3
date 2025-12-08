<template>
    <div v-loading="loading">
        <validation-observer ref="tableForm" #default="{ invalid }">
            <b-table
                ref="dragTable"
                class="border-e6e6e6 w-100"
                :items="sortList"
                responsive="lg"
                :fields="tableColumns"
                show-empty
                primary-key="id"
                no-sort-reset
                no-local-sorting
                hover
                :empty-text="$t('tableNoData')"
            >
                <template #cell(sort)="{ item }">
                    <feather-icon icon="ListIcon" size="24" class="cursor-pointer" />
                </template>
                <template #cell(recommendMealId)="{ item, index }">
                    <validation-provider class="ml-8" #default="{ errors }" :name="$t('recommendThisItem') + index" rules="required">
                        <el-input v-model="item.recommendMealName" readonly :placeholder="$t('selectMeal')">
                            <b-button slot="suffix" variant="primary" size="sm" style="margin-top: 6px" @click="openSelectSingleMealModal(item, index)">{{ $t('select') }}</b-button>
                        </el-input>
                        <small class="text-danger" v-show="errors[0]">{{ $t('selectMeal') }}</small>
                    </validation-provider>
                </template>
                <template #cell(assMealIdList)="{ item, index }">
                    <validation-provider class="ml-8" #default="{ errors }" :name="$t('whenCustomerHaveMoreMeals') + index" rules="mealListValid">
                        <el-input :value="langReplace($t('itemChooseCount'), [item.assMealIdList.length])" readonly>
                            <b-button slot="suffix" variant="primary" size="sm" style="margin-top: 6px" @click="openSelectMealModal(item, index)">{{ $t('select') }}</b-button>
                        </el-input>
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </template>
                <template #cell(delete)="{ index }">
                    <feather-icon v-show="sortList.length > 1" icon="Trash2Icon" size="16" @click="deleteFun(index)" />
                </template>
            </b-table>
        </validation-observer>
        <b-button variant="outline-primary" @click="addMeal">+ {{ $t('addAnother') }}</b-button>

        <!-- 右侧选择餐品 -->
        <RelevancyMealModal ref="RelevancyMealModal" @confirm="relevancyMeal"></RelevancyMealModal>
        <!-- 左侧选择餐品 -->
        <RelevancyMealModal isSingle ref="RelevancyMealSingleModal" @confirm="relevancySingleMeal"></RelevancyMealModal>
    </div>
</template>

<script>
import { sort_service_fee } from '@/api/modules/pay';
import draggable from 'vuedraggable';
import Sortable from 'sortablejs';
import { positiveInteger } from '@/utils/validators';
import { mapState } from 'vuex';
import { menu_others_list, meal_others_change_list } from '@/api/modules/product';
import { dealPrice } from '@/utils/calculate';
import RelevancyMealModal from '@/components/NormalMealModal/RelevancyMealModal.vue';
import { langReplace } from '@/utils/tools';

export default {
    components: {
        draggable,
        RelevancyMealModal
    },
    props: {
        sortList: {
            type: Array,
            default: []
        }
    },
    data() {
        return {
            tableColumns: [
                {
                    key: 'sort',
                    label: '',
                    thStyle: { width: '24px' }
                },
                {
                    key: 'recommendMealId',
                    label: this.$t('recommendThisItem')
                },
                {
                    key: 'assMealIdList',
                    label: this.$t('whenCustomerHaveMoreMeals')
                },
                { key: 'delete', label: '', thStyle: { width: '24px' } }
            ],
            orders: [
                { column: 'sort', asc: true },
                { column: 'id', asc: true }
            ],
            loading: false,
            currentIndex: 0
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.$extend('mealListValid', {
            validate: (val) => {
                return val !== this.langReplace(this.$t('itemChooseCount'), [0]);
            },
            message: this.$t('selectMeal')
        });
        this.$nextTick(() => {
            this.initSort(this.$refs.dragTable);
        });
    },
    methods: {
        positiveInteger,
        //初始化排序方法
        initSort(element) {
            const el = element.$el.querySelectorAll('.table > tbody')[0];
            this.sortable = Sortable.create(el, {
                ghostClass: 'sortable-ghost', // Class name for the drop placeholder,
                onEnd: ({ newIndex, oldIndex }) => {
                    let newList = [...this.sortList];
                    this.$emit('update:sortList', []);
                    let temp = newList[oldIndex];
                    newList.splice(oldIndex, 1);
                    newList.splice(newIndex, 0, temp);
                    this.$nextTick(() => {
                        const sorts = newList.map((item, index) => index + 1);
                        sorts.sort((a, b) => a - b);
                        let list = newList.map((item, sort) => ({ ...item, index: sorts[sort] }));
                        this.$emit('update:sortList', list);
                    });
                },
                handle: '.cursor-pointer'
            });
        },
        // 增加餐品
        addMeal() {
            let newList = [...this.sortList];
            newList.push({
                recommendMealId: '',
                recommendMealName: '',
                assMealIdList: []
            });
            this.$emit('update:sortList', newList);
        },
        deleteFun(index) {
            let newList = [...this.sortList];
            newList.splice(index, 1);
            this.$emit('update:sortList', newList);
        },
        // 打开餐品弹框
        async openSelectMealModal(item, index) {
            this.currentIndex = index;
            const [allMealList, categories, mealList] = await this.getValues(item.assMealIdList);
            this.$refs.RelevancyMealModal.open(item.assMealIdList, allMealList, categories, mealList);
        },
        // 左侧打开餐品弹窗
        async openSelectSingleMealModal(item, index) {
            this.currentIndex = index;
            const [allMealList, categories, mealList] = await this.getValues([item.recommendMealId]);
            this.$refs.RelevancyMealSingleModal.open([item.recommendMealId], allMealList, categories, mealList);
        },
        // 获取分组列表数据
        async getMenuOthersList() {
            try {
                const data = {
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false
                };
                return await menu_others_list(data);
            } catch (error) {
                console.log(error);
            }
        },
        // 根据菜单分类获取餐品列表
        async getMealOthersChangeList() {
            try {
                const data = {
                    mealName: '',
                    menuType: 1,
                    merchantId: this.merchantDetail.merchantId,
                    isContainDel: false,
                    showWeight: 0
                };
                const res = await meal_others_change_list(data);
                return res;
            } catch (error) {
                console.log(error);
            }
        },
        // 数据处理
        async getValues(checkItem) {
            if (this.loading) return;
            this.loading = true;
            try {
                const [res1, res2] = await Promise.allSettled([this.getMenuOthersList(), this.getMealOthersChangeList()]);
                res2.value.forEach((item) => {
                    let price = '';
                    item.mealSpecificationList?.map((tar) => {
                        if (price == '' || tar.price < price) {
                            price = tar.price;
                        }
                    });
                    item.newMealSpecificationList = [
                        {
                            mealName: item.name,
                            priceAndSpecification: dealPrice(price) + `${item?.mealSpecificationList?.length > 1 ? '+' : ''}`,
                            paths: item.paths[0]?.join('/') ?? '',
                            check: checkItem.includes(item.mealId),
                            menuId: item.menuId,
                            id: item.mealId
                        }
                    ];
                    return item;
                });
                res1.value.forEach((item) => {
                    let num = 0;
                    const childSpecificationList = [];
                    item.childList = res2.value.filter((val) => val.menuId === item.menuId);
                    item.childList.map((tar) => {
                        num += tar.newMealSpecificationList.length;
                        childSpecificationList.push(...tar.newMealSpecificationList);
                    });
                    item.childLength = num;
                    item.childSpecificationList = childSpecificationList;
                    return item;
                });
                const array = [];
                res2.value.map((item) => {
                    array.push(...item.newMealSpecificationList);
                });
                return [res2.value, res1.value, array];
            } catch (error) {
                console.log(error);
            } finally {
                this.loading = false;
            }
        },
        // 右侧餐品选择
        relevancyMeal(selectList) {
            let newList = [...this.sortList];
            let valueList = selectList.map((it) => it.id);
            this.$set(newList[this.currentIndex], 'assMealIdList', valueList);
            this.$emit('update:sortList', newList);
        },
        // 左侧餐品选择
        relevancySingleMeal(selectList) {
            let newList = [...this.sortList];
            if (selectList.length == 0) {
                this.$set(newList[this.currentIndex], 'recommendMealId', '');
                this.$set(newList[this.currentIndex], 'recommendMealName', '');
            } else {
                this.$set(newList[this.currentIndex], 'recommendMealId', selectList[0].id);
                this.$set(newList[this.currentIndex], 'recommendMealName', selectList[0].mealName);
            }
        },
        // 校验
        validate() {
            return new Promise((resolve, reject) => {
                this.$refs.tableForm.validate().then((success) => {
                    resolve(success);
                });
            });
        }
    }
};
</script>

<style lang="scss">
.h-24vh {
    height: 60vh;
}
</style>
