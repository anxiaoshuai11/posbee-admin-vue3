<template>
    <div class="limit-5-show" v-if="optionList.length > 0">
        <div v-for="(item, index) in optionList" :key="index">
            <div class="com">
                <div v-show="!item.isAvailable" class="mark"></div>
                <div class="com-body">
                    <div class="com--text">
                        <span>
                            {{ item.name }}
                        </span>
                        <StockTag class="stock" v-if="!item.isAvailable" :text="$t('soldOutMessage')"></StockTag>
                    </div>
                    <span class="com--price" v-if="item.price">${{ numberFilter(item.price, '00') }}</span>
                </div>
                <a
                    href="javascript:void(0);"
                    class="com--checkWrp"
                    :style="{ borderRadius: isOnlyOne ? '25px' : '5px' }"
                    :class="{ check: check(item) }"
                    role="button"
                    @click.stop="clickItem(item.id)"
                >
                    <img v-show="check(item)" class="image" src="@/assets/images/common/icon_check.svg" alt="check icon" />
                </a>
            </div>
            <Liner v-if="index + 1 < optionList.length" />
        </div>
    </div>
</template>

<script>
import { numberFilter } from '@/utils/filter';
import Liner from '@/components/Liner/Liner.vue';
import StockTag from '@/components/StockTag/StockTag.vue';
export default {
    components: {
        Liner,
        StockTag
    },
    props: {
        value: {},
        optionList: {
            type: Array,
            default: () => []
        },
        maxNum: {
            type: Number,
            default: Infinity
        },
        optionName: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            list: []
        };
    },
    computed: {
        listlength() {
            return this.list.length;
        },
        isOnlyOne() {
            return this.maxNum == 1;
        }
    },
    watch: {
        optionList: {
            handler(newVal) {
                this.list = newVal
                    .map((item) => {
                        if (item.quantity) {
                            return item.id;
                        }
                    })
                    .filter((item) => item);
            },
            immediate: true
        },
        value: {
            handler(newVal) {
                this.list = newVal;
            }
        }
    },
    methods: {
        numberFilter,
        clickItem(id) {
            if (this.list.includes(id)) {
                let newArr = this.list.filter((item) => item !== id);
                this.list = newArr;
            } else {
                if (this.isOnlyOne) {
                    this.list = [id];
                } else {
                    this.list.push(id);
                }
            }
            this.$emit('change', this.list);
        },
        check(item) {
            return this.list.includes(item.id);
        }
    }
};
</script>

<style lang="scss" scoped>
.limit-5-show {
    padding: 0 10px;
    .com {
        display: flex;
        align-items: center;
        background-color: #ffffff;
        justify-content: space-between;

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

        &--checkWrp {
            width: 20px;
            height: 20px;
            border: 2px solid #cdcdcd;
            border-radius: 5px;
            @include flex;

            .image {
                width: 16px;
                height: 16px;
            }
        }

        &-body {
            flex: 0.9;
            .com-text {
                color: #000;
                font-size: 14px;
                font-weight: 400;
                margin-bottom: 5px;
                line-height: 20px;
                display: flex;
                align-items: center;
                .stock {
                    margin-left: 10px;
                    padding: 1px 5px;
                }
            }
        }

        &--price {
            font-size: 14px;
            color: #f55a56;
        }
    }

    .check {
        background-color: #7469f4;
        border: 1px solid #7469f4;
    }
}
</style>
