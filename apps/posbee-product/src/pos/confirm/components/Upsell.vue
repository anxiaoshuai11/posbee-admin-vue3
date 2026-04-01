<template>
    <div>
        <!-- 横向的 -->
        <div class="row hide-scrollbar" v-if="type == 'row'" role="region">
            <div class="row-box" :class="lang === 'es' ? 'esactive' : ''">
                <div class="row-item" :class="lang === 'es' ? 'esactive' : ''" v-for="(item, i) in falseData" :key="i" @click="toDetailPage(item)">
                    <img class="image" :src="item.image || defaultMealImg" alt="detail icon" />
                    <div class="meal-name">{{ item.name}}</div>
                    <div class="count-box">
                        <div class="money">
                            <span class="really">{{ dealPrice(item.minPrice) }}{{ item.minPrice != item.maxPrice ? $t('startingFrom') : '' }}</span>
                        </div>
                        <!-- 加号 -->

                        <NumberBox
                            :forbid="!isSpecification(item)"
                            :initNum="item.quantity ? item.quantity : 0"
                            @click="detailData = item"
                            @addClick="
                                detailData = item;
                                singleClick($event);
                            "
                            @minusClick="
                                detailData = item;
                                singleClick($event);
                            "
                        ></NumberBox>
                    </div>
                    <!-- 买一送一标识 -->
                    <div style="width: 100%">
                        <div :class="lang === 'es' ? 'esBuyOneGetOne' : 'bogo-tag'" v-if="hasBogoOffer(item)">
                            {{ $t('buyOneGetOne') }}
                        </div>
                    </div>
                    <div class="discount-box" v-if="item.happyHourDiscountRate">
                        {{ $t('discountOff', { discount: item.happyHourDiscountRate + '%' }) }}
                    </div>
                </div>
            </div>
        </div>

        <!-- 纵向的 -->
        <div class="column" v-if="type == 'column'">
            <div class="row-box">
                <div class="row-item" v-for="(item, i) in falseData" :key="i" @click="toDetailPage(item)">
                    <img class="image" :src="item.image || defaultMealImg" alt="detail icon" />
                    <div class="column-right">
                        <div class="meal-name">{{ item.name }}</div>
                        <!-- 买一送一标识 -->
                        <div :class="lang === 'es' ? 'esBuyOneGetOne' : 'bogo-tag'" v-if="hasBogoOffer(item)">
                            <div>{{ $t('buyOneGetOne') }}</div>
                        </div>

                        <div class="count-box">
                            <div class="money">
                                <span class="really">{{ dealPrice(item.minPrice) }}{{ item.minPrice != item.maxPrice ? $t('startingFrom') : '' }}</span>
                                <span class="realPrice" v-if="item.happyHourDiscountRate">${{ numberFilter(item.minPriceBeforeHappyHour, "00") }}</span>
                            </div>

                            <!-- - + -->
                            <NumberBox
                                :forbid="!isSpecification(item)"
                                :initNum="item.quantity ? item.quantity : 0"
                                @click="detailData = item"
                                @addClick="
                                    detailData = item;
                                    singleClick($event);
                                "
                                @minusClick="
                                    detailData = item;
                                    singleClick($event);
                                "
                            ></NumberBox>
                        </div>
                    </div>
                    <div class="discount-box" v-if="item.happyHourDiscountRate">
                        {{ $t('discountOff', { discount: item.happyHourDiscountRate + '%' }) }}
                    </div>
                </div>
            </div>
        </div>
        <Drawer v-model="mealDetailVisible" placement="bottom" max-height="85vh" @close="closeShopItemShow">
            <div class="mealDetail">
                <img class="closeIcon" v-if="mealData.pic" src="@/assets/images/common/image_close.svg" @click="closeShopItemShow" />
                <MealDetail @closeCart="closeShopItemShow" paddingBottom="345px" type="cart" :cartData="mealData" :key="shopItemRandom" @getNumber="getNumber" />
            </div>
        </Drawer>
    </div>
</template>
<script>
import defaultMealImg from '@/assets/images/common/default_meal.svg';
import { dealPrice } from '@/utils/calculate';
import { getRecommendMeal } from '@/api/modules/meal';
import MealDetail from '@/pos/mealDetail/index.vue';
import NumberBox from '@/components/NumberBox/NumberBox.vue';
import { calculateTotalPrice, identical } from '@/utils/index.js';
import dayjs from 'dayjs';
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
import { useMealStore } from '@/store/meal'
export default {
    props: {
        type: {
            type: String,
            default: 'row'
        }
    },
    components: {
        MealDetail,
        NumberBox
    },
    data() {
        return {
            defaultMealImg,
            // 假数据
            falseData: [],
            mealData: {
                pic: ''
            },
            shopItemRandom: 'shopItemRandom',
            goodData: {},
            isAction: false,
            detailData: {},
            mealDetailVisible: false
        };
    },
    mounted() {
        if (this.type == 'column') {
            this.getRecommendMeals();
        }
    },
    computed: {
        cart() { return useMainStore().cart },
        merchantInfo() { return useMainStore().merchantInfo },
        usableCart() { return useMainStore().usableCart },
        merchantDetail() { return useMainStore().merchantDetail },
        orderMode() { return useMainStore().orderMode },
        lang() { return useLanguageStore().lang }
    },
    methods: {
        setActiveSelectId(...args) { return useMealStore().setActiveSelectId(...args) },
        replaceCartItem(...args) { return useMainStore().replaceCartItem(...args) },
        addToCart(...args) { return useMainStore().addToCart(...args) },
        dealPrice,

        getRecommendMeals() {
            const params = {
                merchantId: this.merchantInfo.merchantId,
                mealList: this.usableCart.map((item) => item.mealId),
                channelOrderingId: this.orderMode,
                showType: this.type == 'column' ? 1 : 2
            };

            getRecommendMeal(params).then((res) => {
                this.falseData = res.data;
                this.isAction = false;
                this.$emit('getReconmmendMealLength', this.falseData.length);
            });
        },
        //关闭详情模态框
        closeShopItemShow() {
            this.mealDetailVisible = false;
            this.setActiveSelectId(null);
        },
        //是否单规格无口味
        isSpecification(item) {
            return (
                item.mealSpecificationVOList && item.mealSpecificationVOList.length == 1 && (!item.mealSpecificationVOList[0].materialList || item.mealSpecificationVOList[0].materialList.length == 0)
            );
        },
        toDetailPage(item) {
            this.$gtagFun('type_OrderToRepastDetail');
            const { id, menuId, menuType, assId } = item;
            const data = {
                mealId: id,
                menuId,
                menuMealId: assId,
                ...this.menuParam,
                menuType
            };
            this.detailData = item;
            this.mealData = {
                data,
                isUpdate: false,
                pic: item.image
            };

            if (this.isAction) {
                return;
            }
            this.mealDetailVisible = true;
            this.shopItemRandom = 'shopItemRandom' + Math.random();
        },
        // 加入购物车
        addCart(data) {
            this.addToCart(data);

            this.$toast(
                this.$t('addSuccess'),
                2000,
                {
                    width: '200px'
                },
                '@/assets/images/common/toast_success.png',
                {
                    height: '70px',
                    width: '70px'
                }
            );
        },
        getNumber(number) {
            this.isAction = true;
            this.falseData.map((item) => {
                if (item.id == this.detailData.mealId) {
                    item.quantity = number;
                }
            });
            //第一个值是否需要loading，第二个值是否有优惠券，传true不会重置优惠券
            this.$emit('confirmUpsell');
            setTimeout(
                () => {
                    this.getRecommendMeals();
                },
                this.type == 'column' ? 1000 : 0
            );
        },
        // 判断餐品是否有买一送一优惠
        hasBogoOffer(item) {
            return item.mealSpecificationVOList && item.mealSpecificationVOList.length > 0 && item.mealSpecificationVOList[0].bogoSettingId;
        },
        // 获取购物车中相同规格的买一送一数量
        getBogoNum(item) {
            let bogoNum = 0;
            // 获取当前商品的specificationId，支持详情数据和购物车商品两种数据结构
            const specId = item.mealSpecificationVOList ? item.mealSpecificationVOList[0].id : item.specificationId;

            this.cart.map((tar) => {
                if (tar.specificationId && tar.specificationId == specId && !identical(tar, item) && tar.paymentCurrency != 2) {
                    if (tar.getOneOrderItemDTO && tar.getOneOrderItemDTO.quantity) {
                        bogoNum += tar.getOneOrderItemDTO.quantity;
                    }
                }
            });

            const bogoMax = item.bogoMax || item.mealSpecificationVOList?.[0]?.bogoMax;
            if (bogoMax && bogoMax < bogoNum) {
                bogoNum = bogoMax;
            }
            return bogoNum;
        },
        singleClick(number) {
            this.falseData.map((item) => {
                if (item.id == this.detailData.id) {
                    item.quantity = number;
                }
            });

            //无口味加料点击直接加购功能
            if (this.isSpecification(this.detailData)) {
                if (number == 0) {
                    return;
                }

                // 先检查库存限制
                if (this.detailData.mealSpecificationVOList[0].repertoryType == 2) {
                    let cartTarget = this.cart.filter((target) => target.mealId == this.detailData.id);
                    const currentCartQuantity = cartTarget.length > 0 ? cartTarget[0].quantity : 0;
                    const availableStock = this.detailData.mealSpecificationVOList[0].usableSaleNum;

                    if (currentCartQuantity + number > availableStock) {
                        this.$toast(this.$t('insufficientStock'));
                        return;
                    }
                }

                // 检查购物车中是否已有相同商品（包括口味和加料信息）
                let existingItem = this.cart.find(
                    (target) => target.mealId == this.detailData.id && target.specificationId == this.detailData.mealSpecificationVOList[0].id && target.modifierDTOList.length === 0 // 只匹配没有口味加料的商品
                );

                if (existingItem) {
                    // 如果已存在，直接更新数量
                    existingItem.quantity = number;

                    // 处理买一送一逻辑
                    if (this.detailData.mealSpecificationVOList[0].bogoSettingId) {
                        existingItem.bogoSettingId = this.detailData.mealSpecificationVOList[0].bogoSettingId;
                        existingItem.bogoMax = this.detailData.mealSpecificationVOList[0].bogoMax || 0;

                        // 计算买一送一数量（传入existingItem而不是detailData）
                        const bogoNum = this.getBogoNum(existingItem);
                        const addBogoNum = Math.floor(number / 2);
                        // 确保不超过bogoMax限制
                        const quantity = Math.min(addBogoNum, existingItem.bogoMax - bogoNum);

                        existingItem.getOneOrderItemDTO = {
                            bogoSettingId: this.detailData.mealSpecificationVOList[0].bogoSettingId,
                            bogoDiscountType: 1,
                            bogoDiscountValue: 100,
                            quantity: quantity,
                            bogoMax: existingItem.bogoMax
                        };

                        // 调用Vuex的bogoCart方法来重新计算买一送一价格
                        useMainStore().bogoCart({
                            newCart: [...this.cart],
                            goods: existingItem,
                            isUpdate: true
                        });
                    } else {
                        // 如果没有买一送一，直接重新计算价格
                        let sum = calculateTotalPrice(existingItem.price, existingItem.modifierDTOList, existingItem.quantity);
                        existingItem.totalPrice = sum;
                    }
                } else {
                    // 如果不存在，添加新商品
                    const { addTime, price, totalPrice, modifierDTOList, mealStatus, ...data } = this.detailData;
                    data.addTime = dayjs().valueOf();
                    data.price = this.detailData.minPrice;
                    data.quantity = number;
                    data.totalPrice = this.detailData.minPrice;
                    data.modifierDTOList = [];
                    data.mealStatus = 0;
                    data.specificationId = this.detailData.mealSpecificationVOList[0].id;
                    data.specifications = this.detailData.mealSpecificationVOList[0];
                    data.repertoryType = this.detailData.mealSpecificationVOList[0].repertoryType;
                    data.usableSaleNum = this.detailData.mealSpecificationVOList[0].repertoryNum;
                    data.channelOrderingId = this.orderMode;
                    data.channelIds = this.detailData.channelIds;
                    data.mealId = this.detailData.id;
                    data.menuMealId = this.detailData.assId;
                    data.menuId = this.detailData.menuId;
                    data.merchantId = this.merchantInfo.merchantId;
                    data.name = this.detailData.name;
                    //happyHour数据
                    if (this.detailData.mealSpecificationVOList[0].happyHourDiscountRate) {
                        data.happyHourDiscountRate = this.detailData.mealSpecificationVOList[0].happyHourDiscountRate;
                        data.happyHourSettingId = this.detailData.mealSpecificationVOList[0].happyHourSettingId;
                        data.happyHourSceneType = this.detailData.mealSpecificationVOList[0].happyHourSceneType;
                        data.priceBeforeHappyHour = this.detailData.mealSpecificationVOList[0].priceBeforeHappyHour;
                    }

                    // 处理买一送一逻辑
                    if (this.detailData.mealSpecificationVOList[0].bogoSettingId) {
                        data.bogoSettingId = this.detailData.mealSpecificationVOList[0].bogoSettingId;
                        data.bogoMax = this.detailData.mealSpecificationVOList[0].bogoMax || 0;

                        // 计算买一送一数量
                        const bogoNum = this.getBogoNum(this.detailData);
                        const addBogoNum = Math.floor(number / 2);
                        // 确保不超过bogoMax限制
                        const quantity = Math.min(addBogoNum, data.bogoMax - bogoNum);

                        data.getOneOrderItemDTO = {
                            bogoSettingId: this.detailData.mealSpecificationVOList[0].bogoSettingId,
                            bogoDiscountType: 1,
                            bogoDiscountValue: 100,
                            quantity: quantity,
                            bogoMax: data.bogoMax
                        };

                        // 买一送一逻辑：不设置needDouble，让Vuex的bogoCart来处理
                        // 这样数量不会自动翻倍，价格计算会通过bogoCart正确处理
                    }

                    this.addCart(data);
                }

                // 添加成功后，刷新推荐列表
                setTimeout(() => {
                    this.getRecommendMeals();
                    this.$emit('confirmUpsell');
                }, 500);
            } else {
                this.toDetailPage(this.detailData);
            }
        }
    }
};
</script>
<style lang="scss" scoped>
// 加号
.additionWrp {
    width: 24px;
    height: 24px;
    background-color: #7469f4;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 50%;
    position: relative;

    .horizontal {
        width: 11px;
        height: 2px;
        background-color: #ffffff;
        border-radius: 2px;
    }

    .vertical {
        width: 2px;
        height: 11px;
        background-color: #ffffff;
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        border-radius: 2px;
    }
}

// 横向推荐列表（替代 uni scroll-view scroll-x）
.row {
    width: 100%;
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
    -webkit-overflow-scrolling: touch;
}

// 默认横向样式
.row-box {
    display: flex;
    .esactive {
        width: 170px !important;
        flex-shrink: 0;
    }
    .row-item {
        width: 280px;
        height: 158px;
        background-color: #fff;
        border-radius: 10px;
        margin-right: 10px;
        padding: 15px 10px 10px 10px;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;

        .image {
            width: 70px;
            height: 70px;
            border-radius: 10px;
        }

        .meal-name {
            font-size: 12px;
            font-weight: 400;
            color: #000;
            width: 110px;
            @include text-ellipsis;
            margin: 10px 0 5px 0;
        }

        .bogo-tag {
            position: absolute;
            left: 0;
            top: 0;
            width: fit-content;
            height: 20px;
            padding: 0 7px;
            color: #f8e891;
            background-image: url('@/assets/images/order/buyOneGoOne2.svg');
            background-repeat: no-repeat;
            background-position: right center;
            /* 靠右对齐 */
            background-size: auto 100%;
            /* 高度撑满，宽度按比例缩放 */
            display: flex;
            align-items: center;
            border-top-left-radius: 10px;
            border-bottom-right-radius: 10px;
            font-size: 9px;
        }

        .esBuyOneGetOne {
            position: absolute;
            left: 0;
            top: 0;
            width: fit-content;
            height: 20px;
            padding: 0 7px;
            color: #f8e891;
            background-image: url('@/assets/images/order/buyOneGoOne.svg');
            background-repeat: no-repeat;
            background-position: center center;
            background-size: cover;
            background-origin: padding-box;
            background-clip: padding-box;
            /* 覆盖整个元素包括padding区域 */
            display: flex;
            align-items: center;
            border-radius: 4px;
            font-size: 11px;
            box-sizing: border-box;
        }

        .count-box {
            display: flex;
            justify-content: space-between;
            height: 31px;
            align-items: center;
            width: 100%;

            .money {
                display: flex;
                flex-direction: column;

                .really {
                    color: #f55a56;
                    font-size: 12px;
                }

                .false {
                    color: #666;
                    font-size: 10px;
                }

                .realPrice {
                    color: #666666;
                    font-size: 12px;
                    margin-left: 5px;
                    text-decoration: line-through;
                }
            }
        }

        .discount-box {
            position: absolute;
            background-color: #f55a56;
            border-top-left-radius: 10px;
            border-bottom-right-radius: 10px;
            color: #fefefe;
            font-size: 13px;
            padding: 1px 7px;
            font-weight: 600;
            left: 0;
            top: 0;
        }
    }
}

// 纵向样式
.column {
    .row-box {
        flex-direction: column;
        padding: 23px 10px 31.5px;
        box-sizing: border-box;

        .row-item {
            width: 100%;
            height: 111.5px;
            flex-direction: row;
            margin-bottom: 10px;
            box-sizing: border-box;
            display: flex;

            .image {
                width: 80px;
                height: 80px;
                border-radius: 8px;
                flex-shrink: 0;
            }

            .column-right {
                flex: 1;
                padding-left: 15px;
                min-width: 0;
                overflow: hidden;

                .meal-name {
                    font-weight: 500;
                    font-size: 14px;
                    margin: 0 0 10px 0;
                    width: 100%;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;

                    .really {
                        color: #f55a56;
                        font-size: 18px;
                    }

                    .false {
                        color: #666;
                        font-size: 14px;
                    }
                }

                .money {
                    flex-direction: row;

                    .false {
                        margin-left: 5px;
                    }
                }

                .bogo-tag {
                    position: unset;
                    width: fit-content;
                    height: 20px;
                    margin-top: 5px;
                    margin-bottom: 5px;
                    padding-right: 7px;
                    padding-left: 7px;
                    color: #f8e891;
                    background-image: url('@/assets/images/order/buyOneGoOne.svg');
                    background-repeat: no-repeat;
                    background-position: right center;
                    /* 靠右对齐 */
                    background-size: auto 100%;
                    /* 高度撑满，宽度按比例缩放 */
                    display: flex;
                    align-items: center;
                    border-radius: 4px;
                    font-size: 11px;
                }

                .esBuyOneGetOne {
                    position: unset;
                    width: fit-content;
                    height: 20px;
                    margin-top: 5px;
                    margin-bottom: 5px;
                    padding-right: 7px;
                    padding-left: 7px;
                    color: #f8e891;
                    background-image: url('@/assets/images/order/buyOneGoOne.svg');
                    background-repeat: no-repeat;
                    background-position: center center;
                    background-size: cover;
                    background-origin: padding-box;
                    background-clip: padding-box;
                    /* 覆盖整个元素包括padding区域 */
                    display: flex;
                    align-items: center;
                    border-radius: 4px;
                    font-size: 11px;
                    box-sizing: border-box;
                }
            }
        }
    }
}

/* Drawer 面板已限制 max-width:750px 与圆角，此处仅包一层内容 */
.mealDetail {
    width: 100%;
    position: relative;
    min-height: 40vh;
    max-height: 85vh;
    overflow: auto;
    overscroll-behavior: contain;
    background-color: #fff;
    display: flex;
    justify-content: flex-end;
    flex-direction: column;

    .closeIcon {
        position: absolute;
        width: 30px;
        height: 30px;
        z-index: 99;
        top: 15px;
        right: 15px;
    }
}
</style>
