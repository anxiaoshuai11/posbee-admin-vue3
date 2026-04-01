<template>
    <Modal :value="visible" @input="visible = $event" :showBtn="false" :title="$t('choseFreeItem')" :contentPadding="'0'" width="320px" :mode="false">
        <template #content>
            <div class="mealModal">
                <div class="mealModal-header">
                    <div>
                        {{ $t('spendRequiredAmount') }}
                    </div>
                    <div>
                        {{ $t('onlyOneFree') }}
                    </div>
                </div>
                <!-- Top Filter Bar -->
                <div v-if="filterOptions.length == 1" class="mealModal-one-filters">
                    {{ $t('freeItemOver', { x: filterOptions[0].display }) }}
                </div>
                <div v-else class="mealModal-filters">
                    <div class="filter-scroll-content">
                        <div v-for="(filter, index) in filterOptions" :key="index" class="filter-btn" :class="{ active: selectedFilter === index }" @click="selectFilter(index)">
                            {{ $t('freeItemOver', { x: filter.display }) }}
                        </div>
                    </div>
                </div>
                <!-- Food Item List -->
                <div class="mealModal-list hide-scrollbar">
                    <div v-for="(item, index) in filteredMealList" :key="index">
                        <div class="mealModal-item">
                            <div class="mealModal-item-image" @click="toDetailPage(item)">
                                <img :src="item.image || defaultMealImg" class="item-image" />
                            </div>

                            <div class="mealModal-item-content">
                                <div class="item-name">{{ getName(item) }}</div>
                                <div class="item-progress">
                                    <van-progress
                                        :percentage="calculateProgress(item)"
                                        color="#78B937"
                                        :stroke-width="8"
                                    />
                                </div>
                                <div class="item-action">
                                    <div class="add-to-cart-btn" :class="{ 'btn-active': calculateProgress(item) >= 100 && !freeCart.length && !disabledBtn(item) }" @click="handleAddToCart(item)">
                                        {{ isIncart(item) }}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <Liner class="liner" />
                    </div>
                </div>

                <!-- Bottom Selection Bar -->
                <div class="mealModal-footer" v-if="freeCart.length > 0">
                    <div class="footer-selection">{{ $t('current') }}: {{ freeCart[0].specifications.name ? freeCart[0].name + '(' + freeCart[0].specifications.name + ')' : freeCart[0].name }}</div>
                    <div class="footer-remove" @click="removeSelection">
                        {{ $t('remove') }}
                    </div>
                </div>
            </div>
            <Drawer v-model="mealDetailVisible" placement="bottom" @close="closeShopItemShow">
                <div class="mealDetail">
                    <img class="closeIcon" v-if="mealData.pic" src="@/assets/images/common/image_close.svg" @click="closeShopItemShow" />
                    <MealDetail @closeCart="closeShopItemShow" paddingBottom="395px" type="cart" :toData="mealData" :key="shopItemRandom" />
                </div>
            </Drawer>
        </template>
    </Modal>
</template>
<script>
import MealDetail from '@/pos/freeMealDetail/index.vue';
import Liner from './Liner.vue';
import defaultMealImg from '@/assets/images/common/default_meal.svg';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useMealStore } from '@/store/meal'
export default {
    components: {
        MealDetail,
        Liner
    },
    props: {
        mealList: {
            type: Array,
            default: () => []
        },
        fullAmountGiftList: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false,
            selectedFilter: 0,
            mealDetailVisible: false,

            // Mock data for testing

            mealData: {
                pic: null
            },
            defaultMealImg,
            shopItemRandom: 0
        };
    },
    computed: {
        orderMode() { return useMerchaStore().orderMode },
        cart() { return useMainStore().cart },
        merchantDetail() { return useMainStore().merchantDetail },
        totalCartMoney() { return useMainStore().totalCartMoney },
        freeCart() { return useMainStore().freeCart },
        filterOptions() {
            return this.fullAmountGiftList.map((item) => ({
                value: item.minimumSpendAmount,
                display: item.minimumSpendAmount
            }));
        },
        filteredMealList() {
            const selectedOption = this.filterOptions[this.selectedFilter];

            const threshold = selectedOption ? selectedOption.value : null;
            const list = [];
            this.fullAmountGiftList.map((item) => {
                if (item.minimumSpendAmount === threshold) {
                    list.push(...item.assList);
                }
            });
            return list;
        }
    },

    watch: {
        visible(newVal) {
            if (newVal && this.filterOptions.length > 0) {
                // 将 totalCartMoney 转换为实际金额（除以100，因为可能是分单位）
                const cartMoney = this.totalCartMoney / 100;

                // 找到合适的层级
                let targetIndex = 0;
                for (let i = this.filterOptions.length - 1; i >= 0; i--) {
                    if (cartMoney >= this.filterOptions[i].display) {
                        targetIndex = i;
                        break;
                    }
                }

                this.selectedFilter = targetIndex;
            }
        }
        // filterOptions(newOptions) {
        //     if (!newOptions.length) {
        //         this.selectedFilter = 0;
        //         return;
        //     }

        // }
    },
    methods: {
        addToCart(...args) { return useMainStore().addToCart(...args) },
        removeFreeCart(...args) { return useMainStore().removeFreeCart(...args) },
        setActiveSelectId(...args) { return useMealStore().setActiveSelectId(...args) },
        selectFilter(index) {
            this.selectedFilter = index;
            // You may want to filter the meal list based on the selected threshold
        },
        getName(item) {
            if (item.mealSpecificationVOList && item.mealSpecificationVOList.length && item.mealSpecificationVOList[0].name) {
                return item.name + '(' + item.mealSpecificationVOList[0].name + ')';
            } else {
                return item.name;
            }
        },
        calculateProgress() {
            const progress = Math.floor(this.totalCartMoney / this.fullAmountGiftList[this.selectedFilter].minimumSpendAmount);
            if (progress >= 100) {
                return 100;
            }
            return progress;
        },
        toDetailPage(target) {
            let freeItem = this.freeCart.find((targetItem) => targetItem.mealId == target.id && targetItem.specificationId == target.mealSpecificationVOList[0].id);
            this.mealData = {
                data: {
                    mealId: target.id,
                    menuId: target.menuId,
                    menuMealId: target.assId || target.menuMealId,
                    merchantId: this.merchantDetail.id,
                    channelOrderingId: this.orderMode,
                    menuType: target.menuType,
                    ...freeItem
                },
                isUpdate: this.freeCart.some((targetItem) => targetItem.mealId == target.id && targetItem.specificationId == target.mealSpecificationVOList[0].id),
                showmealSpecificationId: target.mealSpecificationVOList && target.mealSpecificationVOList.length ? target.mealSpecificationVOList[0].id : null,
                pic: target.image,
                realData: target,
                isPreview: this.freeCart.length && !this.freeCart.some((targetItem) => targetItem.mealId == target.id && targetItem.specificationId == target.mealSpecificationVOList[0].id),
                enoughMoney: this.totalCartMoney >= target.minimumSpendAmount * 100
            };
            this.shopItemRandom = 'shopItemRandom' + Math.random();
            this.mealDetailVisible = true;
        },
        handleAddToCart(item) {
            if (this.calculateProgress(item) < 100 || this.freeCart.length > 0 || this.disabledBtn(item)) {
                return;
            }

            if (this.isSpecification(item)) {
                const number = 1;

                // 先检查库存限制
                // if (item.mealSpecificationVOList[0].repertoryType == 2) {
                //     let cartTarget = this.cart.filter((target) => target.mealId == item.id);
                //     const currentCartQuantity = cartTarget.length > 0 ? cartTarget[0].quantity : 0;
                //     const availableStock = item.mealSpecificationVOList[0].usableSaleNum;

                //     if (currentCartQuantity + number > availableStock) {
                //         uni.showToast({
                //             icon: 'none',
                //             title: this.$t('insufficientStock')
                //         });
                //         return;
                //     }
                // }
                const { addTime, price, totalPrice, modifierDTOList, mealStatus, ...data } = item;
                data.addTime = this.$dayjs().valueOf();
                data.price = item.minPrice;
                data.quantity = number;
                data.paymentCurrency = 1;
                data.totalPrice = item.minPrice;
                data.ptmId = item.ptmId;
                data.spendRewardEnable = 1;
                data.spendRewardId = item.spendRewardId;
                data.modifierDTOList = [];
                data.mealStatus = 0;
                data.specificationId = item.mealSpecificationVOList[0].id;
                data.specifications = item.mealSpecificationVOList[0];
                data.repertoryType = item.mealSpecificationVOList[0].repertoryType;
                data.usableSaleNum = item.mealSpecificationVOList[0].repertoryNum;
                data.channelOrderingId = this.orderMode;
                data.channelIds = item.channelIds;
                data.mealId = item.id;
                data.menuMealId = item.assId;
                data.menuId = item.menuId;
                data.merchantId = this.merchantDetail.merchantId;
                data.name = item.name;
                data.minimumSpendAmount = item.minimumSpendAmount * 100;
                data.freeItemObject = item;
                data.note = '';
                this.addToCart(data);
                this.$toast({
                    message: this.$t('addSuccess')
                });
            } else {
                this.toDetailPage(item);
            }
        },
        isSpecification(item) {
            return (
                item.mealSpecificationVOList && item.mealSpecificationVOList.length == 1 && (!item.mealSpecificationVOList[0].materialList || item.mealSpecificationVOList[0].materialList.length == 0)
            );
        },
        removeSelection() {
            this.removeFreeCart();
        },
        //关闭详情模态框
        closeShopItemShow() {
            this.mealDetailVisible = false;
            this.setActiveSelectId(null);
        },
        isIncart(item) {
            const mealSpecificationVOList = item.mealSpecificationVOList[0];

            if (this.freeCart.some((target) => target.mealId == item.id && target.specificationId == item.mealSpecificationVOList[0].id)) {
                return this.$t('inCart');
            } else if ((mealSpecificationVOList.repertoryType === 2 && mealSpecificationVOList.usableSaleNum <= 0) || mealSpecificationVOList.repertoryType === 3) {
                return this.$t('soldOutMessage');
            } else if (item.mealStatus == 7) {
                return this.$t('notAvailables');
            } else {
                return this.$t('addToCart');
            }
        },
        disabledBtn(item) {
            const mealSpecificationVOList = item.mealSpecificationVOList[0];
            return (mealSpecificationVOList.repertoryType === 2 && mealSpecificationVOList.usableSaleNum <= 0) || mealSpecificationVOList.repertoryType === 3 || item.mealStatus == 7;
        }
    }
};
</script>
<style lang="scss" scoped>
.mealModal {
    width: 100%;
    display: flex;
    flex-direction: column;
    height: 565px;
    background-color: #f5f5f5;
    position: relative;
    &-header {
        padding: 7px 20px 0 20px;
        font-size: 12px;
        font-weight: 500;
        color: #ff301d;
        box-sizing: border-box;
        text-align: center;
        background-color: #ffffff;
    }
    &-one-filters {
        padding: 10px 10px 20px 10px;
        font-size: 14px;
        color: #7469f4;
        background-color: #ffffff;
        flex-shrink: 0;
    }
    &-filters {
        padding: 15px 10px;
        background-color: #ffffff;
        border-bottom: 0.5px solid #e6e6e6;
        flex-shrink: 0;
        box-sizing: border-box;
        white-space: nowrap;
        overflow-x: auto;
        overflow-y: hidden;
        -webkit-overflow-scrolling: touch;

        .filter-scroll-content {
            display: inline-flex;
            align-items: center;
            padding-right: 10px;
        }

        .filter-btn {
            margin: 7px 0;
            padding: 0 5px;
            border-radius: 10px;
            border: 0.5px solid #e0e0e0;
            background-color: #ffffff;
            color: #000000;
            font-size: 14px;
            transition: all 0.3s;
            flex: 0 0 110px;
            width: 110px;
            min-width: 110px;
            height: 53px;
            margin-right: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            white-space: normal;
            text-align: center;

            &.active {
                border-color: #7469f4;
                color: #7469f4;
            }
        }
    }

    &-list {
        flex: 1 1 0;
        min-height: 0;
        height: 0;
        padding: 10px 10px 0 10px;
        box-sizing: border-box;
        background-color: #ffffff;
        background-clip: content-box;
        border-radius: 15px;
        overflow-y: auto;
        overflow-x: hidden;
        -webkit-overflow-scrolling: touch;
    }

    &-item {
        display: flex;

        border-radius: 8px;
        padding: 15px;

        &-image {
            width: 80px;
            height: 80px;
            margin-right: 15px;
            flex-shrink: 0;

            .item-image {
                width: 100%;
                height: 100%;
                border-radius: 6px;
            }
        }

        &-content {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: space-between;

            .item-name {
                font-size: 14px;
                font-weight: 500;
                color: #000000;
                margin-bottom: 5px;
            }

            .item-progress {
                margin-bottom: 5px;
            }

            .item-action {
                .add-to-cart-btn {
                    padding: 6.3px 21.3px;
                    background-color: #8c8c8c;
                    color: #ffffff;
                    border-radius: 30px;
                    font-size: 14px;
                    text-align: center;
                    width: fit-content;
                }
            }
        }
    }

    &-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 15px;
        background-color: #ffffff;
        border-top: 0.5px solid #e6e6e6;
        border-radius: 0 0 8px 8px;
        flex-shrink: 0;
        box-sizing: border-box;
        .footer-selection {
            flex: 1;
            font-size: 14px;
            color: #333333;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            margin-right: 10px;
        }

        .footer-remove {
            padding: 6px 16px;
            border: 1.5px solid #7469f4;
            color: #7469f4;
            border-radius: 30px;
            font-size: 13px;
            white-space: nowrap;
        }
    }
}

.empty-list {
    text-align: center;
    padding: 30px 0;
    color: #999999;
    font-size: 14px;
}

.liner {
    width: 100%;
}

.mealDetail {
    width: 100%;
    max-width: 750px;

    height: calc(100vh - 194.5px);
    position: relative;
    margin: 0 auto;
    overflow: auto;
    overscroll-behavior: contain;
    /* 阻止滚动穿透 */

    background-color: #fff;
    display: flex;
    justify-content: flex-end;
    flex-direction: column;
    border-radius: 15px 15px 0 0;
}

.closeIcon {
    position: absolute;
    top: 15px;
    padding-right: 9.5px;
    z-index: 88;
    right: 10px;
    width: 30px;
    height: 30px;

    .img {
        width: 30px;
        height: 30px;
    }
}

.btn-active {
    background-color: #7469f4 !important;
}

:deep(.van-progress__pivot) {
    font-size: 9px;
}
</style>
