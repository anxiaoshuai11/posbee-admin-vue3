<template>
    <div class="tabs_container d-flex m-0 tabWrp">
        <div class="item py-20 color666 font-medium-2" v-for="(item, index) in tabs" :key="index" :class="{ active: active === index }" @click="changeActive(index)">
            {{ item.text }}
        </div>
    </div>
</template>
<script>
export default {
    name: 'Tabs',
    props: {
        tabs: {
            type: Array,
            default: () => []
        },
        activeIndex: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            active: 0
        };
    },
    watch: {
        activeIndex: {
            handler(newVal) {
                this.active = newVal;
            }
        }
    },
    created() {
        this.changeActive(this.activeIndex);
    },
    methods: {
        changeActive(index) {
            this.active = index;
            this.$emit('change', index);
            this.$emit('update:activeIndex', index);
        }
    }
};
</script>
<style scoped lang="scss">
.tabs_container {
    gap: 40px;

    .item {
        position: relative;

        //&:first-child {
        //    margin-left: 40px;
        //}

        &::before {
            content: '';
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 5px;
            background-color: #6b5aff;
            border-radius: 25px;
            transition: width 0.3s ease;
        }

        &.active {
            font-weight: bold;
            color: #1e1e1e;

            &::before {
                width: 100%;
            }
        }
    }
}
</style>
