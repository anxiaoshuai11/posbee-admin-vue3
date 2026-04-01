<template>
    <div style="position: relative">
        <div class="menu-container" ref="navWrap">
            <div class="menu-item" role="button" :class="{ active: activeKey === index }" v-for="(item, index) in tabs" :key="item.name" @click="onClick(index)">
                <div class="menu-title">{{ item.name }}</div>
                <!--        <div class="menu-time">{{item.time}}</div>-->
            </div>
        </div>
        <div class="menu-inv-bar" :style="barStyle"></div>
    </div>
</template>
<script>import { useMainStore } from '@/store'

export default {
    name: 'MenuTab',
    props: {
        value: {
            type: [Number, String],
            default: 0
        },
        tabs: {
            type: Array,
            default: () => []
        },
        menuSetting: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            barWidth: 0,
            barOffset: 0,
            activeKey: 0
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        barStyle() {
            return {
                width: `${this.barWidth}px`,
                transform: `translate3d(${this.barOffset}px,0px,0px)`
            };
        },
        isAppointment() {
            // 不在LH菜单的可售卖时间，并且店铺开启提前点餐
            return !!(!this.merchantInfo.lhtimeEnable && this.merchantInfo.orderAheadEnable);
        }
    },
    watch: {
        activeKey(newVal) {
            this.updataBar();
            this.$emit('input', newVal);
        },
        value(index) {
            this.activeKey = index;
        }
    },
    mounted() {
        this.initTabs();
    },
    methods: {
        initTabs() {
            this.updataBar();
        },
        updataBar() {
            //等待dom更新完毕后获取dom节点
            this.$nextTick(() => {
                //获取navWrap元素下的所有tab的元素
                let elemTabs;
                this.$createSelectorQuery()
                    .in(this)
                    .selectAll('.menu-item')
                    .fields(
                        {
                            rect: true, //是否返回节点布局位置信息{left,top,right,bottom}
                            size: true, //是否返回节点尺寸信息{width，height}
                            scrollOffset: true //是否返回节点滚动信息{scrollLeft,scrollTop}}
                        },
                        (result) => {
                            elemTabs = result;
                        }
                    )
                    .exec();
                //获取当前选中的元素
                const elemTab = elemTabs[this.activeKey];
                this.barWidth = elemTab?.width * 0.7 || 0;
                //计算需要移动的距离,当index > 0时进行累加
                if (this.activeKey > 0) {
                    let offset = 0;
                    for (let i = 0; i < this.activeKey; i++) {
                        offset += elemTabs[i].width;
                    }
                    this.barOffset = offset + (elemTab.width - this.barWidth) / 2;
                } else {
                    let [{ width }] = elemTabs;
                    this.barOffset = width / 2 - this.barWidth / 2;
                }
            });
        },
        onClick(index) {
            this.activeKey = index;
            this.$emit('change', index);
        }
    }
};
</script>
<style scoped lang="scss">
.menu-container {
    position: relative;
    width: inherit;
    height: 50px;
    @include flex-start;
    font-size: 16px;
}

.menu-item {
    padding: 0 10px;
    height: inherit;
    @include flex;
    flex-direction: column;
    font-weight: 600;

    .menu-title {
    }

    .menu-time {
        font-size: 10px;
        font-weight: 400;
    }
}

.active {
    color: #ff3a3a;
}

.menu-inv-bar {
    position: absolute;
    left: 0;
    bottom: 0;
    background-color: #ff3a3a;
    height: 4px;
    transition: transform 300ms ease-in-out;
    border-radius: 25px;
}
</style>
