<template>
    <div class="tabs" :class="{ disabled: isDisabled }">
        <div class="tab" :class="{ active: activeIndex == index }" v-for="(item, index) in tabs" :key="index" @click="switchTab(item, index)">{{ item.label }}</div>
    </div>
</template>
<script>
export default {
    props: {
        tabs: {
            type: Array,
            default: []
        },
        currentIndex: {
            type: Number,
            default: 0
        },
        isDisabled: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            activeIndex: 0
        };
    },
    watch: {
        currentIndex: {
            handler(newVal) {
                this.activeIndex = newVal;
            }
        }
    },
    methods: {
        switchTab(item, index) {
            this.activeIndex = index;
            this.$emit('switchTab', item);
        }
    }
};
</script>
<style lang="scss" scoped>
.tabs {
    display: flex;
    border: 1px #7367f0 solid;
    border-radius: 5px;
    width: fit-content;
    .tab {
        padding: 10px 20px;
        color: #7367f0;
        border-right: 1px #7367f0 solid;
        cursor: pointer;
        &:nth-last-child(1) {
            border: none;
        }
        &.active {
            color: #fff;
            background-color: #7367f0;
        }
    }
}
.tabs.disabled {
    pointer-events: none; /* 禁止所有鼠标事件 */
    opacity: 0.6; /* 看起来灰掉 */
    cursor: not-allowed; /* 鼠标变禁止状态 */
}
</style>
