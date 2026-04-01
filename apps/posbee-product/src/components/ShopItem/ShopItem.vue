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
                            <a href="javascript:void(0);" aria-label="meal">
                                <span class="cartTitle">{{ cartItem.name }}</span>
                            </a>
                        </div>
                        <div class="content--infoWrp--tasteUnusual" v-if="tasteUnusual">{{ $t('soldOutPleaseReSelec') }}</div>
                        <div class="content--infoWrp--taste mag-btm-8" v-if="isRegular">
                            <span class="u-line-2" v-if="!tasteUnusual && cartItem.specifications">
                                {{ $t(cartItem.specifications.name) }}
                                <span>{{ modifierDTOListNameText }}</span>
                            </span>
                            <div class="soldout" @click="toDetail" v-if="!usable && disabledState">
                                <img class="sold" src="@/assets/images/cart/sold.png" />
                                <span class="text">{{ disabledState }}</span>
                            </div>
                        </div>
                        <template v-if="usable">
                            <a href="javascript:void(0);" aria-label="remark" tabindex="0" class="liWrp--remarkWrp mag-btm-8" v-if="!unavailable && needless" role="button" @click.stop="remarkBtn">
                                <div class="liWrp--remarkWrp-remark u-line-2">
                                    <div>{{ cartItem.note ? cartItem.note : $t('clickToAddRemarks') }}</div>
                                    <img class="edit" src="@/assets/images/cart/edit.png" />
                                </div>
                            </a>
                        </template>
                    </div>
                    <!-- <div class="container--shadebox" v-if="cartItem.image && !usable"></div> -->
                    <img class="container--image" :src="cartItem.image" v-if="cartItem.image && showPic" alt="" />
                </div>

                <!-- 可用时显示 -->
                <template v-if="usable">
                    <div class="content--infoWrp--price">
                        <div>$ {{ numberFilter(cartItem.totalPrice, '00') }}</div>
                        <div class="content--infoWrp--priceWrp">
                            <div>
                                <!-- <div v-if="isZeroTax && isZeroTaxWithImage" class="content--infoWrp--tag">
                                    {{ $t('taxFree') }}
                                </div> -->
                                <!-- <div v-if="!cartItem.image" class="content--infoWrp--price">
                                    $
                                    {{ numberFilter(cartItem.totalPrice, '00') }}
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
                <span v-if="isZeroTax && cartItem.taxFee === 0 && usable" class="content--infoWrp--tag">
                    {{ $t('taxFree') }}
                </span>
                <span v-if="isZeroTax && !cartItem.discountType && usable" class="content--infoWrp--discount">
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
import { useMainStore } from '@/store';
import StockTag from '@/components/StockTag/StockTag.vue';
import NumberBox from '@/components/NumberBox/NumberBox.vue';
import Liner from '@/components/Liner/Liner.vue';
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
        cart() { return useMainStore().cart; },
        orderMode() { return useMainStore().orderMode; },
        usableCart() { return useMainStore().usableCart; },
        modifierDTOListNameText() {
            const modifierNames = this.modifierDTOList
                .map((item) => {
                    let str = item.name;
                    if (item.price) {
                        str += `($${(item.price / 100).toFixed(2)}) `;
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
        // 当前就餐方式与餐品是否可用
        usable() {
            // 餐品是否支持当前选择的就餐方式，并且餐品状态需要为可用
            let channelIds = this.cartItem.channelIds.includes(this.orderMode);

            // mealStatus 0->可用，1->名字有变化，2-价格有变化，3->售罄，4->渠道不可用，5->库存不足 6-> 口味加料项库存不足 7->LH时间不可用
            // 检查餐品状态是否可用
            let mealStatus = [0, 1, 2].includes(this.cartItem.mealStatus);

            // 0->可用，1->名字有变化，2-价格有变化，3->售罄，4->渠道不可用，5->库存不足
            // 检查库存是否可用
            let modifierStatus = this.cartItem.modifierDTOList.length === 0 ? true : this.cartItem.modifierDTOList.every((item) => item.modifierStatus === 0 || item.modifierStatus === 1);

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
            let modifierStatus = this.cartItem.modifierDTOList.length == 0 ? false : this.cartItem.modifierDTOList.some((item) => item.modifierStatus !== 0 && item.modifierStatus !== 1);
            return modifierStatus;
        }
    },
    methods: {
        // 点击加号触发
        numberChange(res) {
            this.$emit('update:cartItem', this.newCartItem);
            this.$emit('numberChange', this.cartItem);
        },
        // 点击加号触发
        addClick(e) {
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
            font-size: 12px;
            color: #666666;
            background-color: #fafafa;
            padding: 6px;
            border-radius: 8px;
            display: flex !important;
            align-items: center;
            .edit {
                width: 14px;
                height: 14px;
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
        }

        &--price {
            color: #ff3a3a;
            display: flex;
            justify-content: space-between;
            font-size: 14px;
            font-weight: 800;
            align-items: center;
            margin-bottom: 5px;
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
            font-size: 14px;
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

.container {
    position: relative;

    &--image {
        border-radius: 10px;
        width: 60px;
        height: 60px;
        margin-left: 10px;
        display: flex;
        align-items: center;
        justify-content: center;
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
</style>
