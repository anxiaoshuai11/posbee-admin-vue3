<template>
    <div class="tabBar">
        <div class="tabBar--content">
            <div
                class="tabBar--content--itemWrp"
                v-for="(item, index) in tabBarArray"
                :key="index"
                @click="clickTab(item)"
                :class="{ active: item.id === currentTab }"
            >
                <img class="icon" :src="item.id === currentTab ? item.activeIconPath : item.iconPath" alt="tab bar" />
                <span class="text" :class="{ 'text--active': item.id === currentTab }">{{ item.text }}</span>
                <span class="badge" v-if="item.type === 'shop' && cartTotal">{{ cartTotal > 99 ? '99+' : cartTotal }}</span>
            </div>
        </div>
    </div>
</template>

<script>
import { useMainStore } from '@/store';
import homeIcon from '@/assets/images/tabBar/home.png';
import homeActiveIcon from '@/assets/images/tabBar/home_active.png';
import orderIcon from '@/assets/images/tabBar/order.png';
import orderActiveIcon from '@/assets/images/tabBar/order_active.png';
import rewardIcon from '@/assets/images/tabBar/reward.svg';
import rewardActiveIcon from '@/assets/images/tabBar/reward_active.svg';
import mineIcon from '@/assets/images/tabBar/mine.png';
import mineActiveIcon from '@/assets/images/tabBar/mine_active.png';

const TAB_ROUTE_MAP = {
    1: '/pos/home/home',
    2: '/pos/myOrder/index',
    3: '/pos/reward/index',
    4: '/pos/mine/mine'
};

const ROUTE_TAB_MAP = {
    '/pos/home/home': 1,
    '/pos/myOrder/index': 2,
    '/pos/reward/index': 3,
    '/pos/mine/mine': 4
};

export default {
    props: {
        tabActive: {
            type: [String, Number],
            default: 0
        }
    },
    computed: {
        cartTotal() {
            return useMainStore().cartTotal;
        },
        currentTab() {
            if (this.tabActive) return this.tabActive;
            return ROUTE_TAB_MAP[this.$route.path] || 0;
        },
        tabBarArray() {
            return [
                {
                    id: 1,
                    type: 'home',
                    type_value: 'type_TabHome',
                    iconPath: homeIcon,
                    activeIconPath: homeActiveIcon,
                    text: this.$t('home'),
                    path: '/pos/home/home'
                },
                {
                    id: 2,
                    type: 'food',
                    type_value: 'type_TabFood',
                    iconPath: orderIcon,
                    activeIconPath: orderActiveIcon,
                    text: this.$t('orders'),
                    path: '/pos/myOrder/index'
                },
                {
                    id: 3,
                    type: 'reward',
                    type_value: 'type_TabReward',
                    iconPath: rewardIcon,
                    activeIconPath: rewardActiveIcon,
                    text: this.$t('rewards'),
                    path: '/pos/reward/index'
                },
                {
                    id: 4,
                    type: 'mine',
                    type_value: 'type_TabMine',
                    iconPath: mineIcon,
                    activeIconPath: mineActiveIcon,
                    text: this.$t('my'),
                    path: '/pos/mine/mine'
                }
            ];
        }
    },
    methods: {
        clickTab(item) {
            this.$gtagFun(item.type_value);
            if (this.$route.path !== item.path) {
                this.$router.push(item.path);
            }
            this.$emit('change', item);
        }
    }
};
</script>

<style lang="scss" scoped>
.tabBar {
    width: 100%;
    height: $tab-bar-height;

    &--content {
        width: 100%;
        height: $tab-bar-height;
        background-color: #ffffff;
        box-shadow: 0px -1px 3px rgba(0, 0, 0, 0.05);
        position: fixed;
        bottom: 0;
        left: 0;
        display: flex;
        z-index: 99;

        &--itemWrp {
            position: relative;
            width: 25%;
            height: inherit;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            cursor: pointer;

            .icon {
                width: 34px;
                height: 34px;
                margin: 0;
                padding: 0;
            }

            .text {
                color: #333333;
                margin-top: 2px;
                font-size: 11px;
                font-weight: 400;
                line-height: 15px;

                &--active {
                    color: #7469F4;
                }
            }

            .badge {
                position: absolute;
                top: 4px;
                right: 20%;
                min-width: 16px;
                height: 16px;
                padding: 0 4px;
                background-color: #FF3A3A;
                color: #fff;
                font-size: 10px;
                line-height: 16px;
                text-align: center;
                border-radius: 8px;
            }
        }
    }
}
</style>
