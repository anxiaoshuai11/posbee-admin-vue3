<template>
    <div>
        <b-row class="m-0 tabWrp px-sm-0" :class="removePaddingXClass">
            <b-col :lg="$slots.right ? '8' : '12'" :md="$slots.right ? '9' : 12" sm="12" class="d-flex h-100 pr-0 pl-xs-0" :class="removePaddingXClass">
                <div
                    ref="tab"
                    class="tab mx-8 px-20 px-xs-12 px-md-12 px-sm-8 cursor-pointer user-select-none color666 font-medium-2"
                    :class="{ 'tab-disabled': disabled.includes(i) }"
                    @click="!disabled.includes(i) && tabChange(i)"
                    v-for="(item, i) in tabArr"
                    :key="i"
                >
                    <span :class="[item.active ? 'tab-active' : '', disabled.includes(i) ? 'tab-disabled-text' : '']">{{ item.text }}</span>
                    <div class="line-active" :style="`width: ${item.width}px;`" v-if="item.active"></div>
                </div>
            </b-col>
            <b-col v-if="$slots.right" lg="4" md="3" sm="0" class="pc-show d-flex justify-content-end mt-md-20 flex-nowrap align-items-md-end pl-0" :class="removePaddingXClass">
                <slot name="right"></slot>
            </b-col>
        </b-row>
        <div class="mobile-slot-box">
            <slot name="right"></slot>
        </div>
    </div>
</template>

<script>
import { mapGetters } from 'vuex';
export default {
    props: {
        tabArr: {
            type: Array,
            default: () => []
        },
        //默认选中的索引
        activeIndex: {
            type: [String, Number],
            default: 0
        },
        //去除tab两侧的padding
        removePaddingX: {
            type: Boolean,
            default: false
        },
        // 禁用的tab索引数组
        disabled: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {};
    },
    computed: {
        ...mapGetters('app', ['currentBreakPoint']),
        removePaddingXClass() {
            return this.removePaddingX ? 'px-0' : '';
        }
    },
    watch: {
        activeIndex(newVal) {
            this.$nextTick(() => {
                this.tabChange(newVal);
            });
        }
    },
    mounted() {
        this.$nextTick(() => {
            let nodeArr = this.$refs['tab'];
            if (nodeArr) {
                let arr = this.tabArr.map((item, index) => {
                    item.width = nodeArr[index].offsetWidth;
                    return item;
                });
                this.$emit('update:tabArr', arr);
                this.tabChange(this.activeIndex);
            }
        });
    },
    methods: {
        tabChange(i) {
            this.$emit(
                'update:tabArr',
                this.tabArr.map((item, index) => {
                    item.active = index === i;
                    return item;
                })
            );
            this.$emit('update:activeIndex', i);
        }
    }
};
</script>

<style lang="scss" scoped>
.tabWrp {
    width: inherit;
    height: 52px;
    border-bottom: 1px solid #e6e6e6;
    box-sizing: border-box;
    padding-left: 18px;
    padding-right: 18px;
    overflow-x: auto;
    overflow-y: hidden;
}

.tab {
    height: 100%;
    text-align: center;
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
}

.tab-active {
    color: #695aff;
}

.line-active {
    height: 2px;
    background-color: #695aff;
    position: absolute;
    bottom: 0;
    left: 0;
}

.mobile-slot-box {
    display: none;
}
.pc-show {
    display: block;
}

.tab-disabled {
    cursor: not-allowed;
    opacity: 0.6;
}

.tab-disabled-text {
    color: #999;
}

@media screen and (max-width: 750px) {
    .tabWrp {
        padding-left: 0;
        padding-right: 0;
    }
    .mobile-slot-box {
        display: block;
        padding: 20px 10px;
        border-bottom: 1px solid #ebebeb;
    }
    .pc-show {
        display: none;
    }
}
</style>
