<template>
    <div class="limit-5-show" v-if="optionList.length > 0">
        <div v-for="(item, index) in optionList" :key="index">
            <div class="com">
                <div v-show="!item.isAvailable" class="mark"></div>
                <div class="com-body">
                    <div class="com--text">
                        <span class="">
                            {{ item.name }}
                        </span>
                        <StockTag class="stock" v-if="!item.isAvailable" :text="$t('soldOutMessage')"></StockTag>
                    </div>
                    <span class="com--price" v-if="item.price">${{ numberFilter(item.price, "00") }}</span>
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
import Liner from '@/components/Liner/Liner.vue';
import StockTag from '@/components/StockTag/StockTag.vue';
export default {
    components: {
        Liner,
        StockTag
    },
    model: {
        prop: 'value',
        event: 'changeValue'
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
        // 选中的口味长度
        listlength() {
            return this.list.length;
        },
        //口味是否就一个
        isOnlyOne() {
            return this.maxNum == 1;
        }
    },
    watch: {
        // 传递的渲染数据如果已经有选中的就直接添加进选中列表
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
        // 侦听传递的value，并初始化
        value: {
            handler(newVal) {
                this.list = newVal;
            }
        }
    },
    methods: {
        clickItem(id) {
            // 多选逻辑
            if (this.list.includes(id)) {
                let newArr = this.list.filter((item) => item !== id); // 数组中已存在该值，从数组中移除
                this.list = newArr;
            } else {
                // 如果超过最大数量提示用户到达最大数量了,不进行添加
                if (this.isOnlyOne) {
                    this.list = [id];
                } else {
                    this.list.push(id); // 数组中不存在该值，添加到数组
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
            border: 1.5px solid #cdcdcd;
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
        border: 0.5px solid #7469f4;
    }
}
</style>
