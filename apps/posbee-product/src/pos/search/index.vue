<template>
    <div class="search">
        <SearchNavBar @onSearch="searchMeal" class="searchBar"></SearchNavBar>
        <div class="content">
            <template v-if="!isSearch">
                <div class="content-empty">
                    <img class="content-empty-img" src="../../assets/images/common/icon_search_plus.png" alt="empty" />
                    <span class="content-empty-text">{{ $t('keyToSearch') }}</span>
                </div>
            </template>
            <div v-else>
                <template v-if="mealArr.length && hasRequestData">
                    <!-- <div class="content--itemWrp" v-for="item in mealArr" :key="item.id" @click="toDetailPage(item)">
					<ProductImage style="margin-right: 16px;" width="72px" height="72px" :src="item.image"
						unavailableText="售磬"></ProductImage>
					<div class="content--itemWrp--infoWrp">
						<div class="name">{{item.name}}</div>
						<div class="remark">{{item.description}}</div>
						<div class="price">${{item.maxPrice * 0.01}}</div>
					</div>
				</div> -->
                    <div class="mealContent" v-for="(item, index) in mealArr">
                        <div class="mealContent--title">{{ item.name }}</div>
                        <div class="mealContent--meal">
                            <Meal
                                v-for="(target, sort) in item.onlineMealVOList"
                                :showBorder="sort == item.onlineMealVOList.length - 1"
                                :MealInfo="target"
                                :key="target.assId"
                                :type="item.type"
                                @click="toDetailPage(target, item)"
                            ></Meal>
                        </div>
                    </div>
                </template>
                <template v-if="!mealArr.length && hasRequestData">
                    <div class="content-empty">
                        <img class="content-empty-img" src="../../assets/images/search/empty2.png" alt="empty" />
                        <span class="content-empty-text">{{ $t('dishNotFound') }}</span>
                    </div>
                </template>
            </div>
        </div>
        <Drawer v-model="mealDetailVisible" placement="bottom" @close="closeShopItemShow">
            <div class="mealDetail">
                <img class="closeIcon" v-if="mealData.pic" src="../../assets/images/common/image_close.svg" @click="closeShopItemShow" />
                <MealDetail @closeCart="closeShopItemShow" paddingBottom="395px" type="cart" :cartData="mealData" :key="shopItemRandom" />
            </div>
        </Drawer>
    </div>
</template>

<script>
import SearchNavBar from './components/SearchNavBar.vue';
import { get_first_menu_list } from '@/api/modules/menu.js';
import { meal_search } from '@/api/modules/meal.js';
import Meal from '@/pos/order/components/Meal.vue';
import LHBusinessMixin from '@/mixins/LHBusinessMixin';
import { setDateToToday } from '@/utils/time';
import Overlay from '../order/components/overlay.vue';
import MealDetail from '../mealDetail/index.vue';
import { getOnlineAvailableList, getBuyOneGetOneList } from '@/api/modules/order.js';
import { useMainStore } from '@/store'
import { useSettingStore } from '@/store/setting'
import { useMealStore } from '@/store/meal'
import { showLoadingToast, closeToast } from 'vant';
export default {
    components: {
        SearchNavBar,
        Meal,
        Overlay,
        MealDetail
    },
    mixins: [LHBusinessMixin],
    data() {
        return {
            merchantId: 0,
            channelOrderingId: 0,
            mealArr: [],
            hasRequestData: false,
            // 菜单列表
            menuList: [],
            isSearch: false,
            mealDetailVisible: false,
            shopItemRandom: 'shopItemRandom',
            mealData: {
                pic: null
            }
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo },
        userInfo() { return useMainStore().userInfo },
        integralSettings() { return useMainStore().integralSettings },
        isLogin() { return useMainStore().isLogin },
        menuSetting() { return useSettingStore().menuSetting },
        appointmentTime() { return useMainStore().appointmentTime },
        totalPoints() {
            return this.userInfo.totalPoints;
        },
        showPoint() {
            return this.integralSettings.pointsEnable;
        }
    },
    mounted() {
        // Vue Router：query 即为扁平参数；uni-app onLoad 才是 o.query
        this.initData(this.$route.query);
    },
    methods: {
        setActiveSelectId(...args) { return useMealStore().setActiveSelectId(...args) },
        //判断商品是否售罄
        sellOut(item) {
            return !item.mealSpecificationVOList.every(({ repertoryType, usableSaleNum }) => {
                return (repertoryType === 2 && usableSaleNum <= 0) || repertoryType === 3;
            });
        },
        toDetailPage(target, item) {
            const { id, menuId, assId, menuType, pid, name, image, menuMealId } = target;
            const { channelOrderingId, merchantId } = this;
            const data = {
                mealId: id,
                menuId,
                menuMealId: assId || menuMealId,
                channelOrderingId,
                merchantId,
                menuType
            };
            this.mealData = {
                data,
                isUpdate: false,
                pic: image,
                type: item.type
            };
            this.shopItemRandom = 'shopItemRandom' + Math.random();
            this.mealDetailVisible = true;
        },
        // 搜索触发的事件
        searchMeal(searchValue) {
            // 处理请求参数
            this.isSearch = true;
            const { merchantId, channelOrderingId } = this;
            const data = {
                merchantId,
                channelOrderingId,
                nameOrDes: searchValue.trim(),
                menuType: 3
            };
            // 如果选择了预约时间使用预约时间
            if (this.appointmentTime) {
                data.appointmentTime = this.appointmentTime;
            }
            this.mealArr = [];
            this.hasRequestData = false;
            // 调用请求
            this.mealSearch(data);
        },
        closeMealDetail() {
            this.mealDetailVisible = false;
        },
        // 搜索餐品列表
        async mealSearch(data) {
            if (data.nameOrDes.length == 0) {
                this.mealArr = [];
                return;
            }
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const res = await Promise.allSettled([
                    meal_search(data),
                    getOnlineAvailableList({
                        channelOrderingId: this.channelOrderingId,
                        merchantId: this.merchantId,
                        keyword: data.nameOrDes
                    }),
                    getBuyOneGetOneList({
                        channelOrderingId: this.channelOrderingId,
                        merchantId: this.merchantId,
                        keyword: data.nameOrDes
                    })
                ]);
                if (res[0].value.code === '200') {
                    this.mealArr.push(...res[0].value.data);
                }

                const buyOneGetOneList =
                    (res[2].value.code == 200 &&
                        res[2].value.data.map((item) => {
                            return {
                                ...item,
                                name: item.mealName,
                                id: item.mealId,
                                isBogo: true
                            };
                        })) ||
                    [];
                const enablePointsList =
                    res[1].value.code === '200' && this.isLogin && this.showPoint
                        ? res[1].value.data
                              .map((item) => {
                                  let isEnable = false;
                                  item.mealSpecificationVOList.map((tar) => {
                                      if (tar.point <= this.totalPoints) {
                                          isEnable = true;
                                      }
                                  });
                                  if (isEnable || !this.isLogin) {
                                      return {
                                          ...item,
                                          name: item.mealName,
                                          id: item.mealId
                                      };
                                  }
                              })
                              .filter((item) => item !== undefined)
                        : [];

                const allList = [...enablePointsList, ...buyOneGetOneList];
                if (enablePointsList.length > 0) {
                    this.mealArr.unshift({
                        id: Math.random() + 'pointsRedemption',
                        name: this.$t('rewardsDealsDesc'),
                        onlineMealVOList: allList,
                        type: 'points'
                    });
                }
            } catch (error) {
                console.log('eoooro');
            } finally {
                closeToast();
                this.hasRequestData = true;
            }
        },
        /**
         * 获取菜单列表
         */
        async getMenuList() {
            try {
                const data = {
                    channelOrderingId: this.channelOrderingId,
                    menuType: 3,
                    merchantId: this.merchantId
                };
                const res = await get_first_menu_list(data);
                this.menuList = res.data;
            } catch (error) {
                console.log('error');
            }
        },
        // 当前菜单是否在可售时间
        currentMenuIsBusiness(currentMenu) {
            // 如果菜单不是按照指定之间营业，直接返回
            if (currentMenu.salesTimeType === 1) return false;

            let salesTime = JSON.parse(currentMenu.salesTime);
            let appointmentTime = this.$dayjs();
            // 如果选择了预约时间
            if (this.appointmentTime) {
                appointmentTime = this.$dayjs(this.appointmentTime);
            }

            let business = [];
            // 1 为每天 2 为每周
            if (salesTime.availableType === 1) {
                business = salesTime.list;
            } else {
                // 筛选出符合星期的时间段
                business = salesTime.list.filter((item) => item.dayNum === appointmentTime.isoWeekday());
            }
            // 将时间进行更新
            business = business.map((item) => {
                item.startTime = setDateToToday(item.startTime, appointmentTime.valueOf());
                item.endTime = setDateToToday(item.endTime, appointmentTime.valueOf());
                return item;
            });

            // 如果一个都没符合就代表没有在指定可售时间内
            return !business.some((item) => appointmentTime.isBetween(item.startTime, item.endTime));
        },
        initData(q) {
            const query = q && typeof q === 'object' ? q : {};
            const main = useMainStore();
            const mi = main.merchantInfo || {};
            const md = mi.merchantDetail || {};
            const mid = query.merchantId ?? mi.merchantId ?? md.merchantId;
            const cid = query.channelOrderingId ?? main.orderMode;
            this.merchantId = mid != null && mid !== '' ? Number(mid) : 0;
            this.channelOrderingId = cid != null && cid !== '' ? Number(cid) : 0;
            if (this.merchantId) {
                this.getMenuList();
            }
        },
        //关闭详情模态框
        closeShopItemShow() {
            this.mealDetailVisible = false;
            this.setActiveSelectId(null);
        }
    }
};
</script>

<style lang="scss" scoped>
.navBar {
    border-bottom: 0.5px solid #e6e6e6;
}

page {
    background-color: #f5f5f8;
}

.search {
    width: 100%;
    // min-height: calc(100vh);

    box-sizing: border-box;

    .searchBar {
        padding: 10px 20px 10px 0;
        background-color: #ffffff;
        box-sizing: border-box;
        height: auto !important;
        border-bottom: 1px solid #dddde0 !important;
    }

    .content {
        padding: 4px 16px;

        &--itemWrp {
            width: inherit;
            padding: 16px;
            box-sizing: border-box;

            display: flex;

            &--infoWrp {
                .name {
                    font-weight: bold;
                    font-size: 14px;
                    line-height: 20px;
                    color: #333333;
                }

                .remark {
                    font-weight: 400;
                    font-size: 12px;
                    line-height: 17px;
                    color: #999999;
                    margin-top: 11px;
                }

                .price {
                    margin-top: 19px;
                    color: #ff3a3a;
                    font-size: 14px;
                    font-weight: bold;
                    @include inter;
                }
            }
        }

        .mealContent {
            &--title {
                margin: 15px 0 0 10px;
            }

            &--meal {
                margin-top: 10px;
                background-color: #ffffff;
                border-radius: 15px;
                padding: 0 10px;
            }
        }
    }
}

.content-empty {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    padding: 140px 25px 0;

    &-img {
        height: 90px;
        width: 90px;
        margin-bottom: 15px;
    }

    &-text {
        color: #b9b9b9;
        font-size: 16px;
        font-weight: 400;
        line-height: 22px;
        text-align: center;
    }
}

.meal {
    margin-bottom: 5px;
}

.mealDetail {
    width: 100%;
    max-width: 750px;

    height: calc(100vh - 194.5px);
    position: relative;
    margin: 0 auto;
    overflow: auto;
    overscroll-behavior: contain;
    /* 阻止滚动穿透 */

    background-color: #fff;
    display: flex;
    justify-content: flex-end;
    flex-direction: column;
    border-radius: 15px 15px 0 0;
}

.closeIcon {
    position: absolute;
    top: 15px;
    padding-right: 9.5px;
    z-index: 88;
    right: 10px;
    width: 30px;
    height: 30px;

    .img {
        width: 30px;
        height: 30px;
    }
}
</style>
