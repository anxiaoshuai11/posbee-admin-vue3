<template>
    <div class="menu-container">
        <div class="menu-header">
            <div class="merchantName">{{ merchantInfo && merchantInfo.merchantDetail.merchantName }}</div>
            <div class="remark">we offer cash and card price Cash/Credit</div>
        </div>
        <div class="menu-content" v-if="menuList.length > 0">
            <!-- 菜单切换tab -->
            <div class="menu-tabs">
                <div class="menu-tabs-container">
                    <div v-for="(menu, idx) in menuList" :key="menu.menuId" :class="['menu-tab', { active: idx === activeMenuIdx }]" @click="activeMenuIdx = idx">
                        {{ menu.menuName }}
                    </div>
                </div>
            </div>
            <!-- 菜单内容 -->
            <div class="menu-groups">
                <div v-for="(group, gIdx) in menuList[activeMenuIdx].groupList" :key="group.groupId" class="menu-group">
                    <div class="group-title" @click="toggleGroup(gIdx)">
                        {{ group.groupName }}
                        <span class="arrow-icon" :class="{ collapsed: !groupCollapse[gIdx] }">
                            <svg width="36" height="36" viewBox="0 0 1024 1024">
                                <path
                                    d="M512 672c-8.2 0-16.4-3.1-22.6-9.4L246.6 419.8c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L512 594.7l220.1-220.2c12.5-12.5 32.8-12.5 45.3 0s12.5 32.8 0 45.3L534.6 662.6c-6.2 6.3-14.4 9.4-22.6 9.4z"
                                    fill="#333333"
                                />
                            </svg>
                        </span>
                    </div>
                    <transition name="collapse">
                        <div v-show="groupCollapse[gIdx]" class="group-content">
                            <div v-for="(meal, index) in group.mealList" :key="meal.mealId" class="meal-item">
                                <div class="meal-name">{{ meal.mealName }}</div>
                                <div v-for="spec in meal.specList" :key="spec.specId" class="meal-spec">
                                    <span v-if="meal.specList.length > 1" style="margin-right: 15px">{{ spec.specName }}</span>
                                    <span>Card:</span>
                                    <b style="margin-left: 5px">${{ (spec.card / 100).toFixed(2) }}</b>
                                    <span style="margin-left: 15px">Cash:</span>
                                    <b style="margin-left: 5px">${{ (spec.cash / 100).toFixed(2) }}</b>
                                </div>

                                <div v-if="group.mealList.length - 1 != index" class="dashed-line"></div>
                            </div>
                        </div>
                    </transition>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import Liner from '@/components/Liner/Liner.vue';
import { get_menu_list } from '@/api/modules/menu';
import { useMainStore } from '@/store'
export default {
    name: 'Menu',
    components: {
        Liner
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo }
    },
    data() {
        return {
            activeMenuIdx: 0, // 当前选中的菜单tab
            menuList: [],
            groupCollapse: [] // 记录每个分组是否展开
        };
    },
    watch: {
        activeMenuIdx() {
            this.initGroupCollapse();
        },
        merchantInfo: {
            handler(val) {
                if (val) {
                    this.getMenuList();
                }
            },
            deep: true,
            immediate: true
        }
    },
    created() {},
    mounted() {
        this.onWindowResize();
        window.addEventListener('resize', this.onWindowResize);
    },
    beforeUnmount() {
        window.removeEventListener('resize', this.onWindowResize);
    },
    methods: {
        initGroupCollapse() {
            this.groupCollapse = (this.menuList.length > 0 && this.menuList[this.activeMenuIdx]?.groupList.map(() => true)) || [];
        },
        toggleGroup(idx) {
            this.$set(this.groupCollapse, idx, !this.groupCollapse[idx]);
        },
        getMenuList() {
            get_menu_list({
                merchantId: this.merchantInfo.merchantDetail.merchantId
            }).then((res) => {
                this.menuList = res.data.menuList;
                this.initGroupCollapse();
            });
        },
        onWindowResize() {
            // 这里写你需要在窗口变化时执行的逻辑
            const el = document.querySelector('.uni-app--maxwidth');
            if (el) {
                el.style.maxWidth = 'inherit';
            }
        }
    }
};
</script>
<style lang="scss" scoped>
.menu-container {
    width: 100%;
    height: 100vh;
    overflow: auto;
    display: flex;
    flex-direction: column;
    background-image: url('@/assets/images/order/menu-bg.png');
    background-size: 100% auto;
    background-repeat: no-repeat;
    background-position: center;
    .menu-header {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 0 10px;
        height: 240px;
        min-height: 240px;
        background-image: url('@/assets/images/order/menu-bg-new.svg');

        background-repeat: no-repeat;
        background-position: center;
        .merchantName {
            font-size: 32px;
            font-weight: bold;
            color: #ffffff;
            text-align: center;
            width: 100%;
            max-width: 900px;
            margin: 0 auto;
            display: -webkit-box;
            -webkit-line-clamp: 3; /* 限制最多显示3行 */
            -webkit-box-orient: vertical;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .remark {
            font-size: 21px;
            color: #ffffff;
            margin-top: 10px;
            font-size: 500;
            text-align: center;
        }
    }
    .menu-content {
        width: 100%;

        margin: 0 auto;
        flex: 1;

        padding: 20px 0;
        .menu-tabs {
            display: flex;
            border-radius: 8px;
            margin: 0 auto;
            overflow-x: auto; // 横向滚动
            overflow-y: hidden; // 隐藏纵向滚动
            max-width: 900px !important;
            scrollbar-width: thin; // 火狐自定义滚动条宽度
            scrollbar-color: #ccc #f5f5f5; // 火狐自定义滚动条颜色
            &::-webkit-scrollbar {
                height: 8px; // 滚动条高度
            }
            &::-webkit-scrollbar-thumb {
                background: #ccc;
                border-radius: 4px;
            }
            &::-webkit-scrollbar-track {
                background: #f5f5f5;
                border-radius: 4px;
            }
            .menu-tabs-container {
                display: inline-flex; // 让内容宽度自适应撑开
                min-width: fit-content;
                margin: 15px 20px 15px 10px;
            }
            .menu-tab {
                padding: 10.5px 12px;
                margin-right: 10px;
                border-radius: 10px;
                cursor: pointer;
                color: #333;
                display: inline-flex; // 让宽度自适应内容
                justify-content: center;
                align-items: center;
                font-weight: bold;
                white-space: nowrap; // 防止换行
                &.active {
                    background: #ece6ff;
                    color: #7c4dff;
                    font-weight: bold;
                    border: 1px solid #7c4dff;
                }
            }
        }
        .menu-groups {
            margin: 0 10px;
            max-width: 900px !important;
            margin: 0 auto;
            .menu-group {
                margin-bottom: 24px;
                .group-title {
                    font-size: 20px;
                    font-weight: bold;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 10px;
                    cursor: pointer;
                    user-select: none;
                    .arrow-icon {
                        display: inline-flex;
                        transition: transform 0.2s;
                        margin-left: 8px;
                        &.collapsed {
                            transform: rotate(-90deg);
                        }
                    }
                }
                .group-content {
                    padding: 0 15px;
                    background-color: #ffffff;
                    border-radius: 15px;
                    .meal-item {
                        .meal-name {
                            font-size: 16px;
                            font-weight: 500;
                            padding: 12px 0 10px 0;
                        }
                        .meal-spec {
                            font-size: 12px;
                            color: #666666;
                            padding-bottom: 10px;
                            b {
                                font-weight: bold;
                                color: #333;
                            }
                        }
                    }
                }
            }
        }
    }
}
.collapse-enter-active,
.collapse-leave-active {
    transition: all 0.2s;
}
.collapse-enter,
.collapse-leave-to {
    height: 0;
    opacity: 0;
    overflow: hidden;
}

.dashed-line {
    border-top: 1px dashed #ccc;
    width: 100%;
}
</style>
