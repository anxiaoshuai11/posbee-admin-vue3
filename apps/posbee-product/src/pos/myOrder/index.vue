<template>
    <div class="order">
        <NavBar :title="$t('myOrders')" :isBackIcon="false">
            <template #right>
                <div class="modeWrp" role="button" @click="option">
                    <span class="text">{{ active }}</span>
                    <img class="icon" src="../../assets/images/address/icon_bottom.png" alt="address icon" />
                </div>
            </template>
        </NavBar>
        <div class="content">
            <van-pull-refresh v-model="isRefreshing" @refresh="onPullDownRefresh">
                <van-list
                    v-model:loading="listLoading"
                    :finished="finished"
                    :immediate-check="false"
                    :loading-text="$t('loading')"
                    :finished-text="orderList.length >= 20 ? $t('noMoreItems') : ''"
                    @load="onListLoad"
                >
                    <div class="content--itemWrp" v-for="(item, index) in orderList" :key="index">
                        <div class="content--itemWrp--headerWrp" role="button" @click="toDetail(item.orderId)">
                            <div class="content--itemWrp--headerWrp--left">
                                <img :src="getOrderTypeImage(item.orderType)" alt="" />
                                <div class="content--itemWrp--headerWrp--titleWrp">
                                    <div class="title">{{ filterOrderType(item.orderType) }}</div>
                                    <div class="time">{{ intlDateTimeFormat({ timestamp: item.createTime, format: 'MM/DD/YYYY hh:mm A' }) }}</div>
                                </div>
                            </div>
                            <div class="content--itemWrp--headerWrp-status" :style="{ color: statusColor(item) }">{{ orderStatusFilter(item.orderStatus) }}</div>
                        </div>
                        <!-- <Thumbnail></Thumbnail> -->
                        <!-- <Normal></Normal> -->
                        <PlainText :mealList="item.orderMealInfoVOList" :orderNum="item.orderNum" @click="toDetail(item.orderId)"></PlainText>
                        <img class="content--itemWrp--liner" src="@/assets/images/order/liner.svg" alt="" />
                        <div class="content--itemWrp--footer">
                            <div>
                                <span class="content--itemWrp--footer--total">{{ $t('total') }}</span>
                                <span class="content--itemWrp--footer--price">${{ numberFilter(item.totalAmount, "00") }}</span>
                            </div>
                            <div class="content--itemWrp--btnWrp" v-if="showReorderButton(item.orderStatus)" @click="again(item.orderMealInfoVOList, item.orderType)">
                                <button type="button" class="btn">{{ $t('reorder') }}</button>
                            </div>
                        </div>
                    </div>
                </van-list>
            </van-pull-refresh>
            <!-- <u-empty v-if="orderList.length === 0" :text="$t('emptyOrder')" mode="order" icon="http://cdn.uviewui.com/uview/empty/order.png"></u-empty> -->
            <div v-if="orderList.length === 0" class="empty">
                <img class="empty_img" src="../../assets/images/common/noOrder.png" />
                <span class="empty_text">{{ $t('emptyOrder') }}</span>
            </div>
        </div>
        <ActionSheet ref="ActionSheet" :optionList="optionList" @clickItem="select"></ActionSheet>
    </div>
</template>

<script>
import Thumbnail from './components/Thumbnail.vue';
import Normal from './components/Normal.vue';
import PlainText from './components/PlainText.vue';
import NavBar from '@/components/NavBar/NavBar.vue';
import ActionSheet from '@/components/ActionSheet/ActionSheet.vue';
import { get_order_list } from '@/api/modules/order.js';

const orderTypeImages = import.meta.glob('@/assets/images/order/orderType*.svg', { eager: true, import: 'default' })
import { List, PullRefresh, showLoadingToast, closeToast } from 'vant';
import 'vant/es/list/style';
import 'vant/es/pull-refresh/style';
import { identical, calculateTotalPrice } from '@/utils/index.js';
import { intlDateTimeFormat } from '@/utils/time.js';
// 导入过滤器
import { orderStatusFilter } from '@/utils/filter.js';
import { useMainStore } from '@/store'
import { useMerchaStore } from '@/store/mercha'
import { useLanguageStore } from '@/store/language'
import { useSettingStore } from '@/store/setting'
export default {
    components: {
        NavBar,
        Thumbnail,
        Normal,
        PlainText,
        ActionSheet,
        [List.name]: List,
        [PullRefresh.name]: PullRefresh
    },
    data() {
        return {
            pageNum: 1,
            pageSize: 20,
            hasMore: true,
            total: 0,
            totalPage: 1,
            // 订单列表
            orderList: [],
            orderType: '',
            // 加载状态
            status: 'loadmore',
            listLoading: false,
            finished: false,
            isRefreshing: false,
            active: this.$t('allOrders'),
            newCart: [],
            // 时间累加
            timestampCounter: 0
        };
    },
    computed: {
        cart() { return useMainStore().cart },
        languageDiningList() { return useLanguageStore().languageDiningList },
        functionSwitch() { return useSettingStore().functionSwitch },
        merchantDetail() { return useMainStore().merchantDetail },
        uselanguageDiningList() { return useLanguageStore().uselanguageDiningList },
        optionList() {
            let arr = [
                {
                    title: this.$t('allOrders'),
                    name: this.$t('allOrders'),
                    key: 0
                }
            ];
            let newArr = this.uselanguageDiningList
                .filter((item) => item)
                .map((v) => {
                    v.title = v.name;
                    v.key = v.id;
                    return v;
                });
            return arr.concat(newArr);
        },
        // 是否显示再来一单按钮
        showReorderButton() {
            return (orderStatus) => {
                // 启用的多语言就餐列表数量至少一个
                // 订单状态 不为已交付
                // 线上点餐功能需要开启
                return this.uselanguageDiningList.length > 0 && orderStatus !== 6 && this.functionSwitch.merchantOnlineOrdering === 1;
            };
        }
    },
    mounted() {
        this.active = this.$t('allOrders');
        this.pageNum = 1;
        this.orderList = [];
        this.hasMore = true;
        this.initData();
    },
    methods: {
        orderStatusFilter,
        // 下拉刷新
        onPullDownRefresh() {
            this.pageNum = 1;
            this.orderList = [];
            this.hasMore = true;
            this.finished = false;
            this.listLoading = true;
            const params = this.getParams();
            this.getOrderList(params);
        },
        // 上拉加载
        onReachBottom() {
            this.onListLoad();
        },
        onListLoad() {
            if (this.pageNum === this.totalPage) {
                this.status = 'nomore';
                this.finished = true;
                return;
            }
            if (this.orderList.length === this.total) {
                this.status = 'nomore';
                this.finished = true;
                return;
            }
            if (this.hasMore) {
                this.listLoading = true;
                this.pageNum += 1;
                const params = this.getParams();
                this.getOrderList(params);
            }
        },
        getOrderTypeImage(type) {
            const key = `/src/assets/images/order/orderType${type}.svg`
            return orderTypeImages[key] || ''
        },
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args) },
        setOrderMode(...args) { return useMerchaStore().setOrderMode(...args) },
        postCart(...args) { return useMainStore().postCart(...args) },
        intlDateTimeFormat,
        // 获取订单列表
        async getOrderList(params) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: false, duration: 0 });
            this.status = 'loading';
            this.hasMore = false;
            get_order_list(params).then((res) => {
                if (res.code === '200') {
                    this.total = res.data.total;
                    this.totalPage = res.data.totalPage;
                    this.orderList = [...this.orderList, ...res.data.list];
                } else {
                    // 非二百清空
                    this.orderList = [];
                }
            }).finally(() => {
                closeToast();
                if (this.pageNum >= this.totalPage || this.orderList.length >= this.total) {
                    this.finished = true;
                } else {
                    this.finished = false;
                }
                this.listLoading = false;
                this.isRefreshing = false;
                this.status = 'loadmore';
                this.hasMore = true;
                //不兼容先注释
                // uni.stopPullDownRefresh();
            });
        },
        initData() {
            const params = this.getParams();
            this.getOrderList(params);
            this.newCart = this.cart;
        },
        getParams() {
            const merchantId = this.merchantDetail.merchantId;
            const { pageNum, pageSize } = this;
            const params = {
                merchantId,
                pageNum,
                pageSize,
                orderType: this.orderType
            };
            return params;
        },
        // 跳转到详情页
        toDetail(orderId) {
            this.$gtagFun('type_MyOrderToOrderDetail');
            this.$router.push({
                path: '/pos/orderDetail/index',
                query: {
                    orderId: orderId
                }
            });
        },
        // 筛选出订单类型
        filterOrderType(id) {
            const { name } = this.languageDiningList.find((item) => item.id === id);
            return name;
        },
        // 再来一单
        async again(list, type) {
            this.$gtagFun('type_MyOrderToAnotherOrder');
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            const newList = list
                .filter((item) => item.paymentCurrency == 1 && !item.spendRewardId)
                .map((item) => {
                    return this.handleParam(item, type);
                });

            // 循环需要添加到购物车的餐品
            newList.forEach((item) => {
                // 调用添加函数
                this.addToCart(item);
            });
            this.newCart.map((item) => {
                item.mealStatus = 0;
                item.modifierDTOList.map((v) => {
                    v.modifierStatus = 0;
                });
            });

            // 处理完完毕后修改购物车
            this.setCartToStorage(this.newCart);
            // 修改就餐方式为订单同类型的方式
            this.setOrderMode(type);
            await this.postCart(this.newCart);
            closeToast();
            this.$router.push({
                path: '/pos/order/index',
                query: {
                    channelOrderingId: type,
                    showCart: true
                }
            });
        },
        // 处理数据格式
        handleParam(item, type) {
            // 筛选出需要的数组并重新命名属性
            let modifierDTOList = item.orderModifierInfoVOList.map((v) => {
                v.name = v.modifierName;
                v.id = v.modifierOptionId;
                v.modifierId = v.modifierOptionId;
                v.price = v.unitAmount;
                v.quantity = v.quantity / item.quantity;
                return v;
            });
            // 获取餐品总价格
            let sum = calculateTotalPrice(item.unitPrice, modifierDTOList, item.quantity);
            // 定义规格对象
            let specifications = item.mealSpecification
                ? item.mealSpecification
                : {
                      id: '',
                      name: '',
                      price: item.unitPrice
                  };
            // 生成新的时间戳，确保唯一性
            let currentTime = this.$dayjs().valueOf() + this.timestampCounter++;
            // 构建处理后的商品对象
            let good = {
                mealId: item.mealId,
                menuId: item.menuId,
                menuMealId: item.mealMenuId,
                merchantId: item.merchantId,
                image: item.image,
                note: item.note,
                name: item.mealName,
                price: item.unitPrice,
                quantity: item.quantity,
                specificationId: item.specificationId,
                specifications,
                channelOrderingId: type,
                addTime: currentTime,
                modifierDTOList,
                totalPrice: sum,
                channelIds: item.channelIds,
                menuType: item.menuType,
                mealStatus: 0,
                paymentCurrency: item.paymentCurrency,
                point: item.point,
                happyHourDiscountRate: item.happyHourDiscountRate,
                happyHourSceneType: item.happyHourSceneType,
                happyHourSettingId: item.happyHourSettingId,
                priceBeforeHappyHour: item.priceBeforeHappyHour
            };
            return good;
        },
        // 点击分类触发
        option() {
            this.$gtagFun('type_MyOrderSwitchMeal');
            this.$refs['ActionSheet'].visible = true;
        },
        // 选项框点击函数
        select(e) {
            this.active = e.name || e.title;
            this.orderType = e.key;
            if (e.key === 0) {
                this.orderType = '';
            }
            this.pageNum = 1;
            this.orderList = [];
            this.finished = false;
            this.listLoading = true;
            const params = this.getParams();
            this.getOrderList(params);
        },
        // 添加餐品
        addToCart(goods) {
            // 默认是新增
            let isNew = true;
            // 新购物车
            let newCart = this.newCart.map((item) => {
                let is = identical(item, goods);
                if (identical(item, goods)) {
                    // 当前数量 +1
                    item.quantity += 1;
                    // 口味 + 规格的价格 * 当前数量 等于总价格
                    let sum = calculateTotalPrice(item.price, item.modifierDTOList, item.quantity);
                    item.totalPrice = sum;
                    // 有相同不添加到购物车
                    isNew = false;
                    return item;
                }
                return item;
            });
            // isNew 为 true代表为新值 进行添加 当购物车没有数据时直接添加
            if (isNew || this.newCart.length === 0) {
                newCart.push(goods);
            }
            this.newCart = newCart;
        },
        statusColor(item) {
            let orderStatus = item?.orderStatus;
            if ([1, 2, 3, 4, 5, 10].includes(orderStatus)) {
                return '#61C893';
            } else if (orderStatus == 7) {
                return '#FF7B2F';
            } else {
                return '#333333';
            }
        }
        // 筛选出订单状态
        // orderStatusFilter(orderStatus) {
        // 	return orderStatusFilter(orderStatus)
        // },
    }
};
</script>

<style lang="scss" scoped>
.order {
    width: 100%;
    min-height: 100vh;
    padding-bottom: 10px;
    background-color: #f7f7f7;
}

.modeWrp {
    width: fit-content;
    height: 32px;
    padding: 0 16px;
    box-sizing: border-box;
    background-color: #f5f5f5;
    border-radius: 14px;
    margin-right: 16px;
    display: flex;
    align-items: center;

    .text {
        font-weight: bold;
        font-size: 16px;
        line-height: 20px;
        color: #333333;
        margin-right: 8px;
    }

    .icon {
        width: 12px;
        height: 12px;
    }
}

.content {
    width: inherit;
    padding: 12px 16px 0 16px;
    box-sizing: border-box;

    &--itemWrp {
        width: 100%;
        margin-bottom: 12px;
        padding: 16px;
        box-sizing: border-box;
        background-color: #ffffff;
        border-radius: 8px;

        &--headerWrp {
            width: inherit;
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            &--left {
                display: flex;
                img {
                    width: 40px;
                    height: 40px;
                    margin-right: 10px;
                }
            }
            &--titleWrp {
                width: 80%;
                .title {
                    font-weight: 600;
                    font-size: 18px;
                    color: #333333;
                    margin-bottom: 4px;
                }

                .time {
                    font-weight: 400;
                    font-size: 13px;
                    color: #999999;
                }
            }

            &-status {
                text-align: right;
                font-size: 16px;
            }
            .fontGray {
                color: #b9b9b9 !important;
            }
        }
        &--liner {
            width: 100%;
            margin: 10px 0;
        }
        &--footer {
            display: flex;
            justify-content: space-between;

            align-items: center;
            &--total {
                font-weight: 600;
                font-size: 16px;
            }
            &--price {
                font-size: 20px;
                margin-left: 5px;
                font-weight: 600;
            }
        }
        &--btnWrp {
            .btn {
                height: 35px;
                background-color: #fff;
                padding: 6.5px 15px;
                color: #7469f4;
                border-radius: 20px;
                border: 0.5px solid #7469f4;
            }
        }
    }
}

.empty {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    margin-top: 35vh;
    &_img {
        width: 90px;
        height: 90px;
    }
    &_text {
        color: #b9b9b9;
        font-size: 16px;
        line-height: 22px;
        margin-top: 5px;
    }
}

.line {
    width: 100%;
    height: 0.5px;
    background-color: #e6e6e6;
}

.mt-32 {
    margin-top: 16px;
}
</style>
