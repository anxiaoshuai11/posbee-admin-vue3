<template>
    <div class="header">
        <div class="header--tabs">
            <div class="header--tabs-item" :class="item.active ? 'tab-active' : ''" @click="changeTab(index)" :key="index"
                v-for="(item, index) in tabsArr">
                <span>{{ item.title }}</span>
            </div>
          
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
            default: () => { }
        }
    },
    data() {
        return {
            tabsArr: []
        }
    },

    watch: {
        activeIndex: {
            handler(newVal) {
                this.changeTab(newVal)
            },
            immediate: true
        },
        tabData: {
            handler(newVal) {
                this.tabsArr = newVal.map((item, index) => {
                    item.active = false
                    if (this.activeIndex === index) {
                        item.active = true
                    }
                    return item
                })
            },
            immediate: true
        }
    },
    methods: {
        changeTab(index) {
            this.tabsArr = this.tabsArr.map((item, i) => {
                item.active = false
                if (index === i) {
                    item.active = true
                    this.$emit('change', index)
                }
                return item
            })
        }
    }
}

</script>
  
<style lang="scss" scoped>
.header {
    width: 100%;
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    overflow: auto;
    border-bottom: 1px solid #E6E6E6;
    padding-left: 2.5rem;

    &--tabs {
        display: flex;
        border: 1px solid #E6E6E6;
        border-right: none;
        border-bottom: none;
        background-color: #F7F7F7;

        &-item {
            padding: 8px 24px;
            display: flex;
            justify-content: center;
            align-content: center;
            font-size: 14px;
            color: #666;
            border-right: 1px solid #E6E6E6;

            &:hover {
                cursor: pointer;
            }
        }
    }
}

.tab-active {
    background-color: #fff;
    color: #333;
    font-weight: 700;
}

</style>
  