<template>
    <div class="header">
        <div class="header--tabs">
            <div class="header--tabs-item" :class="item.active ? 'tab-active' : ''" @click="changeTab(index)" :key="index" v-for="(item, index) in tabsArr">{{ item.title }}</div>
        </div>
        <slot name="right"></slot>
    </div>
</template>

<script>
export default {
    props: {
        //默认的选中
        activeIndex: {
            type: [String, Number],
            default: 0
        },
        tabData: {
            type: Array,
            default: () => {}
        }
    },
    data() {
        return {
            tabsArr: []
        };
    },

    watch: {
        activeIndex: {
            handler(newVal) {
                this.changeTab(newVal);
            },
            immediate: true
        },
        tabData: {
            handler(newVal) {
                this.tabsArr = newVal.map((item, index) => {
                    item.active = false;
                    if (this.activeIndex === index) {
                        item.active = true;
                    }
                    return item;
                });
            },
            immediate: true
        }
    },
    methods: {
        changeTab(index) {
            this.tabsArr = this.tabsArr.map((item, i) => {
                item.active = false;
                if (index === i) {
                    item.active = true;
                    this.$emit('change', index);
                }
                return item;
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.header {
    width: 100%;
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    overflow: auto;

    &--tabs {
        display: flex;
        background-color: #f7f7f7;
        color: #666;
        &-item {
            border: 1px solid #e6e6e6;
            padding: 8px 24px;
            background-color: #fafafa;
            display: flex;
            justify-content: center;
            align-content: center;
            font-size: 14px;

            &:nth-child(n + 2) {
                border-left: none;
            }

            &:hover {
                cursor: pointer;
            }
        }
    }
}
.tab-active {
    background-color: #ffffff;
    color: #333;
    font-weight: 700;
}
</style>
