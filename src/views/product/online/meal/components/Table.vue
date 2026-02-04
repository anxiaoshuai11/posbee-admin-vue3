<template>
    <section>
        <div class="w-100 meal-group-title d-flex justify-content-between align-items-center">
            <div class="d-flex align-items-center">
                <span class="groupName">{{ selectedMenuName }}</span>
                <span v-show="mealList.length">({{ mealTotal }})</span>
            </div>
            <div class="d-flex" style="gap: 12px">
                <b-button v-show="deleteType === 2" variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="batchMove">
                    {{ $t('move') }}
                </b-button>
                <b-button v-show="deleteType === 2" variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="openUpDown(1)">
                    {{ $t('listing') }}
                </b-button>
                <b-button v-show="deleteType === 2" variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="openUpDown(0)">
                    {{ $t('delisting') }}
                </b-button>
                <b-button v-show="deleteType === 2" variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="clickUpdateDes">
                    {{ $t('updateDes') }}
                </b-button>
                <!-- <b-button variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="$refs.selectMealModal.visible = true">
                    {{ $t("selectMeal") }}
                </b-button> -->
                <b-button variant="outline-primary" class="btn-icon resetBtn ws-noWrp cancel-btn">
                    <TableSetMeal :headerType="9" :defaultColumns="defaultColumns" size="16" @change="tableHeaderChange"></TableSetMeal>
                </b-button>
                <b-button variant="outline-primary" class="btn-icon resetBtn ws-noWrp cancel-btn custom-button" @click="$refs.mealSortModal.visible = true">
                    <svg width="16" height="16" viewBox="0 0 40 40" fill="none" stroke="#000000" xmlns="http://www.w3.org/2000/svg">
                        <path d="M25.5 34V6L30.5 10.322" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                        <path d="M15.5 6V34L10.5 29.678" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </b-button>
            </div>
        </div>
        <b-table
            class="my-table"
            :items="tableList"
            responsive="lg"
            :fields="tableColumns"
            :sort-by.sync="sortBy"
            :sort-desc.sync="sortDesc"
            show-empty
            primary-key="id"
            no-sort-reset
            no-local-sorting
            sticky-header
            no-border-collapse
            hover
            :empty-text="$t('tableNoData')"
        >
            <template v-slot:head(check)="{ item }">
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox v-model="tableChecked" :value="item.mealId"></b-form-checkbox>
            </template>
            <template #cell(image)="{ item }">
                <img v-if="item.image" class="picture" :src="item.image" alt="" />
            </template>
            <!-- <template #cell(specification)="{ item }">
                <div>{{ setSpecification(item.mealSpecificationList) }}</div>
            </template> -->
            <template #cell(price)="{ item }">
                <div>{{ setPrice(item.mealSpecificationList) }}</div>
            </template>
            <template #cell(inventory)="{ item }">
                <div :class="setInventory(item.mealSpecificationList) === $t('outOfStock') && 'red-text'">{{ setInventory(item.mealSpecificationList) }}</div>
            </template>
            <template #cell(tax)="{ item }">
                <div :class="!item.taxNames && 'red-text'">{{ setTax(item.taxNames) }}</div>
            </template>
            <template #cell(dineIn)="{ item }">
                <b-form-checkbox v-model="item.dineIn" name="check-button" :disabled="item.dineInDisabled" switch inline @change="switchChange(14, item.mealId)" />
            </template>
            <template #cell(pickup)="{ item }">
                <b-form-checkbox v-model="item.pickup" name="check-button" :disabled="item.pickupDisabled" switch inline @change="switchChange(3, item.mealId)" />
            </template>
            <template #cell(carPickUp)="{ item }">
                <b-form-checkbox v-model="item.carPickUp" name="check-button" :disabled="item.carPickUpDisabled" switch inline @change="switchChange(4, item.mealId)" />
            </template>
            <template #cell(delivery)="{ item }">
                <b-form-checkbox v-model="item.delivery" name="check-button" :disabled="item.deliveryDisabled" switch inline @change="switchChange(2, item.mealId)" />
            </template>
            <template #cell(actions)="{ item }">
                <b-button variant="flat-primary" class="p-0 ml-24" @click="moveFun(item)">{{ $t('move') }}</b-button>
            </template>
        </b-table>
        <Pagination :initPageSize="searchParams.pagination.pageSize" :tableData="tableList" :totalRows="mealTotal" @pagination="paginationFun" />

        <!--移动分组-->
        <MoveOnlineMealModal ref="moveMealModal" :meals="meals"></MoveOnlineMealModal>
        <!--修改价格-->
        <ChangePriceModal ref="changePriceModal" />
        <!--修改描述-->
        <UpdateDesModal ref="updateDesModal" />
        <!--餐品排序-->
        <MealSortModal ref="mealSortModal" />
        <!--上下架-->
        <UpDownModal ref="upDownModal" :type="upDownType" />
        <!--选择餐品-->
        <SelectMealModal ref="selectMealModal" :propsMenuType="3" />
    </section>
</template>

<script>
import { menu_detail, meal_channel_enable } from '@/api/modules/product.js';
import SelectMealModal from '@/views/product/components/SelectMealModal.vue';
import MoveOnlineMealModal from '@/views/product/components/MoveOnlineMealModal';
import MealSortModal from '@/views/product/components/MealSortModal.vue';
import UpDownModal from './UpDownModal.vue';
import ChangePriceModal from '@/views/product/components/ChangePriceModal';
import UpdateDesModal from '@/views/product/components/UpdateDesModal.vue';
import Pagination from '@/views/product/components/Pagination/index.vue';
import { mapState } from 'vuex';

export default {
    components: {
        SelectMealModal,
        MoveOnlineMealModal,
        ChangePriceModal,
        UpdateDesModal,
        MealSortModal,
        UpDownModal,
        Pagination
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['activeGroupId', 'groupChannels']),
        ...mapState('mealList', ['mealList', 'mealTotal', 'selectedMenuName', 'searchParams', 'mealIds', 'deleteType', 'mealKeyword', 'selectedMeals'])
    },
    data() {
        return {
            upDownType: null,
            meals: [],
            //默认降序
            sortBy: 'createTime',
            sortDesc: true,
            allTableChceked: [], //所有页面选中餐品id
            tableChecked: [], // 当前页面选中餐品id
            currentListId: [], //当前页加载的餐品id
            isCheckAll: false, // 用于存储全选复选框选中状态
            tableList: [],
            pagination: {
                pageNum: 1,
                pageSize: 10
            },
            defaultColumns: [],
            tableColumns: [
                { key: 'check', label: '' },
                { key: 'image', label: this.$t('image'), i18Label: 'image', active: true },
                { key: 'name', label: this.$t('mealName'), i18Label: 'mealName', sortable: true, active: true },
                // { key: "specification", label: this.$t("specification"), i18Label: 'specification', active: true },
                { key: 'price', label: this.$t('cost'), i18Label: 'cost', active: true },
                { key: 'inventory', label: this.$t('inventory'), i18Label: 'inventory', active: true },
                { key: 'tax', label: this.$t('tax'), i18Label: 'tax', active: true },
                { key: 'dineIn', label: this.$t('dine'), i18Label: 'dine', active: true },
                { key: 'pickup', label: this.$t('pickup'), i18Label: 'pickup', active: true },
                { key: 'carPickUp', label: this.$t('carPickUp'), i18Label: 'carPickUp', active: true },
                { key: 'delivery', label: this.$t('delivery'), i18Label: 'delivery', active: true },
                { key: 'actions', label: this.$t('actions'), i18Label: 'actions' }
            ]
        };
    },
    watch: {
        activeGroupId: {
            handler(newVal) {
                //切换分组时，所有选中数据重置
                this.allTableChceked = [];
                this.currentListId = [];
                this.tableChecked = [];
                if (newVal) {
                    this.$store.dispatch('mealList/getMealList').then(({ list }) => {
                        this.handleMealList(newVal, list);
                    });
                } else {
                    //如果分组id为null，则清空餐品列表
                    this.tableList = [];
                }
            },
            immediate: true
        },
        allTableChceked(newVal) {
            this.$store.commit('mealList/SET_MEAL_IDS', newVal);
        },
        // 监听 tableChecked 的变化
        tableChecked(newVal) {
            if (newVal.length) {
                this.$store.commit('mealList/SET_DELETE_TYPE', 2);
            } else {
                this.$store.commit('mealList/SET_DELETE_TYPE', 1);
            }
            this.allTableChceked = this.allTableChceked.filter((mealId) => !this.currentListId.includes(mealId)); //从所有页面选中餐品中删除当前页加载的餐品id
            this.allTableChceked = this.allTableChceked.concat(newVal); //把当前页选中的餐品加入所有页面选中餐品
            this.isCheckAll = this.mealList.length && this.mealList.every((item) => this.allTableChceked.includes(item.mealId)); // 如果所有行都选中了，则全选复选框也选中

            let selectedMeals = [];
            newVal.forEach((id) => {
                // 在 mealList 中查找与当前 ID 对应的餐品对象
                const selectedMeal = this.mealList.find((meal) => meal.mealId === id);
                // 如果找到了匹配的餐品对象，则将其添加到选中的餐品数组中
                if (selectedMeal) {
                    selectedMeals.push(selectedMeal);
                }
            });
            this.$store.commit('mealList/SET_SELECTED_MEALS', selectedMeals);
        },
        sortDesc(newVal) {
            this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                orders: [{ column: 'name', asc: !newVal }]
            });
            this.$store.dispatch('mealList/getMealList');
        }
    },
    created() {
        this.defaultColumns = this.tableColumns;
        //刷新餐品数据
        this.$bus.$on('updateOnlineMealList', () => {
            this.$store.dispatch('mealList/getMealList').then(({ list }) => {
                this.handleMealList(this.activeGroupId, list);
            });
        });
    },
    beforeDestroy() {
        this.$bus.$off('updateOnlineMealList');
    },
    methods: {
        async handleMealList(activeGroupId, mealList) {
            this.currentListId = mealList.map((item) => item.mealId);
            this.tableChecked = this.allTableChceked.filter((mealId) => this.currentListId.includes(mealId));
            let newList = JSON.parse(JSON.stringify(mealList));
            if (newList && newList.length) {
                await this.getMenuDetail(activeGroupId);
            }

            newList.map((item) => {
                item.dineIn = false;
                item.pickup = false;
                item.carPickUp = false;
                item.delivery = false;

                item.dineInDisabled = this.groupChannels.indexOf(14) === -1;
                item.pickupDisabled = this.groupChannels.indexOf(3) === -1;
                item.carPickUpDisabled = this.groupChannels.indexOf(4) === -1;
                item.deliveryDisabled = this.groupChannels.indexOf(2) === -1;

                item.channelIds.map((id) => {
                    switch (id) {
                        case 14:
                            item.dineIn = true;
                            break;
                        case 2:
                            item.delivery = true;
                            break;
                        case 3:
                            item.pickup = true;
                            break;
                        case 4:
                            item.carPickUp = true;
                            break;
                    }
                });
            });
            this.tableList = newList;
        },
        //获取菜单详情
        async getMenuDetail(activeGroupId) {
            const res = await menu_detail(activeGroupId);
            if (res) {
                const channels = res.channelList[2].child.filter((item) => item.isChange).map((item) => item.changeChannelOrderingId);
                this.$store.commit('menuList/SET_GROUP_CHANNELS', channels);
            }
        },
        //打开上下架
        openUpDown(val) {
            this.upDownType = val;
            this.$refs.upDownModal.visible = true;
        },
        //点击修改描述按钮
        clickUpdateDes() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs.updateDesModal.visible = true;
        },
        // 全选复选框的选中事件
        checkAllChange(checked) {
            // 设置所有行复选框的状态为与全选复选框相同
            this.tableChecked = checked ? this.tableList.map((item) => item.mealId) : [];
        },
        //翻页
        paginationFun(pagination) {
            this.$store.commit('mealList/SET_SEARCH_PARAMS', { pagination });
            this.$store.dispatch('mealList/getMealList');
        },
        //批量移动
        batchMove() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.meals = this.selectedMeals;
            this.$refs.moveMealModal.visible = true;
        },
        //移动
        moveFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.meals = [item];
            this.$refs.moveMealModal.visible = true;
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
            let minPrice = list[0]?.price;
            let maxPrice = list[0]?.price;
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
        switchChange(orderingChannelId, mealId) {
            const params = {
                mealId,
                orderingChannelId,
                merchantId: this.merchantDetail.merchantId
            };
            meal_channel_enable(params).then((res) => {
                this.$message.success();
            });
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
        },
        //表头改变了
        tableHeaderChange(val) {
            // this.tableColumns = val.filter(it => it.key !== 'check')
            this.tableColumns = val;
        }
    }
};
</script>

<style lang="scss" scoped>
.meal {
    width: calc(100% - 240px);
    margin: 0 24px 0 40px;

    &-group-title {
        width: 100%;
        height: 60px;
        font-size: 18px;
        font-weight: bold;
    }

    &-empty-area {
        width: 220px;
        height: 100%;
        margin: 0 auto;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 24px;
        .content-box {
            height: fit-content;
            text-align: center;
        }
    }
}
.groupName {
    display: inline-block;
    max-width: 318px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
}
.picture {
    width: 36px;
    height: 36px;
    border-radius: 2px;
    object-fit: cover; /* 保持图片比例并覆盖容器 */
    object-position: center; /* 图片居中显示 */
}
.red-text {
    color: red;
}
::v-deep .my-table {
    height: calc(100vh - 450px); /* 根据需要调整高度 */
    overflow-y: auto;

    .table td {
        // white-space: nowrap; /* 禁止换行 */
        // overflow: hidden; /* 隐藏溢出部分 */
        // text-overflow: ellipsis; /* 显示省略号 */
        word-wrap: break-word;
        min-width: 60px !important;
        max-width: 150px !important;
    }
}
::v-deep .b-table-sticky-header {
    max-height: calc(100% - 20px); /* 根据需要调整高度 */
}
</style>
