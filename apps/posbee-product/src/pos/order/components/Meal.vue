<template>
    <div>
        <div class="meal" role="button" @click.stop="onclick" :class="{ showBorder: !showBorder }">
            <div class="meal--infoWrp">
                <div class="name">
                    {{ MealInfo.name || MealInfo.mealName }}
                </div>
                <div class="tag-box" v-if="MealInfo.labelList && MealInfo.labelList.length">
                    <div class="tag" v-for="(item, index) in MealInfo.labelList" :key="index">{{ item }}</div>
                </div>
                <div class="reamrk" v-if="MealInfo.description">{{ MealInfo.description }}</div>

                <div class="soldOut" v-if="!sellOut">
                    <img class="img" src="@/assets/images/cart/sold.png" alt="search icon" />
                    <span>{{ $t('soldOutMessage') }}</span>
                </div>
                <div :class="lang === 'es' ? 'esBuyOneGetOne' : 'buyOneGetOne'" v-if="MealInfo.isBOGO">
                    {{ $t('buyOneGetOne') }}
                </div>
                <div class="discountOff" v-if="MealInfo.happyHourDiscountRate">
                    {{ $t('discountOff', { discount: MealInfo.happyHourDiscountRate + '%' }) }}
                </div>
                <div class="price" :class="{ points: isPoints }">
                    <div>
                        ${{ numberFilter(price, "00") }}&nbsp;&nbsp;
                        <span v-if="isShowRise">{{ $t('startingFrom') }}</span>
                    </div>
                    <div class="realPrice" v-if="MealInfo.happyHourDiscountRate">
                        ${{ numberFilter(minPriceBeforeHappyHour, "00") }}&nbsp;&nbsp;
                        <span v-if="isShowRise">{{ $t('startingFrom') }}</span>
                    </div>
                    <div class="gift" v-if="isPoints">
                        <img src="@/assets/images/order/gifts.svg" alt="gift" />
                        <div class="pts">
                            <span>{{ minPoints }}</span>
                            <span style="margin-left: 3px">{{ $t('pts', { needDouble: minPoints != 1 ? 's' : '' }) }}</span>
                            <span v-if="pointsCount > 1">+</span>
                        </div>
                    </div>
                </div>
                <div class="ptsAvailable" v-if="MealInfo.isPtm && !isLogin && !MealInfo.isBOGO">
                    {{ $t('ptsAvailable') }}
                </div>
            </div>
            <div class="meal--imageWrp" v-if="MealInfo.image">
                <!-- <ProductImage width="72px" height="72px" unavailableText="售磬" :src="MealInfo.image"></ProductImage> -->
                <div class="meal--imageWrp--img">
                    <img class="meal--imageWrp--img" :src="MealInfo.image" alt="meal" style="height: 100px" v-show="MealInfo.image" />
                </div>
                <!-- <u-badge class="badge" numberType="overflow" :value="count" bgColor="blue"></u-badge> -->

                <!-- <div class="meal--imageWrp--shadebox" v-if="!sellOut"></div> -->
            </div>
            <div class="badge" v-if="count && !notNeedCount">
                {{ count }}
            </div>
        </div>
        <Liner v-if="!showBorder" class="liner" />
    </div>
</template>

<script>
import Liner from './Liner.vue';
import { useMainStore } from '@/store'
import { useLanguageStore } from '@/store/language'
export default {
    components: {
        Liner
    },
    props: {
        MealInfo: {
            type: Object,
            default: () => {}
        },
        showBorder: {
            type: Boolean,
            default: false
        },
        notNeedCount: {
            type: Boolean,
            default: false
        },
        type: {
            type: String,
            default: ''
        }
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        cart() { return useMainStore().cart },
        isLogin() { return useMainStore().isLogin },
        lang() { return useLanguageStore().lang },
        sellOut() {
            return !this.MealInfo.mealSpecificationVOList.every(({ repertoryType, usableSaleNum }) => {
                return (repertoryType === 2 && usableSaleNum <= 0) || repertoryType === 3;
            });
        },
        price() {
            // 1:单规格价格 2:多规格价格 3:指定时间价格
            if (this.MealInfo.priceStrategyType === 3) {
                // 如果是指定时间价格
                const priceStrategyJson = JSON.parse(this.MealInfo.priceStrategyJson);
                // 查找匹配的时间范围
                // availableType: 1 表示按天，2 表示按周
                const matchedItem = priceStrategyJson.availableType === 1 ? this.getDailyTime(priceStrategyJson.list) : this.getWeeklyTime(priceStrategyJson.list);
                // 如果找到匹配的时间范围，返回相应的价格；否则返回基础价格
                return matchedItem ? matchedItem.price : this.MealInfo.basePrice;
            } else {
                // 如果是单规格或多规格价格
                return this.MealInfo.priceStrategyType === 1 ? this.MealInfo.basePrice : this.MealInfo.minPrice;
            }
        },
        minPriceBeforeHappyHour() {
            // 1:单规格价格 2:多规格价格 3:指定时间价格
            if (this.MealInfo.priceStrategyType === 3) {
                // 如果是指定时间价格
                const priceStrategyJson = JSON.parse(this.MealInfo.priceStrategyJson);
                // 查找匹配的时间范围
                // availableType: 1 表示按天，2 表示按周
                const matchedItem = priceStrategyJson.availableType === 1 ? this.getDailyTime(priceStrategyJson.list) : this.getWeeklyTime(priceStrategyJson.list);
                // 如果找到匹配的时间范围，返回相应的价格；否则返回基础价格
                return matchedItem ? matchedItem.price : this.MealInfo.basePrice;
            } else {
                // 如果是单规格或多规格价格
                return this.MealInfo.priceStrategyType === 1 ? this.MealInfo.basePrice : this.MealInfo.minPriceBeforeHappyHour;
            }
        },
        // 是否在价格后面显示起
        isShowRise() {
            // 需要规格数量大于1
            return this.MealInfo.mealSpecificationVOList.length > 1;
        },
        //是否积分换餐
        isPoints() {
            return this.MealInfo.isBogo ? false : this.type === 'points';
        },
        //最少积分数
        minPoints() {
            return Math.min(...this.MealInfo.mealSpecificationVOList.map((item) => item.point).filter((point) => point !== null && point !== undefined));
        },
        //积分兑换餐品规格数
        pointsCount() {
            return this.MealInfo.mealSpecificationVOList.filter((item) => item.point !== null && item.point !== undefined).length;
        }
    },
    watch: {
        cart: {
            handler(newVal, oldVal) {
                this.getCount(newVal);
            },
            deep: true
        }
    },
    data() {
        return {
            count: 0
        };
    },
    mounted() {
        this.getCount(this.cart);
    },
    methods: {
        numberFilter(...args) {
            return this.$numberFilter(...args);
        },
        onclick() {
            this.$emit('click');
        },
        // 获取每日时间
        getDailyTime(list) {
            return list.find((item) => {
                // 将 startTime 和 endTime 的日期部分修改为今天
                const startTime = this.setToday(item.startTime);
                const endTime = this.setToday(item.endTime);
                // 判断当前时间是否在范围内
                return this.$dayjs().isBetween(startTime, endTime);
            });
        },
        //  获取每周时间
        getWeeklyTime(list) {
            // 获取当前星期
            const week = this.$dayjs().isoWeek();
            //  过滤出当前星期的日期列表
            const filterList = list.filter((item) => item.dayNum === week);
            // 找到符合当前时间范围的日期
            return filterList.find((item) => {
                // 将 startTime 和 endTime 的日期部分修改为今天
                const startTime = this.setToday(item.startTime);
                const endTime = this.setToday(item.endTime);
                // 判断当前时间是否在范围内
                return this.$dayjs().isBetween(startTime, endTime) ? item : null;
            });
        },
        // 将日期部分修改为今天，保留时分秒部分
        setToday(date) {
            const todayDate = this.$dayjs().startOf('day');
            return this.$dayjs(date).set('year', todayDate.year()).set('month', todayDate.month()).set('date', todayDate.date());
        },
        getCount(val) {
            let num = 0;
            val && val.map((item) => {
                    if (item.mealId == this.MealInfo.id) {
                        let modifierStatus = item.modifierDTOList.length == 0 ? false : item.modifierDTOList.some((item) => item.modifierStatus !== 0);
                        if (!((item.repertoryType === 2 && item.usableSaleNum <= 0) || item.repertoryType === 3) && !modifierStatus) {
                            num += item.quantity;
                        }
                    }
                });
            this.count = num;
        }
    }
};
</script>

<style lang="scss" scoped>
.meal {
    width: inherit;
    padding: 15px 0px;
    box-sizing: border-box;
    display: flex;
    position: relative;

    &--imageWrp {
        width: 100px;
        position: relative;
        // background-color: #f0f0f0;

        &--img {
            width: 100px;
            height: 100px !important;
            border-radius: 10px;

            & > image {
                width: 100%;
                height: 100px !important;
                border-radius: 10px !important;
            }
        }

        &--shadebox {
            width: 100%;
            height: 100%;
            position: absolute;
            top: 0;
            left: 0;
            z-index: 99;
            border-radius: 2px;
            background-color: rgba(126, 126, 126, 0.5);
        }
    }

    &--infoWrp {
        flex: 1;
        margin-right: 17px;

        .name {
            font-size: 16px;
            font-weight: 500;
            color: #000000;
            margin-bottom: 5px;
            line-height: 16px;

            word-wrap: break-word;
        }

        .tag-box {
            margin-bottom: 8px;
            max-height: 71.5px;
            display: flex;
            flex-wrap: wrap;

            overflow-y: scroll;
            font-size: 11px;
            color: #666666;

            .tag {
                padding: 2px 5px;
                background-color: #f3f3f3;
                border-radius: 4px;
                font-size: 11px;
                margin: 0 4px 4px 0;
            }
        }

        .reamrk {
            margin-bottom: 8px;
            font-weight: 500;
            font-size: 12px;
            line-height: 17px;
            color: #999999;
            overflow: hidden;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
        }

        .price {
            font-size: 16px;
            font-weight: 500;
            color: #f55a56;
            line-height: 19.6px;
            display: flex;

            .realPrice {
                color: #666666;

                margin-left: 5px;
                text-decoration: line-through;
            }

            // font-family: San Francisco Text;
            // @include inter;
        }

        .points {
            font-size: 12px;
            color: #666666;
            line-height: 16.8px;
            font-weight: 500;

            .gift {
                display: flex;
                align-items: center;

                img {
                    width: 18px;
                    height: 18px;
                    margin: 0 5px 0 10px;
                }

                .pts {
                    font-size: 16px;
                    color: #ff52a1;
                }
            }
        }

        .soldOut {
            border: 0.5px solid #ffb78e;
            background-color: #ffefe7;
            color: #ff7b2f;
            padding: 2px 2.5px;
            width: max-content;
            display: flex;
            align-items: center;
            border-radius: 5px;
            margin-bottom: 8px;

            .img {
                width: 12px;
                height: 12px;
                margin-right: 2px;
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
            margin: 5px 0;
        }
    }
}

.liner {
    height: 1px;
    width: 100%;
}

.badge {
    position: absolute;
    right: -5px;
    top: 7.5px;
    width: 18px;
    height: 18px;
    border-radius: 25px;
    background-color: #f55a56;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #ffffff;
    font-weight: 500;
    font-size: 12px;
    line-height: 16.8px;
    border: 0.5px solid #ffffff;
}

.background {
    background-color: #efeff2;
}

.ptsAvailable {
    margin: 5px 0 8px 0;
    padding: 3px 7px;
    background-color: #ff52a1;
    border-radius: 5px;
    width: fit-content;
    color: #ffffff;
    font-size: 14px;
    font-weight: 500;
    box-sizing: border-box;
}

.esBuyOneGetOne {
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

.buyOneGetOne {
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
</style>
