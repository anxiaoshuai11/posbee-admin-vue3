<template>
    <div class="modifier-add" v-if="checkList.length > 0">
        <div v-for="(item, index) in checkList" :key="item.modifierId">
            <div class="numBox">
                <div v-show="!item.isAvailable" class="mark"></div>
                <div class="numBox--textWrp">
                    <div class="title-box">
                        <span class="text">
                            {{ item.name }}
                        </span>
                        <StockTag class="stock" v-if="!item.isAvailable" :text="$t('soldOutMessage')"></StockTag>
                    </div>
                    <span class="price" v-if="item.price !== 0">
                        <span class="money">${{ numberFilter(item.price) }}</span>
                    </span>
                </div>
                <NumberBox v-model:initNum="item.quantity" :forbidAdd="!item.isAvailable ? true : forbidAdd" :forbidDel="!item.isAvailable"></NumberBox>
            </div>
            <Liner v-if="index + 1 < checkList.length" />
        </div>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter';
import NumberBox from './NumberBox.vue';
import Liner from '@/components/Liner/Liner.vue';
import StockTag from '@/components/StockTag/StockTag.vue';
export default {
    components: {
        NumberBox,
        Liner,
        StockTag
    },
    props: {
        list: {
            type: Array,
            default: () => []
        },
        maxNum: {
            type: Number,
            default: Infinity
        },
        minNum: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            num: 0,
            checkList: []
        };
    },
    computed: {
        total() {
            return this.checkList.reduce((prc, cur) => {
                return prc + cur.quantity;
            }, 0);
        },
        forbidAdd() {
            const maxNum = this.maxNum ?? Infinity;
            return this.total >= maxNum;
        }
    },
    methods: {
        numberFilter
    },
    watch: {
        checkList: {
            handler(newVal, oldVal) {
                this.$emit('change', newVal);
            },
            deep: true
        },
        list: {
            handler(newVal) {
                const checkList = newVal.map((v) => {
                    const { id, name, price, quantity, isAvailable } = v;
                    let data = {
                        modifierId: id,
                        name,
                        isAvailable,
                        price: +price,
                        quantity: quantity || 0
                    };
                    return data;
                });
                this.checkList = checkList;
            },
            immediate: true
        }
    }
};
</script>

<style lang="scss" scoped>
.modifier-add {
    padding: 0 10px;
    .numBox {
        display: flex;
        justify-content: space-between;
        align-items: center;
        position: relative;
        .mark {
            position: absolute;
            background-color: rgba(255, 255, 255, 0.6);
            width: 100%;
            height: 100%;
        }

        &:last-child {
            margin-bottom: 0;
        }

        &--textWrp {
            display: flex;
            flex-direction: column;
            .title-box {
                display: flex;
                align-items: center;
                .stock {
                    margin-left: 10px;
                    padding: 1px 5px;
                }
            }
            .text {
                font-size: 14px;
                font-weight: 400;
                color: #000;
                line-height: 20px;
            }

            .price {
                margin-top: 5px;
                font-size: 14px;
                color: #f55a56;
            }
        }
    }
}
</style>
