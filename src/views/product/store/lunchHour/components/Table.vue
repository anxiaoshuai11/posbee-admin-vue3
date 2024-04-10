<template>
    <section>
        <div class="w-100 lunch-hour-title d-flex justify-content-between align-items-center">
            <span>{{ selectedMenuName }}<span v-show="mealList.length">({{ mealTotal }})</span></span>
            <div class="d-flex" style="gap: 12px">
                <b-button v-show="deleteType === 2" variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="batchDelete">
                    {{ $t("remove") }}
                </b-button>
                <b-button v-show="deleteType === 2" variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="$refs.addChargingModal.visible = true">
                    {{ $t("setModifier") }}
                </b-button>
                <b-button v-show="deleteType === 2" variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="clickEdit">
                    {{ $t("updatePrice") }}
                </b-button>
                <b-button variant="outline-primary" class="resetBtn cancel-btn py-0 h-32 align-items-center text-nowrap" @click="$refs.selectMealModal.visible = true">
                    {{ $t("selectMeal") }}
                </b-button>
                <b-button variant="outline-primary" class="btn-icon resetBtn ws-noWrp cancel-btn">
                    <TableSetMeal :headerType="8" :defaultColumns="defaultColumns" size="16" @change="tableHeaderChange">
                    </TableSetMeal>
                </b-button>
                <b-button variant="outline-primary" class="btn-icon resetBtn ws-noWrp cancel-btn custom-button" @click="$refs.mealSortModal.visible = true">
                    <svg width="16" height="16" viewBox="0 0 40 40" fill="none" stroke="#000000" xmlns="http://www.w3.org/2000/svg">
                        <path d="M25.5 34V6L30.5 10.322" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                        <path d="M15.5 6V34L10.5 29.678" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </b-button>
            </div>
        </div>
        <b-table class="my-table" :items="tableList" responsive="lg" :fields="tableColumns" :sort-by.sync="sortBy" :sort-desc.sync="sortDesc" show-empty primary-key="id" no-sort-reset no-local-sorting hover :empty-text="$t('tableNoData')" style="width: 100%;height: 480px; overflow-y: auto;">
            <template v-slot:head(check)>
                <b-form-checkbox v-model="isCheckAll" @change="checkAllChange"></b-form-checkbox>
            </template>
            <template #cell(check)="{ item }">
                <b-form-checkbox v-if="item.mealSpecificationList" v-model="tableChecked" :value="item.mealId"></b-form-checkbox>
            </template>
            <template #cell(specification)="{ item }">
                <div class="td-width">{{ item.specificationName }}</div>
                <!-- <p class="spe-height" v-for="(specification,index) in item.mealSpecificationList" :key="index">{{ specification.name }}</p> -->
            </template>
            <template #cell(dinnerPrice)="{ item }">
                <div class="td-width">{{ `$${item.price / 100}` }}</div>
            </template>
            <template #cell(lunchHourPrice)="{ item }">
                <validation-provider #default="{ errors }" :name="$t('lunchHourPrice')" rules="required">
                    <b-input-group prepend="$" append="" class="input-group-merge">
                        <b-form-input type="number" style="width: 70px;" v-model="item.priceLh" @input="handleInput(item,'priceLh')" @focus="selectAllText" @blur="priceUpdate(item.id,item.priceLh)" @mousewheel.native.prevent @DOMMouseScroll.native.prevent>
                        </b-form-input>
                    </b-input-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </template>
            <template #cell(inventory)="{ item }">
                <div class="td-width">{{ setInventory(item) }}</div>
            </template>
            <template #cell(image)="{ item }">
                <img class="picture" :src="item.image" alt="" />
            </template>
            <template #cell(actions)="{ item }">
                <div v-if="item.mealSpecificationList">
                    <b-button variant="flat-primary" class="p-0" @click="editFun(item)">{{ $t("edit") }}</b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteSingle(item)">{{ $t("remove") }}</b-button>
                </div>
            </template>
        </b-table>

        <Pagination :tableData="mealList" :totalRows="mealTotal" @pagination="paginationFun" />

        <!--选择餐品-->
        <SelectMealModal ref="selectMealModal" :propsMenuType="1" />
        <!--餐品排序-->
        <MealSortModal ref="mealSortModal" />
        <!--修改价格-->
        <ChangePriceModal ref="changePriceModal" />
        <!--设置口味加料-->
        <AddChargingModal ref="addChargingModal" />
        <!--编辑LH餐品-->
        <MealInfoDrawer ref="mealInfoDrawer"></MealInfoDrawer>
    </section>
</template>

<script>
import { meal_others_remove, meal_others_price_update } from "@/api/modules/product";
import { tableCheck } from "@/mixins/tableCheck";
import MealSortModal from "@/views/product/components/MealSortModal.vue";
import SelectMealModal from "@/views/product/components/SelectMealModal.vue";
import AddChargingModal from "@/views/product/store/meal/components/AddChargingModal.vue";
import ChangePriceModal from "@/views/product/store/meal/components/ChangePriceModal.vue";
import MealInfoDrawer from "@/views/product/components/MealInfoDrawer.vue";
import Pagination from "@/views/product/components/Pagination/index.vue";
import { positiveIntegerFractionalPart, validatorNum } from '@/utils/validators'
import Ripple from 'vue-ripple-directive'
import { VBToggle } from 'bootstrap-vue'
import { mapState } from 'vuex'

export default {
    components: {
        MealSortModal,
        SelectMealModal,
        ChangePriceModal,
        AddChargingModal,
        MealInfoDrawer,
        Pagination
    },
    directives: {
        'b-toggle': VBToggle,
        Ripple,
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['menuType', 'activeGroupId']),
        ...mapState('mealList', ['mealList', 'mealTotal', 'selectedMenuName', 'mealIds', 'deleteType', 'mealKeyword']),
    },
    mixins: [tableCheck],
    data() {
        return {
            sortBy: "createTime",
            //默认降序
            sortDesc: true,
            allTableChceked: [],//所有页面选中餐品id
            tableChecked: [], // 当前页面选中餐品id
            currentListId: [],//当前页加载的餐品id
            isCheckAll: false, // 用于存储全选复选框选中状态
            defaultColumns: [],
            tableList: [],
            tableColumns: [
                { key: "check", label: "" },
                { key: "name", label: this.$t("mealName"), i18Label: 'mealName', sortable: true, active: true },
                { key: "specification", label: this.$t("specification"), i18Label: 'specification', active: true },
                { key: "dinnerPrice", label: this.$t("dinnerPrice"), i18Label: 'dinnerPrice', active: true },
                { key: "lunchHourPrice", label: this.$t("lunchHourPrice"), i18Label: 'lunchHourPrice', active: true },
                { key: "inventory", label: this.$t("inventory"), i18Label: 'inventory', active: true },
                { key: "image", label: this.$t("image"), i18Label: 'image', active: true },
                { key: "actions", label: this.$t("actions"), i18Label: 'actions', },
            ]
        };
    },
    watch: {
        mealList: {
            handler(newVal) {
                this.currentListId = newVal.map(item => item.mealId)
                this.tableChecked = this.allTableChceked.filter(mealId => this.currentListId.includes(mealId));
                let newList = JSON.parse(JSON.stringify(newVal))
                for (let index = 0; index < newList.length; index++) {
                    const speList = newList[index].mealSpecificationList
                    if (!speList) continue
                    speList.map((specification) => {
                        specification.priceLh = specification.priceLh / 100
                    })
                    if (speList && speList.length > 0) {
                        const setList = speList.map((item) => {
                            item.specificationName = item.name
                            // 从原始对象中删除旧的键名
                            delete item.name;
                            return item
                        })
                        Object.assign(newList[index], setList[0]);// 将 mealSpecificationList 的第一条数据合并到父元素中
                        if (setList.length > 1) {// 如果 mealSpecificationList 中还有其他条目
                            newList.splice(index + 1, 0, ...setList.slice(1));// 插入剩余的条目到父元素之后
                        }
                    }
                }
                this.tableList = newList
            }
        },
        activeGroupId: {
            handler(newVal) { //切换分组时，所有选中数据清零
                this.allTableChceked = []
                this.currentListId = []
                this.tableChecked = [];
            },
        },
        allTableChceked(newVal) {
            this.$store.commit('mealList/SET_MEAL_IDS', newVal)
        },
        // 监听 tableChecked 的变化
        tableChecked(newVal) {
            if (newVal.length) {
                this.$store.commit('mealList/SET_DELETE_TYPE', 2)
            } else {
                this.$store.commit('mealList/SET_DELETE_TYPE', 1)
            }
            this.allTableChceked = this.allTableChceked.filter(mealId => !this.currentListId.includes(mealId));//从所有页面选中餐品中删除当前页加载的餐品id
            this.allTableChceked = this.allTableChceked.concat(newVal);//把当前页选中的餐品加入所有页面选中餐品
            this.isCheckAll = this.mealList.length && this.mealList.every(item => this.allTableChceked.includes(item.mealId));// 如果所有行都选中了，则全选复选框也选中
        },
        sortDesc(newVal) {
            this.$store.commit('mealList/SET_SEARCH_PARAMS', {
                orders: [
                    { column: "name", asc: !newVal }
                ],
            })
            this.$store.dispatch('mealList/getMealList')
        }
    },
    mounted() {
        this.defaultColumns = this.tableColumns
    },

    methods: {
        //价格修改
        priceUpdate(id, price) {
            if (price === '') {
                return
            }
            const params = {
                mealSpecificationId: id,
                rePrice: price * 100,
                menuType: this.menuType,
                merchantId: this.merchantDetail.merchantId,
            }
            meal_others_price_update(params).then(() => {
                this.$message.success();
            })
        },
        //输入框全选
        selectAllText(event) {
            event.target.select();
        },
        // 全选复选框的选中事件
        checkAllChange(checked) {
            // 设置所有行复选框的状态为与全选复选框相同
            this.tableChecked = checked ? this.mealList.map(item => item.mealId) : [];
        },
        //翻页
        paginationFun(pagination) {
            this.$store.commit('mealList/SET_SEARCH_PARAMS', { pagination })
            this.$store.dispatch('mealList/getMealList')
        },
        //单个删除
        deleteSingle(item) {
            this.$store.commit('mealList/SET_MEAL_IDS', [item.mealId])
            this.$store.commit('mealList/SET_DELETE_TYPE', 1)
            this.deleteFun()
        },
        //批量删除
        batchDelete() {
            this.$store.commit('mealList/SET_DELETE_TYPE', 2)
            this.deleteFun()
        },
        //删除
        deleteFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let content = ''
            if (this.deleteType === 1) { //单个删除
                content = this.$t("confirm.delete")
            } else if (this.deleteType === 2) { //批量删除
                content = this.$t("confirmDelSelectMeal")
            }
            this.$bus.$emit("confirmModal", {
                visible: true,
                content: content,
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    meal_others_remove({
                        mealIds: this.mealIds,
                        menuType: this.menuType,
                        menuId: this.activeGroupId,
                        merchantId: this.merchantDetail.merchantId,
                    }).then((res) => {
                        this.$store.dispatch('menuList/getGroupsList')
                        this.$store.dispatch('mealList/getMealList')
                        this.$message.success();
                        showSubmitLoading(false);
                        hideModal();
                        this.$store.commit('mealList/SET_DELETE_TYPE', 1) //单个/批量删除类型清空
                    });
                },
                cancelCallback: () => {
                    // this.$store.commit('mealList/SET_MEAL_IDS', []) //选中餐品数据清空
                    // this.$store.commit('mealList/SET_DELETE_TYPE', 0) //单个/批量删除类型清空
                }
            });
        },
        //点击批量修改价格按钮
        clickEdit() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$refs.changePriceModal.visible = true
        },
        //编辑
        editFun(item) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.$store.commit('mealList/SET_MEAL_ID', item.mealId)
            this.$refs.mealInfoDrawer.visible = true
        },
        //规格名称
        setSpecification(list) {
            let specification = '--'
            if (list.length > 1) {
                specification = list[0]?.name + '~' + list[list.length - 1]?.name
            } else if (list.length === 1) {
                specification = list[0]?.name
            }
            return specification
        },
        //价格
        setPrice(list) {
            if (!list.length) {
                return '--'
            }
            let price = ''
            // 初始化最低价和最高价
            let minPrice = list[0].priceLh;
            let maxPrice = list[0].priceLh;
            // 遍历数组更新最低价和最高价
            list.forEach(item => {
                if (item.priceLh < minPrice) {
                    minPrice = item.priceLh;
                }
                if (item.priceLh > maxPrice) {
                    maxPrice = item.priceLh;
                }
            });
            if (minPrice === maxPrice) {
                price = `$${Number(minPrice) / 100}`
            } else {
                price = `$${this.langReplace(this.$t('priceStartingFrom'), [Number(minPrice) / 100])}`
            }
            return price
        },
        //库存
        setInventory(specification) {
            switch (specification.repertoryTypeLh) {
                case 1:
                    return this.$t('unLimit')
                    break;
                case 2:
                    return specification.repertoryNumLh
                    break;

                case 3:
                    return this.$t('outOfStock')
                    break;
            }

        },
        //表头改变了
        tableHeaderChange(val) {
            // this.tableColumns = val.filter(it => it.key !== 'check')
            this.tableColumns = val
        },
        handleInput(item, key) {
            validatorNum(item, key)
        },
        keyDownFun(event, val) {
            positiveIntegerFractionalPart(event, val)
        },

    },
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

    &-empty-area {
        width: 220px;
        height: fit-content;
        margin: 0 auto;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
    }
}
.picture {
    height: 25px;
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
        top: 0 !important;
        // z-index: 100 !important;
    }
    .table td {
        word-wrap: break-word;
        min-width: 60px !important;
        max-width: 150px !important;
    }
}
</style>
