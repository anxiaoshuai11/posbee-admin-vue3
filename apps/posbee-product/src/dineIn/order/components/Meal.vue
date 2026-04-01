<template>
    <div>
        <div class="meal" role="button" @click="onclick" :class="{ showBorder: !showBorder }">
            <div class="meal--infoWrp">
                <div class="name">
                    {{ MealInfo.name }}
                </div>
                <div class="tag-box" v-if="MealInfo.labelList && MealInfo.labelList.length">
                    <div class="tag" v-for="(item, index) in MealInfo.labelList" :key="index">{{ item }}</div>
                </div>
                <div class="reamrk">{{ MealInfo.description }}</div>

                <div class="soldOut" v-if="!sellOut">
                    <img class="img" src="@/assets/images/cart/sold.png" alt="search icon" />
                    <span>{{ $t('soldOutMessage') }}</span>
                </div>

                <div class="price">
                    ${{ numberFilter(price, '00') }}&nbsp;&nbsp;
                    <span v-if="isShowRise">{{ $t('startingFrom') }}</span>
                </div>
            </div>
            <div class="meal--imageWrp" v-if="MealInfo.image">
                <div class="meal--imageWrp--img">
                    <img :src="MealInfo.image" alt="meal" style="height: 100px" v-show="MealInfo.image" />
                </div>
            </div>
            <div class="badge" v-if="count">
                {{ count }}
            </div>
        </div>
        <Liner v-if="!showBorder" class="liner" />
    </div>
</template>

<script>
import Liner from './Liner.vue';
import { useMainStore } from '@/store';

export default {
    components: {
        Liner
    },
    props: {
        MealInfo: {
            type: Object,
            default: () => ({})
        },
        showBorder: {
            type: Boolean,
            default: false
        }
    },
    computed: {
        merchantInfo() {
            return useMainStore().merchantInfo;
        },
        cart() {
            return useMainStore().cart;
        },
        sellOut() {
            return !this.MealInfo.mealSpecificationVOList.every(({ repertoryType, usableSaleNum }) => {
                return (repertoryType === 2 && usableSaleNum <= 0) || repertoryType === 3;
            });
        },
        price() {
            if (this.MealInfo.priceStrategyType === 3) {
                const priceStrategyJson = JSON.parse(this.MealInfo.priceStrategyJson);
                const matchedItem = priceStrategyJson.availableType === 1 ? this.getDailyTime(priceStrategyJson.list) : this.getWeeklyTime(priceStrategyJson.list);
                return matchedItem ? matchedItem.price : this.MealInfo.basePrice;
            } else {
                return this.MealInfo.priceStrategyType === 1 ? this.MealInfo.basePrice : this.MealInfo.minPrice;
            }
        },
        isShowRise() {
            return this.MealInfo.mealSpecificationVOList.length > 1;
        }
    },
    watch: {
        cart(newVal) {
            this.getCount(newVal);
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
        onclick() {
            this.$emit('click');
        },
        numberFilter(value, format) {
            if (value == null) return format === '00' ? '0.00' : '0';
            return Number(value).toFixed(2);
        },
        getDailyTime(list) {
            return list.find((item) => {
                const startTime = this.setToday(item.startTime);
                const endTime = this.setToday(item.endTime);
                return this.$dayjs().isBetween(startTime, endTime);
            });
        },
        getWeeklyTime(list) {
            const week = this.$dayjs().isoWeek();
            const filterList = list.filter((item) => item.dayNum === week);
            return filterList.find((item) => {
                const startTime = this.setToday(item.startTime);
                const endTime = this.setToday(item.endTime);
                return this.$dayjs().isBetween(startTime, endTime) ? item : null;
            });
        },
        setToday(date) {
            const todayDate = this.$dayjs().startOf('day');
            return this.$dayjs(date).set('year', todayDate.year()).set('month', todayDate.month()).set('date', todayDate.date());
        },
        getCount(val) {
            let num = 0;
            val &&
                val.map((item) => {
                    if (item.mealId == this.MealInfo.id) {
                        num += item.quantity;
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
    padding: 15px 10px;
    box-sizing: border-box;
    display: flex;
    position: relative;
    cursor: pointer;
    &--imageWrp {
        width: 100px;
        position: relative;

        &--img {
            width: 100px;
            height: 100px !important;
            border-radius: 10px;
            & > img {
                width: 100%;
                height: 100px !important;
                border-radius: 10px !important;
                object-fit: cover;
            }
        }
    }

    &--infoWrp {
        flex: 1;
        margin-right: 17px;

        .name {
            font-size: 14px;
            font-weight: 500;
            color: #000000;
            margin-bottom: 5px;
            line-height: 16px;
            word-wrap: break-word;
        }
        .tag-box {
            margin-bottom: 8px;
            max-height: 72px;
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
            font-size: 14px;
            font-weight: 500;
            color: #f55a56;
            line-height: 20px;
        }

        .soldOut {
            border: 1px solid #ffb78e;
            background-color: #ffefe7;
            color: #ff7b2f;
            padding: 2px 3px;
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
    }
}
.liner {
    padding: 0 20px;
    height: 1px;
}

.badge {
    position: absolute;
    right: -5px;
    top: 8px;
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
    line-height: 17px;
    border: 1px solid #ffffff;
}
</style>
