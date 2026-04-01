<template>
    <div v-if="visible" class="u-overlay">
        <div class="container">
            <div class="header">
                <div class="title">{{ $t('categories') }}</div>
                <div class="header--icon" role="button" @click="close">
                    <img class="cloes" src="@/assets/images/common/icon_modal_close2.png" alt="close icon" />
                </div>
            </div>
            <div class="content" role="region" :aria-label="$t('categories')" @touchmove.stop>
                <div class="menu--wrapper" v-for="(item, firstIndex) in menuList" :key="firstIndex">
                    <div v-if="menuList.length !== 1" class="menu-container">
                        <div class="menu--title">
                            {{ item.name }}
                        </div>
                        <div v-if="item.description" class="menu-description">{{ item.description }}</div>
                    </div>
                    <div class="menu--subtitle" :class="{ active: isActive(firstIndex, index) }" v-for="(subItem, index) in item.childMenulist" :key="index" @click="clickSubTitle(firstIndex, index)">
                        <div>
                            {{ subItem.name }}
                            <span v-if="subItem.mealNum">({{ subItem.mealNum }})</span>
                        </div>
                        <u-badge :value="subItem.num" class="badges"></u-badge>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>import { useMainStore } from '@/store'

export default {
    props: {
        menuList: {
            type: Array,
            default: () => []
        },
        activeFirst: {
            type: Number,
            default: 0
        },
        activeSub: {
            type: Number,
            default: 0
        }
    },
    data() {
        return {
            visible: false
        };
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                // console.log('menuList', this.menuList);
                this.menuList.map((item) => {
                    // 合并groupType=3和groupType=4的项目
                    this.mergeGroupTypeItems(item.childMenulist);

                    item.childMenulist.map((subItem) => {
                        let num = 0;
                        this.cart.map((cart) => {
                            if (cart.menuId == subItem.id) {
                                num += cart.quantity;
                            }
                        });
                        subItem.num = num;
                    });
                });
            }
        }
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        cart() { return useMainStore().cart }
    },
    methods: {
        // 合并groupType=3和groupType=4的项目
        mergeGroupTypeItems(childMenulist) {
            if (!childMenulist || !Array.isArray(childMenulist)) {
                return;
            }

            // 查找groupType=3和groupType=4的项目
            const groupType3Items = childMenulist.filter((item) => item.groupType == 3);
            const groupType4Items = childMenulist.filter((item) => item.groupType == 4);

            // 如果两个类型都存在，进行合并
            if (groupType3Items.length > 0 && groupType4Items.length > 0) {
                // 计算合并后的mealNum总数
                let totalMealNum = 0;
                groupType3Items.forEach((item) => {
                    totalMealNum += item.mealNum || 0;
                });
                groupType4Items.forEach((item) => {
                    totalMealNum += item.mealNum || 0;
                });

                // 保留第一个groupType=3的项目，设置合并后的名称和mealNum
                const mergedItem = groupType3Items[0];
                mergedItem.name = this.$t('rewardsDeals');
                mergedItem.mealNum = totalMealNum;

                // 移除其他groupType=3和所有groupType=4的项目
                const itemsToRemove = [...groupType3Items.slice(1), ...groupType4Items];
                itemsToRemove.forEach((item) => {
                    const index = childMenulist.indexOf(item);
                    if (index > -1) {
                        childMenulist.splice(index, 1);
                    }
                });
            } else if (groupType3Items.length > 0) {
                // 只有groupType=3的项目
                groupType3Items.forEach((item) => {
                    item.name = this.$t('rewardsDeals');
                });
            } else if (groupType4Items.length > 0) {
                // 只有groupType=4的项目
                groupType4Items.forEach((item) => {
                    item.name = this.$t('rewardsDeals');
                });
            }
        },
        clickSubTitle(firstIndex, subIndex) {
            this.$emit('clickSubTitle', firstIndex, subIndex);
            this.close();
        },
        close() {
            this.visible = false;
        },
        isActive(firstIndex, index) {
            return this.activeFirst === firstIndex && this.activeSub === index;
        }
    }
};
</script>

<style lang="scss" scoped>
.u-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.6);
    z-index: 999;
}

.container {
    background-color: #999;
    height: 100%;
    display: flex;
    flex-direction: column;
}

.header {
    position: sticky;
    top: 0;
    width: 90%;
    display: flex;
    justify-content: space-between;
    background-color: #fff;
    padding-left: 15px;
    box-sizing: border-box;
    align-items: center;
    z-index: 99;
    .title {
        font-size: 18px;
        line-height: 25px;
        font-weight: 500;
    }
    &--icon {
        width: 61px;
        height: 49px;
        display: flex;
        align-items: center;
        justify-content: center;

        & > .cloes {
            width: 24px;
            height: 24px;
        }
    }
}

.content {
    padding: 0 20px 0 0;
    background-color: #fff;
    width: 90%;
    box-sizing: border-box;
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: none;
    -webkit-overflow-scrolling: touch;
}

.menu {
    &--title {
        font-size: 18px;
        font-weight: 500;
        color: #333333;
    }

    &--subtitle {
        padding: 10px 15px;
        font-size: 14px;
        font-weight: 600;
        color: #7469f4;
        display: flex;
        justify-content: space-between;
        position: relative;
        margin-left: 15px;
        &.active {
            background-color: #f6f2ff;
            border-radius: 15px;
        }
    }
}

.menu-container {
    padding: 10px 16px;
}

.menu-description {
    margin-top: 5px;
    font-size: 12px;
    color: #666666;
}

.badges {
    position: absolute;
    right: 15px;
    top: 13.5px;
}

</style>
