<template>
    <div>
        <div v-for="(item, index) in optionList" :key="index">
            <div class="check-box">
                <div v-show="!item.isAvailable" class="mark"></div>
                <CheckBox :value="item.check" :disabled="!item.check && isMaxLangth" :isShowBox="!isRadio" @change="onChange($event, item)" @disabledClick="handleDisabledClick(item)">
                    <div class="check-unchoose">
                        <span>{{ item.name }}</span>
                        <StockTag class="stock" v-if="!item.isAvailable" :text="$t('soldOutMessage')"></StockTag>
                    </div>
                    <span class="red" v-if="item.price">(${{ numberFilter(item.price, "00") }})</span>
                </CheckBox>
            </div>
            <Liner v-if="index + 1 < optionList.length" />
        </div>
    </div>
</template>

<script>
import CheckBox from './CheckBox.vue';
import Liner from '@/components/Liner/Liner.vue';
import { numberFilter } from '@/utils/filter.js';
export default {
    name: 'CheckList',
    components: { CheckBox, Liner },
    props: {
        options: {
            type: Array,
            default: []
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
            optionList: []
        };
    },
    computed: {
        isMaxLangth() {
            return this.optionList.filter((item) => item.check).length >= this.maxNum;
        },
        isRadio() {
            return this.maxNum === 1;
        }
    },
    watch: {
        options: {
            handler(newVal) {
                this.optionList = newVal.map((item) => {
                    return { ...item, check: !!item.quantity };
                });
            },
            deep: true,
            immediate: true
        }
    },
    methods: {
        numberFilter,
        onChange(event, current) {
            current.check = event;
            const ids = this.optionList.filter((item) => item.check).map((item) => item.id);
            this.$emit('change', ids);
        },
        handleDisabledClick(current) {
            if (this.isRadio) {
                this.optionList = this.optionList.map((item) => {
                    if (item.id === current.id) {
                        item.check = true;
                    } else {
                        item.check = false;
                    }
                    return item;
                });
                this.$emit('change', [current.id]);
            } else {
                uni.showToast({
                    title: this.$t('maxSelect', { name: this.optionName, num: this.maxNum }),
                    icon: 'none'
                });
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.check-box {
    padding: 11px 0;
    box-sizing: border-box;
    position: relative;
    .red {
        color: #f55a56;
        margin-left: 5px;
    }
    .check-unchoose {
        display: flex;
        align-items: center;
        .stock {
            margin-left: 10px;
            padding: 1px 5px;
        }
    }
    .mark {
        position: absolute;
        background-color: rgba(255, 255, 255, 0.6);
        width: 100%;
        height: 100%;
    }
}
</style>
