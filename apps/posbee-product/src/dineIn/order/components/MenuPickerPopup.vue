<template>
    <div v-if="visible" class="overlay" @click.self="close">
        <div class="container">
            <div class="header">
                <div class="title">{{ $t('categories') }}</div>
                <div class="header--icon" role="button" @click="close">
                    <img class="cloes" src="@/assets/images/common/icon_modal_close2.png" alt="close icon" />
                </div>
            </div>
            <div class="content">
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
                        <span class="badge-num" v-if="subItem.num">{{ subItem.num }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';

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
                const cart = useMainStore().cart;
                this.menuList.forEach((item) => {
                    item.childMenulist.forEach((subItem) => {
                        let num = 0;
                        cart.forEach((cartItem) => {
                            if (cartItem.menuId == subItem.id) {
                                num += cartItem.quantity;
                            }
                        });
                        subItem.num = num;
                    });
                });
            }
        }
    },
    methods: {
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
.overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.5);
    z-index: 999;
}
.container {
    background-color: #fff;
    height: 100%;
    width: 90%;
    display: flex;
    flex-direction: column;
}

.header {
    position: sticky;
    top: 0;
    width: 100%;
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
    width: 100%;
    box-sizing: border-box;
    flex: 1;
    overflow-y: auto;
    overscroll-behavior: none;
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
        cursor: pointer;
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

.badge-num {
    background-color: #f55a56;
    color: #fff;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
}
</style>
