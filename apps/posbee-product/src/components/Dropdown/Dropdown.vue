<template>
    <div class="container" v-show="visible">
        <div class="container-mask" @click.stop="visible = false"></div>
        <div class="optionWrp" :style="optionWrpStyle">
            <div class="scroll-view-y" style="overflow-y: auto;">
                <div class="content">
                    <div class="content--item" role="button" :class="item.active ? 'active' : ''" @click.stop="timeChange(index)" v-for="(item, index) in optionArr" :key="index">
                        {{ item.text }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        option: {
            type: Array,
            default: () => {}
        },
        //默认选中的下标
        activeIndex: {
            type: [String, Number],
            default: 0
        },
        styles: {
            type: [String, Object],
            default: ''
        },
        value: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            visible: false,
            optionArr: []
        };
    },
    computed: {
        optionWrpStyle() {
            return this.styles;
        }
    },
    watch: {
        option: {
            handler(newVal) {
                if (newVal && newVal.length) {
                    this.optionArr = newVal.map((item, i) => {
                        item.active = false;
                        if (this.activeIndex === i) {
                            item.active = true;
                        }
                        return item;
                    });
                }
            },
            immediate: true
        },
        visible(newVal) {
            this.$emit('input', newVal);
        },
        value(newVal) {
            this.visible = newVal;
        }
    },
    methods: {
        timeChange(index) {
            this.optionArr = this.optionArr.map((item, i) => {
                item.active = false;
                if (i === index) {
                    item.active = true;
                    this.$emit('change', item);
                }
                return item;
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.container {
    width: 100%;
    position: absolute;
    top: 0;
    right: 0;
    &-mask {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 4;
    }
}

.optionWrp {
    width: 100%;
    height: 50vh;
    position: absolute;
    top: 28px;
    left: 0;
    background-color: #ffffff;
    z-index: 10;
    border-radius: 6px;
    border: 1px solid #e6e6e6;
    &--scroll {
        width: 100%;
        height: 100%;
    }
    .content {
        width: 100%;
        padding: 10px 0;
        box-sizing: border-box;
        &--item {
            width: 100%;
            height: 40px;
            font-size: 15px;
            display: flex;
            align-items: center;
            padding: 0 10px;
            box-sizing: border-box;
        }
        .active {
            background-color: #ff3a3a;
            color: #ffffff;
        }
    }
}
</style>
