<template>
    <div class="detail" :style="{ paddingBottom: merchantInfo.itemNoteEnable || type == 'page' ? '145px' : paddingBottom }">
        <div class="detail--mealImage" v-if="detailInfo.image">
            <div v-if="type == 'page'" class="closeIcon" :style="{ left: closeIconLeft + 'px' }">
                <img class="img" src="../../assets/images/common/image_close.svg" @click="goBackFun" />
            </div>
            <img class="image" :src="detailInfo.image" alt="detail icon" />
        </div>
        <NavBar v-else :showCloseIcon="true" :position="type == 'page' ? 'flex-start' : 'flex-end'" @close="goBackFun"></NavBar>
        <div class="detail--header">
            <div class="detail--infoWrp">
                <div class="detail--infoWrp-name">{{ detailInfo.name }}</div>
                <OverflowHide class="mt-32" v-if="detailInfo.description" :content="detailInfo.description" :line="2" :showButton="true"></OverflowHide>
                <div class="tag-box" v-if="detailInfo.labelList && detailInfo.labelList.length">
                    <div class="tag" v-for="(item, index) in detailInfo.labelList" :key="index">{{ item }}</div>
                </div>
            </div>
        </div>
        <div class="detail--content">
            <div v-if="isShowSpecification && radioList.length > 0">
                <MealTitle>{{ $t('specification') }}</MealTitle>
                <div class="detail--specWrp card">
                    <div v-for="(item, index) in radioList" :key="index">
                        <MealRadio v-model="goodData.specificationId" :item="item" @click="radioFun" @change="number = 1" />
                        <Liner v-if="index + 1 < radioList.length" />
                    </div>
                </div>
            </div>
            <FlavorItem v-for="item in materialList" :ref="'titleWrp' + item.id" :key="item.id" :flavor-data="item" @change="flavorChange"></FlavorItem>
            <div class="mb-200" v-if="merchantInfo.itemNoteEnable">
                <MealTitle>{{ $t('remarks') }}</MealTitle>
                <div class="card detail--reamrkWrp">
                    <input class="detail--reamrkWrp-input" maxlength="100" v-model.lazy="goodData.note" :placeholder="$t('enterYourRemarks')" />
                    <div class="detail--reamrkWrp--content">
                        <div class="remark-item" v-for="(item, index) in quickTabList" :key="index" :class="item.active ? 'item-active' : ''" @click="selectRemarkFun(item.name)">{{ item.name }}</div>
                    </div>
                </div>
            </div>
        </div>
        <ToolTipModal ref="ToolTipModal" :confirmBtnText="$t('gotIt')">{{ tipText }}</ToolTipModal>
        <ShopFooter v-if="showFooter" v-model:initNum="number" :price="totalCount" :isUpdate="isUpdate" :mix="1" :max="currentDishStock" :forbidAdd="usableSaleNum" :disabled="disabled" :modifierDTOList="goodData.modifierDTOList" :name="goodData.specifications.name" @clickAddCartd="clickAddCartd" @addClick="addItemQuantity"></ShopFooter>
        <LoginTimeoutModal />
    </div>
</template>

<script>
import MealRadio from './components/MealRadio.vue';
import Checked from './components/Checked.vue';
import NumBox from './components/NumBox.vue';
import ShopFooter from './components/Footer.vue';
import NavBar from './components/NavBar.vue';
import OverflowHide from './components/OverflowHide.vue';
import { get_meal_detail, get_preview_meal_detail, quickTabsList } from '@/api/modules/meal.js';
import { showLoadingToast, closeToast } from 'vant';
import { identical, calculateTotalPrice } from '@/utils/index.js';
import { useMainStore } from '@/store';
import { useMerchaStore } from '@/store/mercha';
import MealTitle from '@/pos/mealDetail/components/MealTitle.vue';
import FlavorItem from '@/pos/mealDetail/components/FlavorItem.vue';
import Liner from '@/components/Liner/Liner.vue';

export default {
    components: { FlavorItem, MealTitle, Checked, NumBox, ShopFooter, MealRadio, OverflowHide, Liner, NavBar },
    props: {
        type: { type: String, default: 'page' },
        cartData: { type: Object, default: null },
        paddingBottom: { type: String, default: '345px' }
    },
    data() {
        return {
            detailInfo: { name: '', description: '', mealSpecificationList: [], usableSaleNum: null },
            isRadio: false, materialList: [], price: 0, number: 1, isUpdate: false, note: '',
            goodData: { addTime: 0, mealId: 0, menuId: 0, menuMealId: 0, merchantId: 0, channelOrderingId: 0, modifierDTOList: [], name: '', note: '', price: '', quantity: '', specificationId: null, specifications: {}, image: '', totalPrice: 0, mealStatus: 0, channelIds: [] },
            index: null, quickTabList: [], showFooter: false, tipText: '', scrollTop: 0, oldNumber: 0,
            oldSpecificationId: null, flavorMap: new Map(), materialMap: new Map(), option: {}, closeIconLeft: 30
        };
    },
    computed: {
        cart() { return useMainStore().cart; },
        merchantInfo() { return useMainStore().merchantInfo; },
        previewUrlParams() { return useMerchaStore().previewUrlParams; },
        orderMode() { return useMainStore().orderMode; },
        appointmentTime() { return useMainStore().appointmentTime; },
        isShowSpecification() { return !(this.detailInfo.mealSpecificationList.length === 1); },
        totalCount() { return calculateTotalPrice(this.price, this.goodData.modifierDTOList, this.number); },
        radioList() {
            if (this.detailInfo.mealSpecificationList.length) { return this.detailInfo.mealSpecificationList.map((item) => ({ ...item, modifierStatus: 0 })); }
            return [{ id: '', name: 'regular', price: this.detailInfo.basePrice, modifierStatus: 0 }];
        },
        usableSaleNum() { const { usableSaleNum, repertoryType } = this.goodData.specifications; return repertoryType === 3 || (repertoryType === 2 && usableSaleNum <= 0); },
        disabled() { return this.usableSaleNum; },
        cartMealNum() {
            const { menuType, mealId, specificationId } = this.goodData;
            return this.cart.filter((v) => v.mealId === mealId && v.menuType === menuType && v.specifications.id === specificationId).reduce((pre, next) => pre + next.quantity, 0);
        },
        currentDishStock() {
            const currentId = this.goodData.specifications.id;
            const spec = this.detailInfo.mealSpecificationList.find((item) => item.id === currentId);
            if (!spec) return Infinity;
            const { usableSaleNum, repertoryType } = spec;
            if (repertoryType === 1) return Infinity;
            if (repertoryType === 2) { let r = usableSaleNum - this.cartMealNum; if (this.isUpdate && this.goodData.specificationId === this.oldSpecificationId) r += this.oldNumber; return r; }
            if (repertoryType === 3) return 0;
            return Infinity;
        }
    },
    mounted() {
        if (this.type == 'page') {
            const query = this.$route.query;
            if (!JSON.parse(sessionStorage.getItem('query') || '{}').menuId) { this.$router.replace('/pos/home/home'); return; }
            this.initData(query);
            this.repertoryType = query?.repertoryType;
            if (this.merchantInfo.fastNoteEnable) this.gatQuickTabsList();
        }
        if (this.type == 'cart') {
            this.initData(this.cartData, true);
            if (this.merchantInfo.fastNoteEnable) this.gatQuickTabsList();
        }
    },
    beforeUnmount() { 
        // sessionStorage.removeItem('query'); 
    },
    methods: {
        radioFun(item) {
            this.price = item.price; this.goodData.specificationId = item.id; this.goodData.specifications = item;
            this.goodData.mealSpecificationId = item.othersSpecificationId;
            this.goodData.modifierDTOList = this.materialMap.get(item.id);
            this.flavorMap = this.goodData.modifierDTOList?.reduce((map, item) => { map.set(item.modifierId, item); return map; }, new Map());
            const selectedSpec = this.detailInfo.mealSpecificationList.find((val) => val.id === item.id);
            if (selectedSpec?.materialList) {
                this.materialList = this.handerFlavorShowType(selectedSpec.materialList).map((it) => {
                    it.optionList = it.optionList.map((val) => { const find = this.goodData.modifierDTOList.find((fin) => fin.modifierId === val.id); if (find) val.quantity = find.quantity; return val; });
                    return it;
                });
            }
        },
        selectRemarkFun(name) { let note = this.goodData.note; note += name + ';'; if (note.length > 100) return; this.goodData.note = note; },
        flavorChange(flavorList) {
            flavorList.forEach((item) => { this.flavorMap.set(item.modifierId, item); });
            const optionList = this.materialList.flatMap((item) => item.optionList);
            const modifierDTOList = optionList.map((item) => this.flavorMap.get(item.id)).filter((item) => item?.quantity >= 1);
            this.goodData.modifierDTOList = modifierDTOList;
            this.materialMap.set(this.goodData.specificationId, modifierDTOList);
        },
        goBackFun() { this.type == 'page' ? this.$router.back() : this.$emit('closeCart'); },
        clickAddCartd() {
            if (!this.verifyMeal()) return;
            const { addTime, price, totalPrice, modifierDTOList, specifications, ...data } = this.goodData;
            data.addTime = this.$dayjs().valueOf(); data.price = this.price; data.quantity = this.number;
            data.totalPrice = this.totalCount;
            data.specifications = { id: this.goodData.specifications.id, name: this.goodData.specifications.name, price: this.goodData.specifications.price, modifierStatus: this.goodData.specifications.modifierStatus };
            data.repertoryType = this.repertoryType || this.detailInfo.repertoryType;
            data.modifierDTOList = modifierDTOList.map((item) => ({ modifierStatus: 0, ...item, modifierId: item?.modifierId ?? item.id })).filter((item) => (item.modifierStatus == 0 || item.modifierStatus == 1) && item.quantity);
            this.isUpdate ? this.updateCartd({ index: this.index, newItem: data }) : this.addCart(data);
        },
        addCart(data) {
            useMainStore().addToCart(data);
            this.$toast(this.$t('addSuccess'));
            this.type == 'cart' ? this.$emit('closeCart') : setTimeout(() => { this.$router.back(); }, 1500);
        },
        updateCartd(data) {
            useMainStore().replaceCartItem(data);
            this.$toast(this.$t('updateSuccess'));
            setTimeout(() => { this.$router.back(); }, 1500);
        },
        async getMealDetail() {
            try {
                showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
                const { mealId, merchantId, menuType } = this.goodData;
                const data = { channelOrderingId: this.orderMode, mealId, merchantId, menuType, appointmentTime: this.appointmentTime };
                let res = !this.previewUrlParams.menuPreview ? await get_meal_detail(data) : await get_preview_meal_detail(data);
                if (res.code === '200') {
                    const { name, image, description, channelIds, mealSpecificationList, basePrice, usableSaleNum, menuType } = res.data;
                    this.detailInfo = res.data;
                    if (this.detailInfo.repertoryType === 1) this.detailInfo.usableSaleNum = Infinity;
                    if (this.detailInfo.repertoryType === 2) this.detailInfo.usableSaleNum -= this.cartMealNum;
                    this.$nextTick(() => { this.showFooter = true; });
                    this.goodData = { ...this.goodData, name, image, description, channelIds, usableSaleNum, menuType };
                    this.price = this.goodData.price || (mealSpecificationList[0] && mealSpecificationList[0].price) || basePrice;
                    this.$nextTick(() => { 
                        let d = JSON.parse(sessionStorage.getItem('query') || '{}'); 
                        if (d) this.goodData.materialList = d.modifierDTOList; 
                    });
                    mealSpecificationList.forEach((item) => { this.materialMap.set(item.id, []); });
                    this.initSpecificationId();
                    const { specificationId } = this.goodData;
                    const materialList = mealSpecificationList.find((item) => item.id === specificationId)?.materialList;
                    this.handerMaterialList(materialList);
                }
            } catch (error) { 
                console.log('error');
            } finally { 
                closeToast(); 
            }
        },
        initSpecificationId() { if (!this.goodData.specificationId) { let [value] = this.radioList; this.radioFun(value); } },
        handerMaterialList(materialList) {
            if (!Array.isArray(materialList) || materialList.length === 0) { this.materialList = []; return; }
            const modifierDTOList = [];
            const newMaterialList = this.handerFlavorShowType(materialList);
            newMaterialList.forEach((item) => { item.optionList.forEach((subItem) => { const findItem = this.goodData.modifierDTOList.find((filItem) => filItem.modifierId === subItem.id); if (findItem) { subItem.quantity = findItem.quantity; modifierDTOList.push(subItem); } }); });
            modifierDTOList.forEach((item) => { item.modifierId = item.id; });
            this.goodData.modifierDTOList = modifierDTOList;
            this.materialList = materialList;
        },
        handerFlavorShowType(materialList) {
            const newMaterialList = [...materialList]; let type = '';
            return newMaterialList.map((item) => {
                if (item.multipleEnable === 0) { type = (item.optionList.length > 5 || type === 'select') ? 'select' : 'check'; item.type = type; }
                else if (item.multipleEnable === 1) { item.type = 'numberbox'; }
                return item;
            });
        },
        getCartIndex() { this.index = this.cart.findIndex((item) => identical(item, this.goodData)); },
        async initData(option, isCart) {
            const data = option.isUpdate ? JSON.parse(sessionStorage.getItem('query') || '{}') : isCart ? option.data : JSON.parse(option.data);
            this.goodData = { ...this.goodData, ...data };
            if (option.isUpdate) {
                this.isUpdate = true; this.getCartIndex(); this.number = data.quantity;
                this.oldNumber = data.quantity; this.oldSpecificationId = data.specificationId;
                this.goodData.modifierDTOList = this.goodData.modifierDTOList.filter((item) => item.modifierStatus == 0 || item.modifierStatus == 1);
                this.goodData.modifierDTOList.forEach((item) => { this.flavorMap.set(item.modifierId, item); });
            }
            await this.getMealDetail();
        },
        async gatQuickTabsList() {
            try { 
                const res = await quickTabsList({ merchantId: this.merchantInfo.merchantId, type: 1 }); 
                this.quickTabList = res.data; 
            } catch (e) { 
                console.log('error');
            }
        },
        verifyMeal() {
            for (let index = 0; index < this.materialList.length; index++) {
                const { id, name, minNum, maxNum, optionList } = this.materialList[index];
                if (minNum === null && maxNum === null) continue;
                const total = optionList.reduce((acc, current) => { let q = this.goodData.modifierDTOList.find((item) => item.modifierId === current.id)?.quantity ?? 0; return q + acc; }, 0);
                let errorMessage = '';
                if (maxNum !== null && total > maxNum) errorMessage = this.$t('maxSelect', { name, num: maxNum });
                if (minNum !== null && total < minNum) errorMessage = this.$t('minSelect', { name, num: minNum });
                if (errorMessage) { this.$refs.ToolTipModal.visible = true; this.scrollToElement(id); this.tipText = errorMessage; return false; }
            }
            return true;
        },
        scrollToElement(id) {
            const ref = `titleWrp${id}`;
            const refs = this.$refs[ref];
            if (refs && refs[0]) { const el = refs[0].$el || refs[0]; window.scrollTo({ top: el.offsetTop - window.innerHeight / 2, behavior: 'smooth' }); }
        },
        addItemQuantity() {
            if (this.currentDishStock === 0) { 
                this.$toast(`${this.goodData.specifications.name}已售罄`); 
            }
        }
    }
};
</script>

<style lang="scss" scoped>
.card { width: inherit; padding: 15px 10px; box-sizing: border-box; background-color: #ffffff; border-radius: 15px; }
.detail {
    width: 100%; height: 100%; background-color: #f5f5f8; border-radius: 15px 15px 0 0; box-sizing: border-box; overflow: auto; position: relative;
    &--header { background-color: #ffffff; box-shadow: 0 1px 0 0 rgba(0,0,0,0.1); margin-bottom: 15px; }
    &--content { padding: 0 10px 245px 10px; }
    .closeIcon { position: fixed; top: 15px; left: 15px; z-index: 88; .img { width: 30px; height: 30px; } }
    .detail--mealImage {
        position: relative; background-color: #ffffff;
        > .image { display: block; width: 375px; height: 375px !important; max-width: 750px; max-height: 750px; border-radius: 15px; }
    }
    .detail--infoWrp {
        width: inherit; padding: 10px 20px; box-sizing: border-box;
        .detail--infoWrp-name { color: #333333; font-size: 20px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; word-break: break-word; }
        .tag-box { margin: 11px 0; display: flex; flex-wrap: wrap; font-size: 12px; color: #666666;
            .tag { padding: 2px 5px; background-color: #f3f3f3; line-height: 16px; border-radius: 4px; margin: 0 4px 4px 0; }
        }
    }
    .detail--reamrkWrp {
        width: 100%; border: none;
        .detail--reamrkWrp--content {
            display: flex; flex-wrap: wrap;
            .remark-item { height: 21px; padding: 2px 5px; margin: 0 10px 10px 0; display: flex; align-items: center; font-size: 12px; color: #666; border-radius: 4px; box-sizing: border-box; background-color: #f5f5f8; }
            .item-active { border: 1px solid #ff3a3a; color: #ff3a3a; }
        }
        .detail--reamrkWrp-input { height: 50px; padding: 14px 15px; margin-bottom: 10px; font-size: 15px; color: #333333; border: 1px solid #dcdcdf; border-radius: 10px; box-sizing: border-box; width: 100%; outline: none; }
    }
}
.mt-32 { margin-top: 16px; }
.mb-200 { padding-bottom: 130px; }
</style>
