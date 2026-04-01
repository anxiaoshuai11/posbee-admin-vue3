<template>
    <Modal v-model="visible" :title="$t('moveItem')" size="lg" :confirm-text="$t('confirmBtn')" @confirm="submitFun" @cancel="visible = false">
        <b-row class="d-flex justify-content-center align-items-center py-40">
            <b-col lg="9" md="10" sm="12">
                <b-row>
                    <div class="mealWrp py-12 px-20 d-flex align-items-center justify-content-between" v-for="item in meals" :key="item.mealId">
                        <div class="d-flex align-items-center">
                            <img class="meal-image" :src="item.image || imageEmpty" alt="" />
                            <span class="ml-20">{{ item.name }}</span>
                        </div>
                        <div>{{ getMinMaxPrice(item) }}</div>
                    </div>
                </b-row>
                <b-row class="mt-40">
                    <b-col lg="12" md="12" sm="12">
                        <div class="mb-8">{{ $t('moveTo') }}</div>
                        <v-select
                            v-model="group"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            :options="groupOption"
                            :placeholder="$t('selectCategory')"
                            :clearable="false"
                            label="name"
                            :selectable="(option) => !option.disabled"
                            @option:selecting="selectedOptionFun"
                        >
                            <template #option="{ name, level }">
                                <span :class="optionClassFun(level)">{{ name }}</span>
                            </template>
                        </v-select>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { menu_group_all_list, meal_others_move } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    props: {
        meals: {
            type: Array,
            default: () => []
        }
    },
    data() {
        this.imageEmpty = require('@/assets/image/common/image-empty.png');
        return {
            visible: false,
            group: null,
            menuGroupList: [],
            //保存旧的已选中的数据
            oldGroup: null,
            groupOption: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('menuList', ['groupsList', 'activeGroupId', 'menuType']),
        ...mapState('mealList', ['selectedMeals'])
    },
    watch: {
        async visible(newVal) {
            if (!newVal) {
                return;
            }
            this.groupOption = [];
            if (this.menuType !== 3) {
                await this.getMenuGroupList();
            } else {
                this.setGroupOption(this.groupsList);
            }

            this.group = this.oldGroup = this.groupOption.find((item) => item.menuId === this.activeGroupId);
        },
        groupOption: {
            handler(newVal) {
                newVal.map((item) => {
                    if (item.childMenuList?.length) {
                        item.disabled = true;
                    }
                });
            },
            deep: true
        }
    },
    methods: {
        //获取菜单列表
        async getMenuGroupList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                menuType: this.menuType, //1店内菜单 2店内菜单LH 3线上菜单 4线上LH
                name: '',
                mealName: '',
                pid: 0
            };
            let res = await menu_group_all_list(params);
            this.setGroupOption(res);
        },
        submitFun({ showSubmitLoading }) {
            if (this.$permissionIntercept(this.$route.name)) return;
            showSubmitLoading(true);
            const mealIds = this.meals.map((meal) => meal.mealId);
            meal_others_move({
                mealIds,
                menuType: this.menuType,
                menuId: this.group.menuId,
                oldMenuId: this.activeGroupId,
                merchantId: this.merchantDetail.merchantId
            })
                .then((res) => {
                    this.$store.dispatch('menuList/getGroupsList');
                    // this.$store.dispatch('mealList/getMealList');
                    //更新当前分组的餐品数据
                    this.$bus.$emit('updateOnlineMealList');
                    this.visible = false;
                    this.$message.success();
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //树形转扁平
        setGroupOption(arr) {
            arr.map((item) => {
                if (item.groupType !== 2) {
                    this.groupOption.push(item);
                }
                if (item.childMenuList?.length) {
                    this.setGroupOption(item.childMenuList);
                }
            });
        },
        getMinMaxPrice(item) {
            const list = item?.mealSpecificationList;
            if (list?.length === 0) {
                return '--';
            } else if (list?.length === 1) {
                return `$${list[0].price / 100}`;
            } else if (list?.length > 1) {
                let prices = list?.map((item) => item.price);
                let minPrice = Math.min(...prices);
                let maxPrice = Math.max(...prices);
                if (minPrice === maxPrice) {
                    return `$${minPrice / 100}`;
                } else {
                    return `$${this.langReplace(this.$t('priceStartingFrom'), [Number(minPrice) / 100])}`;
                }
            }
        },
        optionClassFun(level) {
            if (level === 1) {
                return 'pl-20';
            }
            if (level === 2) {
                return 'pl-40';
            }
            return '';
        },
        selectedOptionFun(val) {
            this.$nextTick(() => {
                if (val.level === 0) {
                    this.group = JSON.parse(JSON.stringify(this.oldGroup));
                } else {
                    this.oldGroup = JSON.parse(JSON.stringify(this.group));
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.mealWrp {
    width: 100%;
    background-color: #fbfaff;

    .meal-image {
        width: 40px;
        height: 40px;
    }
}
.pl-60 {
    padding-left: 60px;
}
</style>
