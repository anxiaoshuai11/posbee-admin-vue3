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
                    <div class="mealContent" v-for="(item, index) in mealArr" :key="index">
                        <div class="mealContent--title">{{ item.name }}</div>
                        <div class="mealContent--meal">
                            <Meal v-for="(target, sort) in item.onlineMealVOList" :showBorder="sort == item.onlineMealVOList.length - 1" :MealInfo="target" :key="target.assId" @click="toDetailPage(target)" :style="{ opacity: sellOut(target) ? 1 : 0.5 }"></Meal>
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
        <div v-if="mealDetailVisible" class="popup-overlay" @click.self="closeShopItemShow">
            <div class="mealDetail">
                <img class="closeIcon" v-if="mealData.pic" src="../../assets/images/common/image_close.svg" @click="closeShopItemShow" />
                <MealDetail @closeCart="closeShopItemShow" paddingBottom="395px" type="cart" :cartData="mealData" :key="shopItemRandom" />
            </div>
        </div>
    </div>
</template>

<script>
import SearchNavBar from './components/SearchNavBar.vue';
import { get_first_menu_list } from '@/api/modules/menu.js';
import { meal_search } from '@/api/modules/meal.js';
import Meal from '@/pos/order/components/Meal.vue';
import { useMainStore } from '@/store';
import { useSettingStore } from '@/store/setting';
import { showLoadingToast, closeToast } from 'vant';
import { setDateToToday } from '@/utils/time';
import Overlay from '../order/components/overlay.vue';
import MealDetail from '../mealDetail/index.vue';

export default {
    components: { SearchNavBar, Meal, Overlay, MealDetail },
    data() {
        return {
            merchantId: 0, channelOrderingId: 0, mealArr: [], hasRequestData: false, menuList: [],
            isSearch: false, shopItemShow: false, shopItemRandom: 'shopItemRandom',
            mealData: { pic: null }, mealDetailVisible: false
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
        menuSetting() { return useSettingStore().menuSetting; },
        appointmentTime() { return useMainStore().appointmentTime; }
    },
    mounted() {
        const query = this.$route.query;
        this.initData(query);
    },
    methods: {
        sellOut(item) {
            return !item.mealSpecificationVOList.every(({ repertoryType, usableSaleNum }) => {
                return (repertoryType === 2 && usableSaleNum <= 0) || repertoryType === 3;
            });
        },
        toDetailPage({ id, menuId, assId, menuType, pid, name, image, mealSpecificationVOList }) {
            const state = !mealSpecificationVOList.every(({ repertoryType, usableSaleNum }) => {
                return (repertoryType === 2 && usableSaleNum <= 0) || repertoryType === 3;
            });
            if (!state) return;
            const currentMenu = this.menuList.find((item) => item.id === pid);
            if (this.currentMenuIsBusiness(currentMenu)) {
                this.$toast(this.$t('unavailableSalePeriod'));
                return;
            }
            const { channelOrderingId, merchantId } = this;
            const data = { mealId: id, menuId, menuMealId: assId, channelOrderingId, merchantId, menuType };
            this.mealData = { data, isUpdate: false, pic: image };
            this.shopItemRandom = 'shopItemRandom' + Math.random();
            this.shopItemShow = true;
            this.mealDetailVisible = true;
        },
        searchMeal(searchValue) {
            this.isSearch = true;
            const { merchantId, channelOrderingId } = this;
            const data = { merchantId, channelOrderingId, nameOrDes: searchValue.trim(), menuType: 3 };
            if (this.appointmentTime) { data.appointmentTime = this.appointmentTime; }
            this.mealArr = [];
            this.hasRequestData = false;
            this.mealSearch(data);
        },
        closeMealDetail() { this.shopItemShow = false; },
        async mealSearch(data) {
            if (data.nameOrDes.length == 0) { this.mealArr = []; return; }
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            try {
                const res = await meal_search(data);
                if (res.code === '200') { this.mealArr.push(...res.data); }
            } catch (error) { console.log('error'); }
            finally { closeToast(); this.hasRequestData = true; }
        },
        async getMenuList() {
            try {
                const data = { channelOrderingId: this.channelOrderingId, menuType: 3, merchantId: this.merchantId };
                const res = await get_first_menu_list(data);
                this.menuList = res.data;
            } catch (error) { 
                console.log('error');
            }
        },
        currentMenuIsBusiness(currentMenu) {
            if (!currentMenu || currentMenu.salesTimeType === 1) return false;
            let salesTime = JSON.parse(currentMenu.salesTime);
            let appointmentTime = this.$dayjs();
            if (this.appointmentTime) { appointmentTime = this.$dayjs(this.appointmentTime); }
            let business = [];
            if (salesTime.availableType === 1) { business = salesTime.list; }
            else { business = salesTime.list.filter((item) => item.dayNum === appointmentTime.isoWeekday()); }
            business = business.map((item) => {
                item.startTime = setDateToToday(item.startTime, appointmentTime.valueOf());
                item.endTime = setDateToToday(item.endTime, appointmentTime.valueOf());
                return item;
            });
            return !business.some((item) => appointmentTime.isBetween(item.startTime, item.endTime));
        },
        initData(o) {
            this.merchantId = +o.merchantId;
            this.channelOrderingId = +o.channelOrderingId;
            this.getMenuList();
        },
        closeShopItemShow() {
            this.mealDetailVisible = false;
            // TODO: setActiveSelectId(null) from meal store
        }
    }
};
</script>

<style lang="scss" scoped>
.navBar { border-bottom: 1px solid #e6e6e6; }
.search {
    width: 100%; box-sizing: border-box;
    .searchBar { padding: 10px 20px 10px 0; background-color: #ffffff; box-sizing: border-box; height: auto !important; border-bottom: 1px solid #dddde0 !important; }
    .content {
        padding: 4px 16px;
        .mealContent {
            &--title { margin: 15px 0 0 10px; }
            &--meal { margin-top: 10px; background-color: #ffffff; border-radius: 15px; padding: 0 10px; }
        }
    }
}
.content-empty {
    display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 140px 25px 0;
    &-img { height: 90px; width: 90px; margin-bottom: 15px; }
    &-text { color: #b9b9b9; font-size: 16px; font-weight: 400; line-height: 22px; text-align: center; }
}
.popup-overlay {
    position: fixed; top: 0; left: 0; right: 0; bottom: 0; background-color: rgba(0,0,0,0.5); z-index: 999; display: flex; align-items: flex-end; justify-content: center;
}
.mealDetail {
    width: 100%; max-width: 750px; height: calc(100vh - 145px); position: relative; margin: 0 auto;
    overflow: auto; overscroll-behavior: contain; background-color: #fff; display: flex;
    justify-content: flex-end; flex-direction: column; border-radius: 15px 15px 0 0;
}
.closeIcon {
    position: absolute; top: 15px; padding-right: 10px; z-index: 88; right: 10px; width: 30px; height: 30px;
}
</style>
