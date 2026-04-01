<template>
    <div class="liWrp" :style="{ opacity: usable ? 1 : 0.5 }">
        <div class="liWrp--content" :class="{ 'no-image': !usable && !cartItem.image }">
            <div class="container" v-if="cartItem.image" role="button" @click="toDetail">
                <div class="container--shadebox" v-if="cartItem.image && !usable"></div>
            </div>
            <div class="content--infoWrp" :class="{ flex1: usable }">
                <div class="content--infoWrp-content">
                    <div>
                        <div class="content--infoWrp--name mag-btm-8" role="button" @click="toDetail">
                            <span class="cartTitle">{{ cartItem.name}}</span>
                        </div>

                        <div class="content--infoWrp--tasteUnusual" v-if="tasteUnusual">{{ $t('soldOutPleaseReSelec') }}</div>
                        <div class="content--infoWrp--taste mag-btm-8" v-if="isRegular">
                            <span class="u-line-2" v-if="!tasteUnusual && cartItem.specifications">
                                {{ $t(cartItem.specifications.name) }}
                            </span>
                            <div v-for="item in cartItem.modifierAvailableVOList" :key="item.id" style="margin-top: 5px">
                                <span>{{ item.name }}</span>
                                <span style="margin-left: 5px" v-if="item.price > 0">(${{ divide100(item.price) }})</span>
                                <span style="margin-left: 5px" v-if="item.orderNum > 1">x{{ item.orderNum }}</span>
                                <span class="content--infoWrp--tag" v-if="item.isTaxExempt" style="margin-left: 5px">
                                    {{ $t('taxFree') }}
                                </span>
                            </div>

                            <div class="soldout" @click="toDetail" v-if="!usable && disabledState">
                                <img class="sold" src="@/assets/images/cart/sold.png" />
                                <span class="text">{{ disabledState }}</span>
                            </div>
                            <div class="discountOff" v-if="cartItem.happyHourDiscountRate && cartItem.paymentCurrency == 1">
                                {{ $t('discountOff', { discount: cartItem.happyHourDiscountRate + '%' }) }}
                            </div>
                        </div>
                        <div
                            :class="lang == 'es' ? 'esBuyOneGetOne' : 'buyOneGetOne'"
                            v-if="cartItem.getOneOrderItemDTO && cartItem.getOneOrderItemDTO.quantity && cartItem.getOneOrderItemDTO.bogoSettingId"
                        >
                            {{ $t('buyOneGetOne') }}
                        </div>
                        <template v-if="usable">
                            <span class="liWrp--remarkWrp mag-btm-8" v-if="!unavailable && needless" role="button" @click.stop="remarkBtn">
                                <div class="liWrp--remarkWrp-remark u-line-2">
                                    <div>{{ cartItem.note ? cartItem.note : $t('clickToAddRemarks') }}</div>
                                    <img class="edit" src="@/assets/images/cart/edit.png" />
                                </div>
                            </span>
                        </template>
                    </div>
                    <!-- <div class="container--shadebox" v-if="cartItem.image && !usable"></div> -->
                    <img
                        class="container--image"
                        v-if="cartItem.image && showPic"
                        :src="cartItem.image"
                        alt=""
                    />
                </div>

                <!-- 可用时显示 -->
                <template v-if="usable">
                    <div class="content--infoWrp--price">
                        <div class="content--infoWrp--price-points" v-if="cartItem.paymentCurrency == 2 && showPoint">
                            <span class="money">${{ numberFilter(newPointCartItem.totalPrice, "00") }}</span>
                            <img v-if="isPointsSwitch" class="img" src="@/assets/images/order/gifts.svg" alt="gift" />
                            <span v-if="isPointsSwitch && !cartItem.spendRewardEnable" class="pts">
                                {{ cartItem.point * cartItem.quantity }} {{ $t('pts', { needDouble: cartItem.point !== 1 ? 's' : '' }) }}
                            </span>
                        </div>
                        <div class="content--infoWrp--price-points" v-else>
                            <div class="content--infoWrp--price-points-bogo" v-if="cartItem.getOneOrderItemDTO && cartItem.getOneOrderItemDTO.quantity && cartItem.getOneOrderItemDTO.bogoSettingId">
                                <span class="real">$ {{ numberFilter(newCartItemPrice.totalPrice, "00") }}</span>
                                <span class="total">$ {{ numberFilter(newCartItem.totalPrice, "00") }}</span>
                            </div>
                            <div v-else class="content--infoWrp--price-points-view">
                                <span v-if="cartItem.spendRewardEnable" class="free">{{ numberFilter($t('free')) }}</span>
                                <span v-else :style="{ color: cartItem.happyHourDiscountRate ? '#f55a56' : '' }">$ {{ numberFilter(newCartItem.totalPrice, "00") }}</span>
                                <span v-if="cartItem.happyHourDiscountRate" class="realPrice">${{ numberFilter(originalNewCartItem.originalPrice, "00") }}</span>
                                <div
                                    class="content--infoWrp--price-points-view-redeem"
                                    v-if="
                                        cartItem.point &&
                                        isPointsSwitch &&
                                        showPoint &&
                                        !cartItem.spendRewardEnable &&
                                        availablePoints >= cartItem.point &&
                                        (!cartItem.getOneOrderItemDTO || !cartItem.getOneOrderItemDTO.quantity || !cartItem.getOneOrderItemDTO.bogoSettingId)
                                    "
                                    @click="redeemForPts(cartItem)"
                                >
                                    <img class="img" src="@/assets/images/order/gifts.svg" alt="gift" />
                                    <span>{{ $t('redeemForPts', { x: cartItem.point, needDouble: cartItem.point !== 1 ? 's' : '' })}}</span>
                                </div>
                            </div>
                        </div>
                        <div class="content--infoWrp--priceWrp">
                            <div>
                                <!-- <div v-if="isZeroTax && isZeroTaxWithImage" class="content--infoWrp--tag">
                                    {{ $t('taxFree') }}
                                </div> -->
                                <!-- <div v-if="!cartItem.image" class="content--infoWrp--price">
                                    $
                                    {{ cartItem.totalPrice, "00") }}
                                </div> -->
                            </div>
                            <NumberBox
                                v-if="showNumBox && usable"
                                v-model:initNum="cartItem.quantity"
                                :max="usableSaleNum"
                                :forbidAdd="isRepertory"
                                @addClick="addClick"
                                @minusClick="minusClick"
                            ></NumberBox>
                        </div>
                    </div>
                </template>
                <!-- 免税标志改为isTaxExempt -->
                <span v-if="isZeroTax && cartItem.isTaxExempt && usable" class="content--infoWrp--tag">
                    {{ $t('taxFree') }}
                </span>
                <span v-if="isZeroTax && !cartItem.discountType && usable && !cartItem.spendRewardEnable" class="content--infoWrp--discount">
                    {{ $t('discountType') }}
                </span>
                <!-- 不可用时显示 -->
            </div>
            <template v-if="!usable">
                <div class="btn-reselect" v-if="tasteUnusual" role="button" @click="toDetail">
                    {{ $t('reselect') }}
                </div>
            </template>
        </div>
        <!-- 备注 -->
        <Liner v-if="showLiner" class="liner" />
    </div>
</template>

<script>
import { calculateTotalPrice } from '@/utils/index.js';
import StockTag from '@/components/StockTag/StockTag.vue';
import NumberBox from '@/components/NumberBox/NumberBox.vue';
import Liner from '@/components/Liner/Liner.vue';
import { identical } from '@/utils/index.js';
import { divide100 } from '@/utils/calculate.js';
import dayjs from 'dayjs';
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
export default {
    components: { StockTag, NumberBox, Liner },
    props: {
        //是否是不可用的商品
        unavailable: {
            type: Boolean,
            default: false
        },
        cartItem: {
            type: Object,
            default: () => {}
        },
        show: {
            type: Boolean,
            default: false
        },
        needless: {
            type: [Number, String],
            default: 1
        },
        isZeroTax: {
            type: Boolean,
            default: true
        },
        showLiner: {
            type: Boolean,
            default: false
        },
        //是否展示图片
        showPic: {
            type: Boolean,
            default: true
        }
    },
    data() {
        return {
            showModifier: true,
            showNumBox: true
        };
    },
    computed: {
        cart() { return useMainStore().cart },
        integralSettings() { return useMainStore().integralSettings },
        availablePoints() { return useMainStore().availablePoints },
        isPointsSwitch() { return useMainStore().isPointsSwitch },
        lang() { return useLanguageStore().lang },
        orderMode() { return useMainStore().orderMode },
        usableCart() { return useMainStore().usableCart },
        availablePoints() { return useMainStore().availablePoints },
        modifierDTOListNameText() {
            const modifierNames = this.modifierDTOList
                .map((item) => {
                    let str = item.name;
                    if (item.price) {
                        str += `(${(item.price / 100).toFixed(2)}) `;
                    }
                    if (item.quantity > 1) {
                        str += `x ${item.quantity}`;
                    }
                    return str;
                })
                .join('/');
            // 规格名称存在，并且选择了口味加料
            return this.cartItem.specifications && this.cartItem.specifications.name && modifierNames !== '' ? `/${modifierNames} ` : modifierNames;
        },
        option() {
            return [
                {
                    text: this.$t('delete'),
                    style: {
                        backgroundColor: '#f56c6c'
                    }
                }
            ];
        },
        // 计算餐品变动后的价格
        newCartItem() {
            const data = JSON.parse(JSON.stringify(this.cartItem));
            // 获取总价格
            let sum = calculateTotalPrice(data.price, data.modifierDTOList, data.quantity);
            // 口味 + 规格的价格 * 当前数量 等于总价格
            data.totalPrice = sum;

            return data;
        },
        newPointCartItem() {
            const data = JSON.parse(JSON.stringify(this.cartItem));
            // 获取总价格
            let sum = calculateTotalPrice(0, data.modifierDTOList, data.quantity);
            // 口味 + 规格的价格 * 当前数量 等于总价格
            data.totalPrice = sum;

            return data;
        },
        //计算原有餐品价格
        originalNewCartItem() {
            const data = JSON.parse(JSON.stringify(this.cartItem));
            // 获取总价格
            let sum = calculateTotalPrice(data.priceBeforeHappyHour, data.modifierDTOList, data.quantity);
            // 口味 + 规格的价格 * 当前数量 等于总价格
            data.originalPrice = sum;
            return data;
        },
        //计算原有餐品价格
        originalNewCartItem() {
            const data = JSON.parse(JSON.stringify(this.cartItem));
            // 获取总价格
            let sum = calculateTotalPrice(data.priceBeforeHappyHour, data.modifierDTOList, data.quantity);
            // 口味 + 规格的价格 * 当前数量 等于总价格
            data.originalPrice = sum;
            return data;
        },
        newCartItemPrice() {
            const data = JSON.parse(JSON.stringify(this.cartItem));
            // 获取总价格
            let discountPrice = calculateTotalPrice(data.price, [], data.getOneOrderItemDTO?.quantity);
            let sum = calculateTotalPrice(data.price, data.modifierDTOList, data.quantity) - discountPrice;
            // 口味 + 规格的价格 * 当前数量 等于总价格
            data.totalPrice = sum;
            return data;
        },
        // 当前就餐方式与餐品是否可用
        usable() {
            // 餐品是否支持当前选择的就餐方式，并且餐品状态需要为可用
            let channelIds = this.cartItem.channelIds.includes(this.orderMode);

            // mealStatus 0->可用，1->名字有变化，2-价格有变化，3->售罄，4->渠道不可用，5->库存不足 6-> 口味加料项库存不足 7->LH时间不可用
            // 检查餐品状态是否可用
            let mealStatus = [0, 1, 2].includes(this.cartItem.mealStatus);

            // 0->可用，1->名字有变化，2-价格有变化，3->售罄，4->渠道不可用，5->库存不足
            // 检查库存是否可用
            let modifierStatus = this.cartItem.modifierDTOList.length === 0 ? true : this.cartItem.modifierDTOList.every((item) => item.modifierStatus === 0);

            if (channelIds && mealStatus && modifierStatus) {
                return true;
            }
            return false;
        },
        isRepertory() {
            if (this.cartItem.repertoryType === 2) {
                let usableSaleNum = this.cartItem.usableSaleNum - this.cartMealNum;
                return usableSaleNum <= 0;
            }
            if (this.cartItem.paymentCurrency == 2 && this.availablePoints < this.cartItem.point) {
                return true;
            }
            return false;
        },
        // 购物车中拥有的餐品数量
        cartMealNum() {
            // TODO 需要抽离封装这部分的判断
            const { menuType, mealId, specificationId } = this.cartItem;
            // 需要是同一种餐品并且菜单需要相同
            return this.usableCart.filter((v) => v.mealId === mealId && v.menuType === menuType && v.specifications.id === specificationId).reduce((pre, next) => pre + next.quantity, 0);
        },
        modifierDTOList() {
            return this.cartItem.modifierDTOList.filter((v) => v.quantity !== 0);
        },
        usableSaleNum() {
            if (this.cartItem.spendRewardEnable) {
                return 1;
            }
            if (this.cartItem.repertoryType === 1) {
                return 999999;
            }

            return this.cartItem.usableSaleNum;
        },
        isZeroTaxWithImage() {
            return this.cartItem.taxFee === 0 && this.cartItem.image;
        },
        isZeroTaxNoImage() {
            return this.cartItem.taxFee === 0 && !this.cartItem.image;
        },
        disabledState() {
            const state = {
                // 售罄
                3: this.$t('soldOutMessage'),
                4: this.$t('soldOutMessage'),
                // 库存不足
                5: this.$t('insufficientStock'),
                // 不在可售时间
                7: this.$t('unavailableSalePeriod')
            };
            return state[this.cartItem.mealStatus];
        },
        isRegular() {
            if (this.cartItem.priceStrategyType === 1 && this.cartItem.modifierDTOList.length === 0) {
                return false;
            }
            return true;
        },
        // 口味状态异常
        tasteUnusual() {
            // 0->可用，1->名字有变化，2-价格有变化，3->售罄，4->渠道不可用，5->库存不足
            let modifierStatus = this.cartItem.modifierDTOList.length == 0 ? false : this.cartItem.modifierDTOList.some((item) => item.modifierStatus !== 0);
            return modifierStatus;
        },
        showPoint() {
            return this.integralSettings.pointsEnable;
        }
    },
    methods: {
        // 点击加号触发
        divide100,
        mergeDuplicates(...args) { return useMainStore().mergeDuplicates(...args) },
        numberChange(res) {
            this.$emit('update:cartItem', this.newCartItem);
            this.$emit('numberChange', this.cartItem);
        },
        // 点击加号触发
        addClick(e) {
            let bogoNum = 0;
            this.cart.map((tar) => {
                if (tar.specificationId === this.cartItem.specificationId && !identical(tar, this.cartItem) && tar.paymentCurrency != 2) {
                    bogoNum += Math.floor(tar.quantity / 2);
                }
            });
            const realMax = this.cartItem.bogoMax - bogoNum;
            if (this.cartItem.getOneOrderItemDTO && this.cartItem.getOneOrderItemDTO.bogoSettingId && realMax && e == realMax * 2) {
                this.cartItem.realMax = realMax;
                this.$emit('showToast', this.cartItem);
            }
            this.numberChange();
        },
        // 点击减号触发
        minusClick(e) {
            if (e === 0) {
                this.deleteItem();
                return;
            }
            this.$emit('update:cartItem', this.newCartItem);
            this.$emit('minusClick', this.cartItem);
        },
        // 删除餐品事件
        deleteItem() {
            this.$emit('delete', {
                show: true,
                cartItem: this.cartItem,
                quantity: 0
            });
        },
        // 通知父组件点击了备注
        remarkBtn() {
            this.$emit('remarkBtn', this.cartItem);
        },
        toDetail() {
            if (!this.usable && !this.tasteUnusual) {
                return;
            }
            sessionStorage.setItem('query', JSON.stringify(this.cartItem));
            this.$emit('toDetail');
        },
        redeemForPts(item) {
            // 找到购物车中与当前item相同mealId的商品
            const existingItem = this.cart.find((cartItem) => cartItem.mealId === item.mealId && cartItem.paymentCurrency === 1);
            if (existingItem) {
                if (existingItem.quantity > 1) {
                    // 如果quantity > 1，减少1个数量
                    existingItem.quantity -= 1;

                    // 创建一个新的积分商品对象
                    const pointsItem = {
                        ...item,
                        quantity: 1,
                        paymentCurrency: 2,
                        addTime: dayjs().valueOf()
                    };

                    // 更新购物车
                    const newCart = [...this.cart, pointsItem];
                    this.mergeDuplicates(newCart);
                } else {
                    // 如果quantity <= 1，直接将item的paymentCurrency改为2
                    this.cart.forEach((item) => {
                        if (item.mealId === existingItem.mealId && item.price) {
                            item.paymentCurrency = 2;
                        }
                    });
                    // 更新购物车
                    this.mergeDuplicates([...this.cart]);
                }
            } else {
                // 如果没有找到相同mealId的商品，创建一个新的积分商品
                const pointsItem = {
                    ...item,
                    quantity: 1,
                    paymentCurrency: 2
                };

                // 更新购物车
                const newCart = [...this.cart, pointsItem];
                this.mergeDuplicates(newCart);
            }
            this.$emit('checkout');
        }
    },
    watch: {
        usableSaleNum: {
            handler(newVal, olVal) {
                this.showNumBox = false;
                setTimeout(() => {
                    this.showNumBox = true;
                });
            }
        },
        // 侦听对话框状态
        show: {
            handler(newVal, olVal) {
                // 对话框显示时状态为 true 这里取反
                if (!newVal) {
                    // 点击取消重新设为 1
                    this.cartItem.quantity = this.cartItem.quantity ? this.cartItem.quantity : 1;
                }
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.liWrp {
    width: inherit;
    padding: 15px 10px;
    position: relative;
    background-color: #ffffff;

    &--content {
        display: flex;
        // align-items: center;
    }

    &--remarkWrp {
        display: flex;
        align-items: center;
        box-sizing: border-box;

        &-remark {
            font-size: 13px;
            color: #666666;
            background-color: #fafafa;
            padding: 5.5px;
            border-radius: 8px;
            display: flex !important;
            align-items: center;

            .edit {
                width: 16px;
                height: 16px;
                margin-left: 5px;
            }
        }
    }
}

.content {
    &--infoWrp {
        // flex: 1;
        width: 100%;

        &-content {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
        }

        &--taste {
            font-size: 13px;
            font-weight: 500;
            color: #999999;

            .soldout {
                padding: 2px 5px;
                background-color: #ffefe7;
                color: #ff7b2f;
                border-radius: 5px;
                display: flex;
                align-items: center;
                width: max-content;

                .sold {
                    height: 12px;
                    width: 12px;
                }

                .text {
                    margin-left: 4px;
                }
            }
            .discountOff {
                padding: 1.5px 5px;
                background-color: #f55a56;
                color: #fefefe;
                border-radius: 5px;
                display: flex;
                align-items: center;
                width: max-content;
                margin: 5px;
            }
            .discountOff {
                padding: 1.5px 5px;
                background-color: #f55a56;
                color: #fefefe;
                border-radius: 5px;
                display: flex;
                align-items: center;
                width: max-content;
                margin: 5px;
            }
        }

        &--price {
            color: #666666;
            display: flex;
            justify-content: space-between;
            font-size: 14px;
            align-items: center;
            margin-bottom: 5px;
            font-size: 13px;
            font-weight: 500;

            &-points {
                display: flex;
                align-items: center;

                .money {
                    margin-right: 10px;
                }

                .pts {
                    font-size: 14px;
                    color: #ff52a1;
                    font-weight: 500;
                }

                .img {
                    width: 18px;
                    height: 18px;
                    margin-right: 5px;
                }

                &-bogo {
                    display: flex;
                    align-items: center;
                    justify-content: center;

                    .real {
                        color: #f55a56;
                        font-size: 14px;
                        font-weight: 500;
                    }

                    .total {
                        color: #666666;
                        font-size: 12px;
                        margin-left: 5px;
                        text-decoration: line-through;
                    }
                }

                &-view {
                    display: flex;
                    align-items: center;
                    justify-content: center;

                    &-redeem {
                        margin-left: 5px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        background-color: #fff1f7;
                        color: #ff52a1;
                        border-radius: 25px;
                        padding: 5.3px 10px;
                        cursor: pointer;
                    }
                    .realPrice {
                        color: #666666;
                        font-size: 12px;
                        margin-left: 5px;
                        text-decoration: line-through;
                    }
                    .realPrice {
                        color: #666666;
                        font-size: 12px;
                        margin-left: 5px;
                        text-decoration: line-through;
                    }
                }
            }
        }

        &--tag {
            // width: 26px;
            // height: 16px;
            padding: 4px 5px;
            font-size: 10px;
            text-align: center;
            color: #fff;
            background: #31c989;
            border-radius: 5px;
        }

        &--discount {
            padding: 4px 5px;
            font-size: 10px;
            text-align: center;
            color: #fc8d2c;
            background: #fff2df;
            border-radius: 5px;
            margin-left: 5px;
            border: 1px solid rgba(252, 141, 44, 0.3);
        }

        &--name {
            @include space-between;
            color: #333333;
            font-size: 16px;
            font-weight: 500;
        }

        &--priceWrp {
            @include space-between;
        }

        &--tasteUnusual {
            overflow: hidden;
            font-weight: 400;
            font-size: 13px;
            color: #666;
        }

        .btn-reselect {
            margin-top: 30px;
            float: right;
        }
    }
}

.buyOneGetOne {
    width: fit-content;
    height: 20px;
    margin: 5px 0 8px 0;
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
    width: fit-content;
    height: 20px;
    margin: 5px 0 8px 0;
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
.container {
    position: relative;

    &--image {
        border-radius: 10px;
        width: 60px;
        height: 60px;
        margin-left: 10px;
        flex-shrink: 0;
        display: block;
        object-fit: cover;
    }

    &--shadebox {
        width: 100px;
        height: 100px;
        position: absolute;
        top: 0;
        left: 0;
        z-index: 99;
        background-color: rgba(255, 255, 255, 0.5);
    }
}

.mag-btm-8 {
    margin-bottom: 4px;
}

.flex1 {
    flex: 1;
}

.no-image {
    display: flex;
    justify-content: space-between;
}

.btn-reselect {
    width: fit-content;
    height: fit-content;
    padding: 6px 10px;
    font-size: 13px;
    font-weight: 500;
    color: #ff3a3a;
    border: 1px solid #ff3a3a;
    border-radius: 32px;
    white-space: nowrap;
}

.mt-20 {
    margin-top: 10px;
}

.liner {
    position: absolute;
    width: 100%;
}
.free {
    color: #f55a56;
    font-size: 14px;
    font-weight: 500;
}
</style>
