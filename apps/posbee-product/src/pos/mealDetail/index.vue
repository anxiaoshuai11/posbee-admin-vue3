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
                <div class="buyOneGetOne" v-if="bogoStatus == 1 && !isPoints">{{ $t('buyOneGetOne') }}</div>
                <div class="someBuyOneGetOne" v-if="bogoStatus == 2 && !isPoints">{{ $t('someBuyOneGetOne') }}</div>
                <div class="discountOff" v-if="detailInfo.happyHourDiscountRate">
                    {{ $t('discountOff', { discount: detailInfo.happyHourDiscountRate + '%' }) }}
                </div>
                <div class="tag-box" v-if="detailInfo.labelList && detailInfo.labelList.length">
                    <div class="tag" v-for="(item, index) in detailInfo.labelList" :key="index">{{ item }}</div>
                </div>
                <!-- 			<div class="detail--infoWrp-remark">过敏原：蛋、奶、坚果</div>
                <div class="detail--infoWrp-remark selected" v-if="selectedText">{{selectedText}}</div> -->
            </div>
        </div>
        <div class="detail--content">
            <!-- 规格  -->
            <!-- 只有规格大于一才显示 -->
            <div v-if="isShowSpecification && radioList.length > 0">
                <MealTitle>{{ $t('specification') }}</MealTitle>
                <div class="detail--specWrp card">
                    <div v-for="(item, index) in radioList" :key="index">
                        <MealRadio v-model="goodData.specificationId" :isPoints="isPoints" :isUpdate="isUpdate" :item="item" @click="radioFun" @change="number = 1" />
                        <Liner v-if="(isPoints && item.point) || (!isPoints && index + 1 < radioList.length)" />
                    </div>
                </div>
            </div>

            <!-- 口味 -->
            <FlavorItem v-for="item in materialList" :ref="`titleWrp${item.id}`" :key="item.id" :flavor-data="item" @change="flavorChange"></FlavorItem>
            <!--显示积分提示 -->
            <div class="points-wrp" v-if="isLogin && !isPoints && minSpecificationPoint > totalPoints && reedNum && integralSettings.pointsEnable && integralSettings.orderObtainEnable">
                <div class="label">
                    <div class="text">
                        {{
                            $t('payWithPoints', {
                                x: minSpecificationPoint,
                                needDouble: minSpecificationPoint !== 1 ? 's' : ''
                            })
                        }}
                    </div>
                    <div class="points">
                        {{ $t('pointBalance') }}:
                        <span style="font-weight: 600">{{ totalPoints }}</span>
                    </div>
                </div>
                <div class="tips">
                    {{
                        $t('notEnoughPointToast', {
                            x: reedNum,
                            needDouble: reedNum != 1 ? 's' : ''
                        })
                    }}
                </div>
            </div>
            <!-- 备注 -->
            <div class="mb-200" v-if="merchantInfo.itemNoteEnable">
                <MealTitle>{{ $t('remarks') }}</MealTitle>
                <div class="card detail--reamrkWrp">
                    <input
                        class="detail--reamrkWrp-input"
                        maxlength="100"
                        v-model.lazy="goodData.note"
                        :placeholder="$t('enterYourRemarks')"
                    />
                    <div class="detail--reamrkWrp--content">
                        <div class="remark-item" v-for="(item, index) in quickTabsList" :key="index" :class="item.active ? 'item-active' : ''" @click="selectRemarkFun(item.name)">
                            {{ item.name }}
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <ToolTipModal ref="ToolTipModal" :confirmBtnText="$t('gotIt')">{{ tipText }}</ToolTipModal>
        <!--  底部加入购物车  -->

        <ShopFooter
            v-if="showFooter"
            v-model:initNum="number"
            :price="pageType != 'isPoints' && goodData.bogoSettingId ? bogoTotalCount : totalCount"
            :point="point"
            :isUpdate="isUpdate"
            :mix="1"
            :max="currentDishStock"
            :isPoints="pageType == 'points'"
            :isBogo="pageType != 'isPoints' && !!goodData.bogoSettingId && (currentDishStock > 1 || currentDishStock == Infinity)"
            :forbidAdd="usableSaleNum"
            :disabled="disabled"
            :disabledText="footerStatusToast"
            :modifierDTOList="goodData.modifierDTOList"
            :name="goodData.specifications.name"
            :modifierPointCount="modifierPointCount"
            @clickAddCartd="clickAddCartd"
            @addClick="addItemQuantity"
        ></ShopFooter>
        <!-- 登录信息超时弹窗 -->
        <LoginTimeoutModal />
        <div v-if="showToast" class="u-overlay" @click.self="overlay">
            <div class="warp" role="dialog">
                <div class="top">
                    <div class="title">
                        {{ $t('notification') }}
                    </div>
                    <div class="icon" @click="close">
                        <img class="image" src="@/assets/images/common/icon_modal_close.png" alt="close icon" />
                    </div>
                </div>
                <div class="content">
                    {{ $t('bogoMaxToast', { x: bogohaveNumber }) }}
                </div>
                <div class="rect" role="button" @click="close">{{ $t('confirm') }}</div>
            </div>
        </div>
    </div>
</template>

<script>
import MealRadio from './components/MealRadio.vue';
import Checked from './components/Checked.vue';
import NumBox from './components/NumBox.vue';
import ShopFooter from './components/Footer.vue';
import NavBar from './components/NavBar.vue';
import OverflowEllipsis from '@/components/OverflowEllipsis/OverflowEllipsis.vue';
import OverflowHide from './components/OverflowHide.vue';
import { get_meal_detail, get_preview_meal_detail, quickTabsList } from '@/api/modules/meal.js';
import { showLoadingToast, closeToast } from 'vant';
import { identical, calculateTotalPrice } from '@/utils/index.js';
import MealTitle from '@/pos/mealDetail/components/MealTitle.vue';
import FlavorItem from '@/pos/mealDetail/components/FlavorItem.vue';
import updateCartMixin from '@/mixins/updateCartMixin';
import Liner from '@/components/Liner/Liner.vue';
import ToolTipModal from '@/components/ToolTipModal/ToolTipModal.vue';
import LoginTimeoutModal from '@/components/LoginTimeoutModal/LoginTimeoutModal.vue';
import { intlDateTimeFormat } from '@/utils/time.js';
import { numberFilter } from '@/utils/filter';
import { formatNumber } from '@/utils/index.js';
import dayjs from 'dayjs';
import { zoneDate } from '@/utils/time.js';
import { setOtherTimeToToday } from '@/utils/time.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useGlobalStore } from '@/store/global'
export default {
    components: {
        FlavorItem,
        MealTitle,
        Checked,
        NumBox,
        ShopFooter,
        OverflowEllipsis,
        MealRadio,
        OverflowHide,
        Liner,
        NavBar,
        ToolTipModal,
        LoginTimeoutModal
    },
    props: {
        type: {
            type: String,
            default: 'page'
        },
        cartData: {
            type: Object,
            default: null
        },
        paddingBottom: {
            type: String,
            default: '345px'
        },
        //是否营业时间
        currentMenuIsBusiness: {
            type: Boolean,
            default: false
        },
        //菜单营业时间
        currentMenuTime: {
            type: Number,
            default: null
        }
    },
    mixins: [updateCartMixin],
    data() {
        return {
            detailInfo: {
                name: '',
                description: '',
                mealSpecificationList: [],
                usableSaleNum: null
            },
            selectedText: '过敏原：小份+孜然味+白萝卜（辅料) (1份）+腐竹（辅料）sdfsffddfsd',
            //是否单选
            isRadio: false,
            // 口味加料项列表
            materialList: [],
            // 商品单价
            price: 0,
            //商品单个积分,
            point: 0,
            // 商品数量
            number: 1,
            // 是否为更新
            isUpdate: false,
            // 备注
            note: '',
            goodData: {
                addTime: 0, // 添加到购物车的时间
                mealId: 0, // 餐品id
                menuId: 0, // 所在的菜单id
                menuMealId: 0, // 菜单餐品关联id
                merchantId: 0, // 商家id
                channelOrderingId: 0, // 订单类型
                modifierDTOList: [],
                name: '', // 名称
                note: '', // 单品备注
                price: '', // 价格
                quantity: '', // 数量
                specificationId: null, // 多规格id
                specifications: {}, // 选中的规格
                image: '', // 餐品图片
                totalPrice: 0, // 总价格
                mealStatus: 0, // 餐品状态 0 为可用
                channelIds: []
            },
            // 更新购物车餐品的下标
            index: null,
            showFooter: false,
            tipText: '',
            scrollTop: 0,
            // 更新之前的餐品数量
            oldNumber: 0,
            oldSpecificationId: null,
            // 口味选中项
            flavorMap: new Map(),
            // 规格对应的口味加料
            materialMap: new Map(),
            option: {},
            closeIconLeft: 30,
            isPointMeal: false,
            showToast: false,
            maskClickAble: true,
            bogohaveNumber: 0,
            //最小可兑换的积分
            minSpecificationPoint: 0
        };
    },
    computed: {
        cart() { return useMainStore().cart },
        merchantInfo() { return useMainStore().merchantInfo },
        isLogin() { return useMainStore().isLogin },
        isPointsSwitch() { return useMainStore().isPointsSwitch },
        integralSettings() { return useMainStore().integralSettings },
        userInfo() { return useMainStore().userInfo },
        orderMode() { return useMerchaStore().orderMode },
        previewUrlParams() { return useMerchaStore().previewUrlParams },
        quickTabsList() { return useGlobalStore().quickTabsList },
        orderMode() { return useMainStore().orderMode },
        appointmentTime() { return useMainStore().appointmentTime },
        availablePoints() { return useMainStore().availablePoints },
        getBusinessStatus() { return useMainStore().getBusinessStatus },
        totalPoints() {
            return this.userInfo.totalPoints;
        },
        //一美元能兑换多少积分
        reedNum() {
            if (this.integralSettings.earnNum) {
                return formatNumber(100 / this.integralSettings.earnNum);
            }
        },
        // 是否显示规格
        isShowSpecification() {
            const { mealSpecificationList } = this.detailInfo;
            // 当规格只有一个，就不显示规格
            return !(mealSpecificationList.length === 1);
        },
        // 最终价格
        totalCount() {
            return calculateTotalPrice(this.price, this.goodData.modifierDTOList, this.number);
        },
        //口味价格(单个口味积分)
        modifierPointCount() {
            return calculateTotalPrice(0, this.goodData.modifierDTOList, this.number);
        },
        //新增买一送一剩余库存
        addBogoNum() {
            let bogoNum = 0;
            this.cart.map((tar) => {
                if (tar.specificationId === this.goodData.specificationId) {
                    bogoNum += Math.floor(tar.quantity / 2);
                }
            });
            return this.goodData.bogoMax - bogoNum > 0 ? this.goodData.bogoMax - bogoNum : 0;
        },
        //买一送一价格  新增则直接返回2个的价格-口味，更新则直接返回数量差
        bogoTotalCount() {
            if (this.isUpdate) {
                const bogoNum = this.getBogoNum(this.goodData);
                const num = Math.floor(this.number / 2);
                const quantity = num > this.goodData.bogoMax - bogoNum ? this.goodData.bogoMax - bogoNum : num;

                return calculateTotalPrice(this.price, this.goodData.modifierDTOList, this.number) - calculateTotalPrice(this.price, [], quantity);
            } else {
                //新增时候不能排除本身
                const num = Math.floor(this.number / 2);
                const quantity = this.addBogoNum > 0 ? 1 : 0;
                return calculateTotalPrice(this.price, this.goodData.modifierDTOList, 2) - calculateTotalPrice(this.price, [], quantity);
            }
        },
        // 提示文字
        toast() {
            return this.isUpdate ? this.$t('updateSuccess') : this.$t('addToCartSuccess');
        },
        // 单选框列表
        radioList() {
            if (this.detailInfo.mealSpecificationList.length) {
                const array = this.detailInfo.mealSpecificationList.map((item) => {
                    return {
                        ...item,
                        modifierStatus: 0
                    };
                });
                if (this.isLogin && this.isPoints) {
                    return array.filter((tar) => tar.point);
                }

                return array;
            }
            return [
                {
                    id: '',
                    name: 'regular',
                    price: this.detailInfo.basePrice,
                    modifierStatus: 0
                }
            ];
        },
        // 库存限制
        usableSaleNum() {
            const { usableSaleNum, repertoryType, repertoryNum } = this.goodData.specifications;
            // 当前规格购物车已存在数量
            let number = 0;
            this.cart.map((item) => {
                if (item.specifications.id === this.goodData.specifications.id) {
                    number += item.quantity;
                }
            });
            const chooseNum = repertoryNum - number;
            // 当前规格是否售罄
            // 库存状态不为有货，库存数量小于等于0 或购物车数量已占用
            return repertoryType === 3 || (repertoryType === 2 && usableSaleNum <= 0) || (repertoryType === 2 && chooseNum <= 0);
        },
        disabled() {
            const query = JSON.parse(sessionStorage.getItem('query'));
            return (
                this.usableSaleNum ||
                (!this.merchantInfo.orderAheadEnable && !this.merchantInfo.onlineOrderTimeEnable) ||
                this.detailInfo.mealStatus == 7 ||
                (!this.isUpdate && this.isPoints && this.availablePoints < this.point * this.number) ||
                (this.isUpdate && this.isPoints && this.availablePoints + query.point * query.quantity < this.point * this.number)
            );
        },
        // 购物车中拥有的餐品数量
        cartMealNum() {
            // TODO 需要抽离封装这部分的判断
            const { menuType, mealId, specificationId } = this.goodData;

            // 需要是同一种餐品并且菜单需要相同
            return this.cart.filter((v) => v.mealId === mealId && v.menuType === menuType && v.specifications.id === specificationId).reduce((pre, next) => pre + next.quantity, 0);
        },
        // 当前规格的库存
        currentDishStock() {
            // 使用选中的规格id去寻找餐品详情下发的最新库存去判断库存数量
            const currentId = this.goodData.specifications.id;
            if (this.detailInfo.mealSpecificationList.length == 0) {
                return 0;
            }
            const { usableSaleNum, repertoryType } = this.detailInfo.mealSpecificationList.find((item) => item.id === currentId);
            // 不限库存
            if (repertoryType === 1) {
                return Infinity;
            }
            // 库存有限
            if (repertoryType === 2) {
                let repertory = usableSaleNum - this.cartMealNum;
                // 判断是否是更新餐品，并且选中的规格需要和更新规格一样再进行库存增加
                if (this.isUpdate && this.goodData.specificationId === this.oldSpecificationId) {
                    repertory += this.oldNumber;
                }
                return repertory;
            }
            // 售罄
            if (repertoryType === 3) {
                return 0;
            }
            return Infinity;
        },
        isPoints() {
            return this.isPointMeal || this?.cartData?.type == 'points';
        },
        //如果是积分进入就是积分 买一送一进入就是买一送一 如果为普通商品进入 买一送一优先
        pageType() {
            if (this.isPoints) {
                return 'points';
            } else if (this.cartData?.type == 'bogo') {
                return 'bogo';
            } else {
                return 'normal';
            }
        },
        currentMenuStartTime() {
            const currentMenu = this.detailInfo;
            if (!currentMenu) {
                return;
            }
            if (currentMenu.salesTimeType === 1) return null;
            let salesTime = JSON.parse(currentMenu.salesTime);
            let appointmentTime = zoneDate();

            if (salesTime.availableType === 1) {
                let time = null;
                salesTime.list.map((item) => {
                    const startTime = setOtherTimeToToday(item.startTime, 0).valueOf();
                    if (zoneDate().isBefore(startTime) && !time) {
                        time = startTime;
                    }
                });
                if (!time) {
                    time = setOtherTimeToToday(salesTime.list[0].startTime, 1).valueOf();
                }
                return time;
            } else {
                const currentWeek = zoneDate().isoWeekday();

                const business = salesTime.list.map((item) => {
                    const diff = currentWeek > item.dayNum ? item.dayNum + 7 - currentWeek : item.dayNum - currentWeek;
                    item.startTime = setOtherTimeToToday(item.startTime).add(diff, 'day').valueOf();
                    item.endTime = setOtherTimeToToday(item.endTime).add(diff, 'day').valueOf();
                    return item;
                });
                business.sort((a, b) => a.startTime - b.startTime);
                let time = null;
                for (let i = currentWeek; i < currentWeek + business.length; i++) {
                    const num = i > 7 ? i - 7 : i;
                    const item = business.filter((item) => item.dayNum === num);
                    item.map((tar) => {
                        if (zoneDate().isBefore(tar.startTime) && !time) {
                            time = tar.startTime;
                        }
                    });
                }
                return time;
            }
        },

        //footer提示文字
        footerStatusToast() {
            if (!this.merchantInfo.orderAheadEnable && !this.merchantInfo.onlineOrderTimeEnable) {
                return this.merchantInfo.pauseBusinessType == 1 ? this.$t('restingStatus2') : this.$t('restingStatus2') + ',' + this.getBusinessStatus;
            } else if (this.currentMenuIsBusiness) {
                return this.$t('menuNotAtTimeToast', { xxx: intlDateTimeFormat({ timestamp: this.currentMenuTime, format: 'MM/DD hh:mm A' }) });
            } else if (this.detailInfo.mealStatus == 7) {
                return this.$t('menuNotAtTimeToast', { xxx: intlDateTimeFormat({ timestamp: this.currentMenuStartTime, format: 'MM/DD hh:mm A' }) });
            } else if (this.usableSaleNum) {
                return this.$t('soldOutMessage');
            } else if (this.isPoints && this.availablePoints < this.point * this.number) {
                const pointValue = `${this.point} ${this.$t('pts', { needDouble: this.point != 1 ? 's' : '' })}${
                    this.modifierPointCount > 0 ? ' & ' + numberFilter(this.modifierPointCount) : ''
                }`;
                return this.isUpdate ? this.$t('updateCart') + ' ' + pointValue : this.$t('addToCart') + ' ' + pointValue;
            } else {
                return '';
            }
        },
        //bogo状态
        bogoStatus() {
            const length = this.detailInfo.mealSpecificationList.filter((item) => item.bogoSettingId).length;
            return length ? (length == this.detailInfo.mealSpecificationList.length ? 1 : 2) : 0;
        }
    },
    mounted() {
        const option = this.$route.query;
        if (!JSON.parse(sessionStorage.getItem('query'))?.menuId) {
            this.$router.replace('/pos/home/home');
            return;
        }
        // // 判断主store和mercha ,store的mId是否有值，没有则跳转到首页
        // if (!useMainStore().mId && !useMerchaStore().mId) {
        //     this.$router.replace('/pos/home/home');
        //     return;
        // }
        this.isPointMeal = option?.isPointMeal == 'true';

        this.repertoryType = option?.repertoryType;
        if (this.type == 'cart') {
            console.log('===被执行了===3333')
            this.initData(this.cartData, true);
        }else {
            console.log('===被执行了===')
            this.initData(option);
        }
        this.$nextTick(() => {
            const el = document.querySelector('.detail');
            if (el) {
                const rect = el.getBoundingClientRect();
                this.closeIconLeft = rect.left + 14;
            }
        });
    },
    /* TODO: use window scroll event listener */
    onPageScroll(e) {
        this.scrollTop = e.scrollTop;
    },
    beforeUnmount() {
        // sessionStorage.removeItem('query');
    },
    methods: {
        replaceCartItem(...args) { return useMainStore().replaceCartItem(...args) },
        addToCart(...args) { return useMainStore().addToCart(...args) },
        overlay() {
            this.showToast = false;
        },
        close() {
            this.showToast = false;
        },
        // 规格点击事件
        radioFun(item) {
            this.price = item.price;
            this.goodData.specificationId = item.id;
            this.goodData.specifications = item;
            this.goodData.bogoMax = item.bogoMax;
            this.goodData.mealSpecificationId = item.othersSpecificationId;
            this.goodData.ptmId = item.ptmId;
            this.goodData.bogoSettingId = item.bogoSettingId;
            this.goodData.happyHourDiscountRate = item.happyHourDiscountRate;
            this.goodData.happyHourSceneType = item.happyHourSceneType;
            this.goodData.happyHourSettingId = item.happyHourSettingId;
            this.goodData.priceBeforeHappyHour = item.priceBeforeHappyHour;
            if (this.pageType == 'points') {
                this.point = item.point;
            } else if (this.pageType == 'bogo' || item.bogoSettingId) {
                this.goodData.getOneOrderItemDTO = {
                    bogoSettingId: item.bogoSettingId,
                    bogoDiscountType: 1,
                    bogoDiscountValue: 100,
                    quantity: 0,
                    bogoMax: item.bogoMax
                };
            } else {
                this.point = item.point;
            }

            let bogoNum = this.getBogoNum(item);
            this.goodData.bogoNum = this.number > item.bogoMax - bogoNum ? item.bogoMax - bogoNum : this.number;
            // 根据规格的id，获取对应选择的口味加料
            this.goodData.modifierDTOList = this.materialMap.get(item.id);
            // 重新创建一个当前规格已选中口味的map，避免多个规格对应多个口味，口味重复导致校验失效
            this.flavorMap = this.goodData.modifierDTOList?.reduce((map, item) => {
                map.set(item.modifierId, item);
                return map;
            }, new Map());
            // 切换到对应规格的口味加料选项
            const selectedSpec = this.detailInfo.mealSpecificationList.find((val) => val.id === item.id);
            if (selectedSpec?.materialList) {
                this.materialList = this.handerFlavorShowType(selectedSpec.materialList).map((item) => {
                    item.optionList = item.optionList.map((val) => {
                        // 寻找已经选择的口味加料
                        const find = this.goodData.modifierDTOList.find((fin) => fin.modifierId === val.id);
                        // 已经选择就将数量赋值
                        if (find) {
                            val.quantity = find.quantity;
                        }
                        return val;
                    });
                    return item;
                });
            }
        },
        selectRemarkFun(name) {
            let note = this.goodData.note;
            note += name + ';';
            if (note.length > 100) {
                return;
            }
            this.goodData.note = note;
        },
        // 口味项发生改变
        flavorChange(flavorList) {
            flavorList.forEach((item) => {
                this.flavorMap.set(item.modifierId, item);
            });
            const optionList = this.materialList.flatMap((item) => item.optionList);
            // 处理选中的口味加料，排除数量为0的口味加料
            const modifierDTOList = optionList.map((item) => this.flavorMap.get(item.id)).filter((item) => item?.quantity >= 1);
            // 更新选中的口味加料和对应规格中的口味加料
            this.goodData.modifierDTOList = modifierDTOList;
            this.materialMap.set(this.goodData.specificationId, modifierDTOList);
        },
        goBackFun() {
            if(this.type == 'page') {
                this.$router.back();
            }else {
                this.$emit('closeCart');
            }
        },
        // 加入到购物车
        clickAddCartd() {
            this.$gtagFun('type_AddToCart');
            if (!this.verifyMeal()) {
                return;
            }
            if (this.isPoints) {
                // this.setIsPointsSwitch(true);
                useMainStore().setPointsSwitchStatus(true, () => {
                    this.setGoodData();
                })
            } else {
                this.setGoodData();
            }
        },
        setGoodData() {
            const { addTime, price, totalPrice, modifierDTOList, specifications, ...data } = this.goodData;
            data.addTime = dayjs().valueOf();
            data.price = this.price;
            data.point = this.point;
            data.bogoSettingId = this.goodData.bogoSettingId;
            data.quantity = this.number;
            data.totalPrice = this.isPoints ? this.modifierPointCount : this.goodData.getOneOrderItemDTO?.bogosettingId ? this.bogoTotalCount : this.totalCount;
            data.modifierPointCount = this.modifierPointCount;
            data.paymentCurrency = this.isPoints ? 2 : 1;
            data.ptmId = this.goodData.ptmId;
            data.specifications = {
                id: this.goodData.specifications.id,
                name: this.goodData.specifications.name,
                price: this.goodData.specifications.price,
                modifierStatus: this.goodData.specifications.modifierStatus
            };

            //是否买一送一
            data.bogoMax = this.goodData.bogoMax;
            data.getOneOrderItemDTO = this.goodData?.getOneOrderItemDTO;

            // 库存状态
            data.repertoryType = this.goodData.specifications.repertoryType ?? this.detailInfo.repertoryType;
            data.usableSaleNum = this.goodData.specifications.repertoryNum ?? this.detailInfo.repertoryNum;
            //happy hour 数据
            data.happyHourDiscountRate = this.goodData.happyHourDiscountRate;
            data.happyHourSceneType = this.goodData.happyHourSceneType;
            data.happyHourSettingId = this.goodData.happyHourSettingId;
            data.priceBeforeHappyHour = this.goodData.priceBeforeHappyHour;
            // 排除数量为0的口味加料，并赋值默认启用, 移除不可用口味
            data.modifierDTOList = modifierDTOList

                .map((item) => {
                    // 更新购物车modifierI
                    const modifierId = item?.modifierId ?? item.id;
                    return {
                        modifierStatus: 0,
                        ...item,
                        modifierId
                    };
                })
                .filter((item) => item.modifierStatus == 0 && item.quantity);
            // 是调用更新函数，否调用新增函数
            if (this.isUpdate) {
                this.updateCartd({
                    index: this.index,
                    newItem: data
                });
            } else {
                if (this.isPoints) {
                    data.getOneOrderItemDTO = {
                        bogoSettingId: null,
                        bogoDiscountType: 1,
                        bogoDiscountValue: 100,
                        quantity: 0,
                        bogoMax: 0
                    };
                } else if (this.goodData.bogoSettingId && (this.currentDishStock > 1 || this.currentDishStock == Infinity)) {
                    data.getOneOrderItemDTO.quantity = this.addBogoNum > this.goodData.bogoNum ? this.goodData.bogoNum : this.addBogoNum;
                    data.needDouble = true;
                }

                this.addCart(data);
            }
            this.$emit('getNumber', this.number);
        },
        // 加入购物车
        addCart(data) {
            this.addToCart(data);
            this.$toast(this.$t('addSuccess'));
            this.type == 'cart'
                ? this.$emit('closeCart')
                : setTimeout(() => {
                    //   this.historyBack();
                      this.$router.back();
                  }, 1500);
        },
        // 更新购物车
        updateCartd(data) {
            const bogoNum = this.getBogoNum(this.goodData);
            const num = Math.floor(this.number / 2);
            const quantity = num > this.goodData.bogoMax - bogoNum ? this.goodData.bogoMax - bogoNum : num;
            if (data.newItem.getOneOrderItemDTO) {
                data.newItem.getOneOrderItemDTO.quantity = quantity;
                this.goodData.getOneOrderItemDTO.quantity = quantity;
            }

            this.replaceCartItem(data);
            this.$toast(this.$t('updateSuccess'));
            setTimeout(() => {
                // this.historyBack();
                this.$router.back();
            }, 1500);
        },
        // 获取餐品详情
        async getMealDetail() {
            try {
                showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
                // 解构出请求需要的参数
                const { mealId, merchantId, menuType } = this.goodData;
                const data = {
                    channelOrderingId: this.orderMode,
                    mealId,
                    merchantId,
                    menuType,
                    appointmentTime: this.appointmentTime
                };
                let res = {};
                if (!this.previewUrlParams.menuPreview) {
                    res = await get_meal_detail(data);
                } else {
                    res = await get_preview_meal_detail(data);
                }
                if (res.code === '200') {
                    const { name, image, description, channelIds, mealSpecificationList, basePrice, usableSaleNum, menuType } = res.data;
                    this.detailInfo = res.data;
                    if (this.detailInfo.repertoryType === 1) {
                        this.detailInfo.usableSaleNum = Infinity;
                    }
                    if (this.detailInfo.repertoryType === 2) {
                        this.detailInfo.usableSaleNum -= this.cartMealNum;
                    }
                    this.$nextTick(() => {
                        this.showFooter = true;
                    });
                    this.goodData = {
                        ...this.goodData,
                        name,
                        image,
                        description,
                        channelIds,
                        usableSaleNum,
                        menuType
                    };
                    // 第一个有值时是购物车列表点击进入 第二个则为普通的单规格或多规格餐品从餐品列表中进入 第三个为指定时间价格
                    this.price = this.goodData.price || (mealSpecificationList[0] && mealSpecificationList[0].price) || basePrice;
                    this.$nextTick(() => {
                        let data = JSON.parse(sessionStorage.getItem('query'));
                        if (data) {
                            this.goodData.materialList = data.modifierDTOList;
                        }
                    });
                    // 初始化不同规格对应不同的口味加料
                    mealSpecificationList.forEach((item) => {
                        // 初始化为空数组
                        this.materialMap.set(item.id, []);
                    });

                    // 初始化规格选项
                    this.initSpecificationId();

                    // 获取对应规格的口味加料选项
                    const { specificationId } = this.goodData;
                    const materialList = mealSpecificationList.find((item) => item.id === specificationId).materialList;
                    // 处理口味加料选中与显示数据
                    this.handerMaterialList(materialList);
                    //获取所有规格中的最小兑换积分（用于在页面底部显示积分兑换信息）
                    const havePointArray = mealSpecificationList.map((item) => item.point).filter((point) => point !== null && point !== undefined);
                    if (havePointArray.length > 0) {
                        this.minSpecificationPoint = Math.min(...mealSpecificationList.map((item) => item.point).filter((point) => point !== null && point !== undefined));
                    }
                }
            } catch (error) {
                console.error('获取餐品详情失败');
            } finally {
                closeToast();
            }
        },
        // 初始化specificationId
        initSpecificationId() {
            // 当specificationId为空代表非购物车点击进入
            if (!this.goodData.specificationId) {
                let [value] = this.radioList;
                this.radioFun(value);
            }
        },
        // 处理口味加料选项
        handerMaterialList(materialList) {
            // 验证传入参数是否符合要求
            if (!Array.isArray(materialList) || materialList.length === 0) {
                this.materialList = [];
                return;
            }
            // 选中的口味加料
            const modifierDTOList = [];
            const newMaterialList = this.handerFlavorShowType(materialList);
            // 更新口味加料
            newMaterialList.forEach((item) => {
                item.optionList.forEach((subItem) => {
                    const findItem = this.goodData.modifierDTOList.find((filItem) => filItem.modifierId === subItem.id);
                    if (findItem) {
                        subItem.quantity = findItem.quantity;
                        // 将已选中的口味加料添加到数组中
                        modifierDTOList.push(subItem);
                    }
                });
            });
            modifierDTOList.map((item) => {
                item.modifierId = item.id;
            });
            // 更新选中的口味加料
            this.goodData.modifierDTOList = modifierDTOList;
            this.materialList = materialList;
        },
        // 处理口味加料显示type
        handerFlavorShowType(materialList) {
            const newMaterialList = [...materialList];
            let type = '';
            return newMaterialList.map((item) => {
                if (item.multipleEnable === 0) {
                    // 如果之前有下拉选项之后全部显示为下拉样式
                    if (item.optionList.length > 5 || type === 'select') {
                        type = 'select';
                    } else {
                        type = 'check';
                    }
                    item.type = type;
                } else if (item.multipleEnable === 1) {
                    item.type = 'numberbox';
                }
                return item;
            });
        },
        // 获取当前餐品在cart中的下标
        getCartIndex() {
            const res = this.cart.findIndex((item) => identical(item, this.goodData));
            this.index = res;
        },
        async initData(option, isCart) {
            // 获取传递的参数
            let data = {};
            if(option) {
                if (option.isUpdate) {
                    data = JSON.parse(sessionStorage.getItem('query'));
                } else if (isCart) {
                    data = option.data;
                } else {
                    data = option.data ? JSON.parse(option.data) : {};
                }
            }
           
            // 合并参数
            this.goodData = {
                ...this.goodData,
                ...data
            };

            // 有isUpdate代表为购物车页面进入，需要进行餐品更新
            if (option?.isUpdate) {
                this.isUpdate = true;
                this.getCartIndex();
                this.number = data.quantity;
                this.point = data.point;
                this.oldNumber = data.quantity;
                this.oldSpecificationId = data.specificationId;
                this.goodData.bogoNum = data.getOneOrderItemDTO?.quantity;
                this.goodData.bogoSettingId = data.bogoSettingId;
                // 移除失效的口味加料
                this.goodData.modifierDTOList = this.goodData.modifierDTOList.filter((item) => item.modifierStatus == 0);
                this.goodData.modifierDTOList.forEach((item) => {
                    this.flavorMap.set(item.modifierId, item);
                });
            }
            // 调用请求函数
            await this.getMealDetail();
        },

        // 检测口味是否选择达标
        verifyMeal() {
            for (let index = 0; index < this.materialList.length; index++) {
                const { id, name, minNum, maxNum, optionList } = this.materialList[index];
                // 最大，最小都为null，代表不限制选择
                if (minNum === null && maxNum === null) {
                    continue;
                }

                // 计算口味加料选择的数量
                const total = optionList.reduce((acc, current) => {
                    let quantity = this.goodData.modifierDTOList.find((item) => item.modifierId === current.id)?.quantity ?? 0;
                    return quantity + acc;
                }, 0);
                let errorMessage = '';
                // 如果 maxNum 不为 null，则判断 total 是否大于 maxNum
                if (maxNum !== null && total > maxNum) {
                    errorMessage = this.$t('maxSelect', {
                        name,
                        num: maxNum
                    });
                }
                // 如果 minNum 不为 null，则判断 total 是否小于 minNum
                if (minNum !== null && total < minNum) {
                    errorMessage = this.$t('minSelect', {
                        name,
                        num: minNum
                    });
                }
                // 如果存在错误信息，则显示提示模态框并设置提示文本
                if (errorMessage) {
                    this.$refs.ToolTipModal.visible = true;
                    this.scrollToElement(id);
                    this.tipText = errorMessage;
                    return false;
                }
            }
            return true;
        },
        /**
         * 滚动页面以使指定元素可见。
         * @param {string} id - 要滚动到的元素的唯一标识符
         **/
        scrollToElement(id) {
            const ref = `titleWrp${id}`;
            const [muan] = this.$refs[ref];
            const screenHeight = window.innerHeight / 2;
            window.scrollTo({ top: muan.$el.offsetTop - screenHeight, behavior: 'smooth' }); // 滚动的实际距离
        },
        // 增加餐品数量
        addItemQuantity() {
            let bogohaveNumber = this.goodData.bogoMax - this.getBogoNum(this.goodData) > 0 ? this.goodData.bogoMax - this.getBogoNum(this.goodData) : 0;
            this.bogohaveNumber = this.goodData.bogoMax;

            if (bogohaveNumber > 0 && bogohaveNumber * 2 == this.number) {
                this.showToast = true;
            }

            // 如果库存为0 提示售罄
            if (this.currentDishStock === 0) {
                const name = this.goodData.specifications.name;
                this.$toast(`${name}已售罄`);
            }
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

.card {
    width: inherit;
    padding: 15px 10px;
    box-sizing: border-box;
    background-color: #ffffff;
    border-radius: 15px;
}

.detail {
    width: 100%;
    height: 99vh;
    background-color: #f5f5f8;
    border-radius: 15px 15px 0 0;

    box-sizing: border-box;
    overflow: auto;
    position: relative;

    &--header {
        background-color: #ffffff;
        box-shadow: 0 0.5px 0 0 rgba($color: #000000, $alpha: 0.1);
        margin-bottom: 15px;
    }

    &--content {
        padding: 0 10px 244.5px 10px;
    }

    .closeIcon {
        position: fixed;
        top: 15px;
        left: 15px;
        z-index: 88;
        margin: 0;
        padding: 0;

        .img {
            width: 30px;
            height: 30px;
        }
    }

    .detail--mealImage {
        position: relative;
        background-color: #ffffff;

        // height: calc(100vw * 2 / 3);
        > .image {
            display: block;
            width: 375px;
            height: 375px !important;
            max-width: 750px;
            max-height: 750px;
            border-radius: 15px;
        }
    }

    .detail--infoWrp {
        width: inherit;
        padding: 10px 20px 10px 20px;
        box-sizing: border-box;

        .detail--infoWrp-name {
            color: #333333;
            font-size: 20px;
            font-weight: 600;
            overflow: hidden;
            text-overflow: ellipsis;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            word-break: break-word;
            overflow-wrap: break-word;
        }

        .discountOff {
            padding: 1.5px 5px;
            background-color: #f55a56;
            color: #fefefe;
            border-radius: 5px;
            display: flex;
            align-items: center;
            width: max-content;
            margin: 5px;
        }

        .u-line-2 {
            word-break: unset;
            overflow-wrap: break-word !important;
        }

        .tag-box {
            margin: 11px 0;
            max-height: 71.5px;
            display: flex;
            flex-wrap: wrap;

            overflow-y: scroll;
            font-size: 12px;
            color: #666666;

            .tag {
                padding: 2.3px 5px;
                background-color: #f3f3f3;
                line-height: 15.5px;
                border-radius: 4px;
                margin: 0 4px 4px 0;
            }
        }

        .detail--infoWrp-remark {
            width: inherit;
            color: #999999;
            font-size: 12px;
            line-height: 17px;
            margin-top: 16px;
            position: relative;
        }

        .selected {
            width: 100%;
            @include text-ellipsis;
        }
    }

    .detail--specWrp,
    .detail--tasteWrp {
        width: 100%;
    }

    .detail--reamrkWrp {
        width: 100%;
        border: none;

        .detail--reamrkWrp--content {
            display: flex;
            flex-wrap: wrap;

            .remark-item {
                height: 21px;
                padding: 2px 5px;
                margin: 0 10px 10px 0;
                display: flex;
                align-items: center;
                font-size: 13px;
                color: #666;
                border-radius: 4px;
                box-sizing: border-box;
                background-color: #f5f5f8;
                line-height: 17px;
            }

            .item-active {
                border: 0.5px solid #ff3a3a;
                color: #ff3a3a;
            }
        }

        .detail--reamrkWrp-input {
            height: 56px;
            width: 100%;
            padding: 13.8px 15px;
            margin-bottom: 10px;
            font-size: 16px;
            color: #333333;
            border: 0.5px solid #dcdcdf;
            border-radius: 10px;
            box-sizing: border-box;
            outline: none;

            &::placeholder {
                color: #B3B3B3;
                font-size: 16px;
            }
        }
    }
}

.buyOneGetOne {
    width: fit-content;
    height: 20px;
    margin: 5px 0 4px 0;
    padding-right: 7px;
    padding-left: 7px;
    padding-bottom: 2px;
    box-sizing: border-box;
    color: #f8e891;
    background-image: url('@/assets/images/order/buyOneGoOne.svg');
    background-repeat: no-repeat;
    background-position: right center;
    /* 靠右对齐 */
    background-size: auto 100%;
    /* 高度撑满，宽度按比例缩放 */
    display: flex;
    align-items: center;
    border-radius: 4px;
    font-size: 11px;
}

.someBuyOneGetOne {
    margin: 5px 0 8px 0;
    width: fit-content;
    padding: 1.5px 6px;
    color: #6c2f00;
    background-color: #ffe5ac;
    border-radius: 5px;
    font-size: 11px;
}

.points-wrp {
    width: 100%;
    border-radius: 15px;
    border: 1px solid #ffcfe5;
    background-color: #ffedf5;
    padding: 10px;
    box-sizing: border-box;
    margin-top: 15px;

    .label {
        width: 100%;
        display: flex;
        justify-content: space-between;
        align-items: center;

        .text {
            font-size: 14px;
            font-weight: bold;
            color: #333333;
        }

        .points {
            color: #ff52a1;
            font-size: 12px;
        }
    }

    .tips {
        font-size: 12px;
        color: #666666;
        margin-top: 7px;
    }
}

.mt-32 {
    margin-top: 16px;
}

.mb-200 {
    padding-bottom: 130px;
}

.warp {
    width: 343px;
    min-height: 213.5px;
    padding: 0 16px 32px;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    background-color: #fff;
    border-radius: 8px;
    box-sizing: border-box;
}

.top {
    width: 343px;
    min-height: 54px;
    margin-bottom: 32px;
    padding: 0 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e6e6e6;
    box-sizing: border-box;

    .title {
        font-size: 18px;
        font-weight: 600;
        color: #333;
    }

    .icon {
        width: 24px;
        height: 24px;

        .image {
            width: 100%;
            height: 100%;
        }
    }
}

.content {
    flex: 1;
    margin-bottom: 32px;
    display: flex;
    justify-content: center;
    flex-direction: column;
    font-size: 16px;
    color: #333;

    .text {
        font-size: 14px;
        color: #999;
    }
}

.rect {
    width: 100px;
    padding: 10px 12px;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
    color: #fff;
    background-color: #7469f4;
    border-radius: 21px;
}
</style>
