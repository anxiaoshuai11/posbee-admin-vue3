<template>
    <div class="shop">
        <!-- 导航栏 -->
        <NavBar :showContent="false">
            <template #content>
                <!-- <div class="goBack" v-if="showGoBack" @click="goBackFun">
					<img class="icon" src="../../assets/images/common/icon_arrow_left.svg"
						@click="goBackFun" />
				</div> -->
                <span class="shop-title" :style="titleStyle">{{ $t('cart') }}</span>
                <!-- <div class="shop--modeWrp" v-if="!+merchantInfo.orderAheadEnable" @click="showOption=true"> -->
                <div class="shop--modeWrp" v-if="isBringMeal" role="button" @click="toRepast">
                    <div class="text">{{ orderMethod }}</div>
                    <img class="image" src="../../assets/images/common/icon_dropdown.png" alt="dropdown" />
                </div>
                <div class="shop--before" role="button" v-else @click="toRepast">
                    <div class="title--box">
                        <div class="title">
                            {{ orderMethod }}
                        </div>
                        <div class="image">
                            <img class="image" src="@/assets/images/common/icon_right.png" alt="right icon" />
                        </div>
                    </div>
                    <div class="vicetitle">
                        {{ appointment }}
                    </div>
                </div>
                <div class="shop-emptyBtn" @click="clickClear">{{ $t('clearCart') }}</div>
            </template>
        </NavBar>
        <!-- 餐品区域 -->
        <div class="shop--contentWrp">
            <!-- 可用餐品 -->
            <template v-if="usableCart.length">
                <div class="shop--contentWrp--ulWrp">
                    <template v-for="(item, index) in usableCart" :key="index">
                        <ShopItem
                            :ref="'ShopItem' + index"
                            :cartItem="item"
                            :show="show"
                            :needless="merchantInfo.itemNoteEnable"
                            @delete="removeMeal"
                            @remarkBtn="remarkBtn"
                            @numberChange="numberChange"
                            @toDetail="toDetail"
                        ></ShopItem>
                    </template>
                    <button class="shop--contentWrp--ulWrp--continueAdd" @click="toOrder">{{ $t('continueToAdd') }}</button>
                </div>
            </template>
            <!-- 不可用餐品 -->
            <template v-if="cannotMealList.length">
                <div class="shop--contentWrp-unavailableTitle">
                    {{ $t('unavailableProducts') }}
                </div>
                <div class="shop--contentWrp--unavailableWrp">
                    <ShopItem
                        v-for="(item, index) in cannotMealList"
                        :key="index"
                        :cartItem="item"
                        :show="show"
                        @delete="removeMeal"
                        @remarkBtn="remarkBtn"
                        @numberChange="numberChange"
                        @toDetail="toDetail"
                    ></ShopItem>
                </div>
            </template>
        </div>
        <div class="empty-state" style="display:flex;flex-direction:column;align-items:center;padding:40px;"><img v-if="'@/assets/images/shopping/icon_cart_empty.png'" :src="'@/assets/images/shopping/icon_cart_empty.png'" style="width:120px;height:119px;" alt="empty" /><span style="margin-top:10px;color:#999;">{{ $t('noDishesAvailable') }}</span></div>
        <!-- 提示对话框 -->
        <DialogDodal ref="DialogDodal" :confirmBtnText="$t('confirm')" :cancelBtnText="$t('cancel')" @confirm="confirmRemove" @close="closeRemove">{{ $t('confirmDeleteDish') }}</DialogDodal>
        <DialogDodal ref="RemoveDodal" :confirmBtnText="$t('confirm')" :cancelBtnText="$t('cancel')" @confirm="clearCart(), ($refs.RemoveDodal.visible = false)">
            {{ $t('confirmClearCart') }}
        </DialogDodal>
        <!-- 餐品发生变动弹框 -->
        <ChangeModal ref="ChangeModal" />
        <!-- 不在营业时间弹框 -->
        <Popup v-model:show="popupShow" />
        <CartModal ref="CartModal" @confirm="toRepast"></CartModal>
        <!-- 提醒选择地址弹框 -->
        <AddresModal ref="noAddresModal" @confirm="toAddres"></AddresModal>
        <AddresModal ref="exceedAddresModal" @confirm="toAddres">{{ $t('deliveryAddressOutOfRange') }}</AddresModal>
        <!-- 底部结算区域 -->
        <ShopFooter :tarBar="tarBar" :orderMode="orderMode" @clickSettle="gotoresult"></ShopFooter>
        <!-- 备注 -->
        <RemarkModal ref="RemarkModal" :quickTabList="quickTabList" @BtnFun="updateCart"></RemarkModal>
        <!-- 就餐方式菜单 -->
        <!-- TODO: replace u-action-sheet with custom implementation -->
    </div>
</template>

<script>
import ShopFooter from './components/Footer.vue';
import { useMainStore, useLanguageStore, useMearchaStore } from '@/store';
import ChangeModal from './components/ChangeModal.vue';
import Popup from '@/pos/order/components/Popup.vue';
import { cart_get, examineCart, getPickType } from '@/api/modules/cart.js';
import { showLoadingToast, closeToast } from 'vant';
import { quickTabsList } from '@/api/modules/meal.js';
import { onlineOrderDistanceCheck } from '@/api/modules/address.js';
import { repetitionValue } from '@/utils/index.js';
import AddresModal from './components/AddresModal.vue';
import { intlDateTimeFormat } from '@/utils/time.js';
export default {
    components: {
        ShopFooter,
        ChangeModal,
        AddresModal,
        Popup
    },
    props: {
        tarBar: {
            type: Boolean,
            default: true
        },
        //显示返回按钮
        showGoBack: {
            type: Boolean,
            default: false
        }
    },
    data() {
        return {
            modeVisible: false,
            modeOption: [],
            dropdownStyle: 'width: 110px;',
            channelOrderingId: '',
            // 控制弹框显示
            show: false,
            // 需要移除的id
            removeId: 0,
            // 需要更新备注的id
            remarkId: 0,
            // 取餐方式id
            orderId: 2,
            // 是否显示选项框
            showOption: false,
            // 快速备注列表
            quickTabList: [],
            // 最低配送金额
            minDeliveryAmount: 0,
            // 控制不在营业时间弹框显示
            popupShow: false
        };
    },
    computed: {
        merchantInfo() { return useMainStore().merchantInfo; },
        cart() { return useMainStore().cart; },
        userInfo() { return useMainStore().userInfo; },
        isLogin() { return useMainStore().isLogin; },
        takeoutTime() { return useMearchaStore().takeoutTime; },
        expectedPickupTime() { return useMearchaStore().expectedPickupTime; },
        languageDiningList() { return useLanguageStore().languageDiningList; },
        diningStyleVO() { return useMainStore().diningStyleVO; },
        appointmentTime() { return useMainStore().appointmentTime; },
        orderMode() { return useMainStore().orderMode; },
        deliveryAddress() { return useMainStore().deliveryAddress; },
        usableCart() { return useMainStore().usableCart; },
        totalCartMoney() { return useMainStore().totalCartMoney; },
        presenTime() { return useMainStore().presenTime; },
        invalidTimeText() {
            return this.orderMode === 2 ? '当前选择的预计送达时间无效' : '当前选择的预计取餐时间无效';
        },
        titleStyle() {
            return this.showGoBack ? 'padding-left: 4px;' : 'padding-left: 16px;';
        },
        // 当前非当前就餐方式的餐品
        cannotMealList() {
            let newcart = [];
            if (this.cart.length) {
                newcart = this.cart.filter((v) => {
                    if (v?.modifierAvailableVOList?.length) {
                        return v.modifierAvailableVOList.some((item) => item.modifierStatus === 4);
                    }
                    if (!v.channelIds.includes(this.orderMode) || v.mealStatus == 3) {
                        return v;
                    }
                });
            }
            return newcart;
        },
        // 取餐方式
        orderMethod() {
            let [item] = this.languageDiningList.filter((v) => v.id === this.orderMode);
            if (item) {
                return item.name;
            }
            return this.$t('diningMethod');
        },
        appointment() {
            let value;
            let time = this.appointmentTime ? this.appointmentTime : this.presenTime;
            if (time) {
                value = intlDateTimeFormat({ timestamp: time, format: 'MM/DD hh:mm A' });
            } else {
                value = this.$t('immediate');
            }
            return value;
        },
        isBringMeal() {
            if (!+this.merchantInfo.orderAheadEnable) {
                return true;
            }
            return false;
        }
    },
    watch: {
        // 监听预计时间变化
        appointmentTime(newVal, oldVal) {
            this.refreshCart();
        },
        orderMode() {
            this.refreshCart();
        }
    },
    mounted() {
        // 获取当前选中的取餐方式
        // let [item] = this.diningStyleVO.filter((v) => v.id === this.orderMode)
        // this.orderId = item.id
        if (this.isLogin) {
            this.getCart();
        }
        this.gatQuickTabsList();
        // 调用刷新购物车函数
        this.refreshCart();
    },
    methods: {
        removeCart(...args) { return useMainStore().removeCart(...args); },
        renewalCart(...args) { return useMainStore().renewalCart(...args); },
        clearCart(...args) { return useMainStore().clearCart(...args); },
        setCartToStorage(...args) { return useMainStore().setCartToStorage(...args); },
        mergeDuplicates(...args) { return useMainStore().mergeDuplicates(...args); },
        setOrderMode(...args) { return useMearchaStore().setOrderMode(...args); },
        goBackFun() {
            // this.historyBack();
            this.$router.back()
        },
        remarkBtn(id) {
            this.remarkId = id;
            this.$refs['RemarkModal'].remark = id.note;
            this.$refs['RemarkModal'].visible = true;
        },
        // 跳转到更换点餐页
        toRepast() {
            this.$gtagFun('type_CartToRepast');
            this.$router.push('/pos/repast/repast');
        },
        // 跳转到点餐页(继续加购按钮)
        toOrder() {
            this.$gtagFun('type_CartAddPurchase');
            this.$router.push(`/pos/order/index?channelOrderingId=${this.orderMode}`);
        },
        // 跳转到选择地址页
        toAddres() {
            this.$router.push('/pos/address/index?select=2');
        },
        // 刷新购物车
        async refreshCart() {
            // if (this.usableCart.length === 0) {
            // 	return
            // }
            let data = await this.disposeData(this.cart);
            await this.clickSettle(data);
        },
        // 处理购物车数据
        async disposeData(orderItemList) {
            // 处理数据
            let data = {
                merchantId: this.merchantInfo.merchantId,
                orderItemList,
                orderType: this.orderMode,
                pointRedeem: false,
                tipAmount: 0,
                tipPercent: 0,
                tipType: 0,
                mobile: this.userInfo.mobile ? this.userInfo.mobile : '',
                userId: this.userInfo.id ? this.userInfo.id : '',
                username: this.userInfo.username ? this.userInfo.username : ''
            };
            // 就餐方式为外卖
            if (this.orderMode === 2) {
                if (!this.deliveryAddress.mapDetail) {
                    this.$refs['noAddresModal'].visible = true;
                    return;
                }
                // 校验地址是否在配送范围内
                if (await this.getonlineOrderDistanceCheck(this.deliveryAddress.mapDetail)) {
                    this.$refs['exceedAddresModal'].visible = true;
                    return;
                }
                // 提取出地址信息
                const { mapDetail, buildingName } = this.deliveryAddress;
                data.addr = mapDetail + buildingName;
            }
            // 开启预约点餐
            if (this.merchantInfo.orderAheadEnable) {
                // 存在营业时间进行赋值操作
                if (this.appointmentTime) {
                    data.appointmentTime = this.appointmentTime;
                }
                // 需要减去的分钟
                let minute;
                // 外卖需要减去地址的配送时间
                if (this.orderMode === 2) {
                    minute = this.takeoutTime;
                } else {
                    // 不是外卖只减去订单配送时间
                    minute = this.expectedPickupTime;
                }
                let date = this.$dayjs(this.appointmentTime).subtract(minute, 'minute');
                // 判断营业时间是否存在 并且预约时间不能在当前时间之前
                if (this.appointmentTime && !this.$dayjs().isSameOrBefore(date)) {
                    this.$refs['CartModal'].visible = true;
                    return;
                }
            }
            return data;
        },
        // 校验购物车
        async clickSettle(data) {
            showLoadingToast({ message: this.$t('loading'), forbidClick: true, duration: 0 });
            // 封装promise
            return new Promise(async (resolve, reject) => {
                try {
                    const res = await examineCart(data);
                    // 购物车检查通过返回请求成功数据
                    if (res.code == 200) {
                        // 合并服务端的最新数据
                        this.updateMenu(res.data.mealStatusVO.mealItemVOList);
                        resolve(res);
                    }
                    // 购物车发生变动
                    if (res.code == 10001) {
                        // 检查未通过，更新本地数据
                        this.$refs['ChangeModal'].visible = true;
                        // 遍历查找出需要更新的数据
                        const changeArr = JSON.parse(res.data);
                        // 删除后台已经删除的餐品
                        await this.filterAndSetCart(changeArr);
                        // 合并服务端的最新数据
                        this.updateMenu(changeArr);

                        reject(res);
                    }
                } catch (e) {
                    throw new Error('校验购物车失败', e);
                    // 报错返回失败
                    reject(e);
                } finally {
                    closeToast();
                }
            }).finally(() => {
                closeToast();
            });
        },
        // 根据给定条件筛选数组项，并更新 cart 中的数据
        filterAndSetCart(changeArr) {
            // 使用 filter 方法筛选出符合条件的项
            const newCart = this.cart.filter((item) => changeArr.some((changeItem) => changeItem.mealId === item.mealId));
            // 将筛选后的结果更新到 cart 中
            this.setCartToStorage(newCart);
        },
        // 传入一个数组，进行合并
        updateMenu(changeArr) {
            // 在 changeArr 数组中查找与 cart 中的项匹配的对象
            const newArr = this.cart
                .map((item, index) => {
                    // const matchingObj = changeArr.find((obj2) => obj2.mealId === item.mealId)
                    // 查找对应索引的对象
                    const matchingObj = changeArr[index];
                    // 如果 mealId 不匹配，返回 undefined
                    if (matchingObj?.mealId !== item.mealId) {
                        return;
                    }
                    // 处理菜单项目上的重复值
                    let value = {
                        ...item,
                        ...matchingObj
                    };
                    return repetitionValue(value);
                })
                .filter((item) => item); // 去除 undefined 值
            // 处理新数组中的重复项目
            this.mergeDuplicates([...newArr]);
        },
        // 去结算
        async gotoresult() {
            this.$gtagFun('type_CartToSettle');
            try {
                // 不在营业时间，没有选择预约时间，或者当前时间超过预约时间
                if ((!this.merchantInfo.onlineOrderTimeEnable && !this.appointmentTime) || this.$dayjs().isAfter(this.appointmentTime)) {
                    this.popupShow = true;
                    return;
                }
                if (this.usableCart.length === 0) {
                    this.$toast('请添加可用餐品');
                    return;
                }
                // 获取购物车参数
                let data = await this.disposeData(this.usableCart);
                // 调用购物车接口
                const res = await this.clickSettle(data);
                if (res.code == 200) {
                    // 将参数存入本地
                    sessionStorage.setItem('query', JSON.stringify(res.data));
                    this.$router.push('/pos/confirm/index');
                }
            } catch (e) {
                //TODO handle the exception
                throw new Error('购物车参数或购物车数据有变动', e);
            }
        },

        // 清空购物车函数
        clickClear() {
            this.$gtagFun('type_ClearCart');
            this.$refs.RemoveDodal.visible = true;
            // uni.showModal({
            // 	title: '提示',
            // 	content: '确定要清空购物车吗？',
            // 	success: (res) => {
            // 		if (res.confirm) {
            // 			this.clearCart()
            // 		} else if (res.cancel) {
            // 			console.log('用户点击取消')
            // 		}
            // 	},
            // })
        },
        // 提货类型选择器点击函数
        changeOrderMethod(e) {
            // 提取出对应的 id 用于筛选餐品
            this.orderId = e.id;
            // 修改vuex中的就餐方式
            this.setOrderMode(e.id);
        },
        // 点击餐品加号触发的函数
        numberChange(good) {
            this.$gtagFun('type_ChangeCartMealNum');
            // 调用vuex更新购物车元素的方法
            this.renewalCart(good);
        },
        // 跳转到餐品详情页
        toDetail() {
            this.$gtagFun('type_CartToMealDetail');
            this.$router.push(`/pos/mealDetail/index?isUpdate=true`);
        },
        // 获取购物车列表
        async getCart() {
            try {
                const res = await cart_get({
                    merchantId: this.merchantInfo.merchantId
                });
                let cartInfo = JSON.parse(res.data.cartInfo);
                //如果cartInfo是对象，并且对象为空，则设置为空数组
                if(typeof cartInfo === 'object' && Object.keys(cartInfo).length === 0) {
                    cartInfo = [];
                }
                // 后端数据是JSON需要转义
                if (res.data.cartInfo === null) {
                    cartInfo = [];
                }
                this.setCartToStorage(cartInfo);
            } catch (e) {
                //TODO handle the exception
                console.log('获取购物车列表失败');
            }
        },
        /**
         * 删除餐品
         */
        removeMeal(e) {
            if (e.quantity === 0) {
                //餐品数量减到0
                this.$gtagFun('type_ReduceCartMeal');
            } else {
                //左滑删除餐品
                this.$gtagFun('type_DeleteCartMeal');
            }
            this.show = e.show;
            this.$refs['DialogDodal'].visible = e.show;
            this.removeId = e.cartItem;
        },
        // 点击确认按钮触发的函数
        confirmRemove() {
            this.$gtagFun('type_ConfirmDelCartMeal');
            // 关闭弹框
            this.$refs['DialogDodal'].visible = false;
            // 调用vuex同步方法移除对于的餐品
            this.removeCart(this.removeId);
        },
        // 取消删除
        closeRemove() {
            this.show = false;
        },
        // 备注确认后更新指定元素
        updateCart(remark) {
            this.remarkId.note = remark;
            // 调用vuex中更新元素方法
            this.renewalCart(this.remarkId);
        },
        /** 获取快速备注列表 */
        async gatQuickTabsList() {
            try {
                const res = await quickTabsList({
                    merchantId: this.merchantInfo.merchantId,
                    type: 1
                });
                this.quickTabList = res.data;
            } catch (e) {
                //TODO handle the exception
                console.log('获取快速备注列表失败');
            }
        },
        // 校验外卖地址距离
        getonlineOrderDistanceCheck(userAddr) {
            return new Promise(async (resolve, reject) => {
                try {
                    const data = {
                        merchantId: this.merchantInfo.merchantId,
                        userAddr
                    };
                    const res = await onlineOrderDistanceCheck(data);
                    // 如果不满足条件返回true
                    if (res.code == 500) {
                        resolve(true);
                    }
                    resolve(false);
                } catch (error) {}
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.shop {
    width: 100%;
    min-height: 100%;
    background-color: #f7f7f7;
    position: relative;

    .goBack {
        width: 38px;
        height: inherit;
        display: flex;
        align-items: center;
        justify-content: flex-end;

        .icon {
            width: 22px;
            height: 22px;
        }
    }

    &-title {
        font-size: 20px;
        font-weight: bold;
        line-height: 23px;
        margin-right: 16px;
        padding-left: 16px;
    }

    &--modeWrp {
        min-width: 86px;
        height: 26px;
        background-color: #ff3a3a;
        border-radius: 14px;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        position: relative;
        padding-right: 37px;
        padding-left: 24px;
        box-sizing: border-box;

        .text {
            font-size: 13px;
            font-weight: 400;
            color: #ffffff;
            line-height: 18px;
        }

        .image {
            width: 12px;
            height: 12px;
            margin: 0;
            position: absolute;
            right: 10px;
            top: 7px;
        }
    }

    &--before {
        flex: 1;
        text-align: center;

        & > .title--box {
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 14px;
            font-family: 600;
            color: #333333;

            .image {
                width: 16px;
                height: 16px;
            }
        }

        & > .vicetitle {
            font-size: 12px;
            color: #999;
        }
    }

    &-emptyBtn {
        color: #333333;
        font-size: 13px;
        font-weight: 400;
        line-height: 18px;
        margin-left: auto;
        margin-right: 14px;
    }

    &--contentWrp {
        width: inherit;
        margin-top: 12px;
        padding: 0 16px 120px;
        box-sizing: border-box;

        &--ulWrp {
            width: inherit;
            background-color: #ffffff;
            border-radius: 8px;
            padding: 0 16px 32px 16px;
            box-sizing: border-box;

            &--continueAdd {
                width: 100%;
                height: 44px;
                border-radius: 8px;
                border: 1px solid #ff3a3a;
                color: #ff3a3a;
                font-size: 14px;
                font-weight: bold;
                margin-top: 16px;
            }
        }

        &-unavailableTitle {
            font-size: 14px;
            font-weight: 400;
            color: #999999;
            margin-top: 16px;
            margin-bottom: 12px;
        }

        &--unavailableWrp {
            width: 100%;
            padding: 0 16px;
            box-sizing: border-box;
            background-color: #ffffff;
            border-radius: 8px;
        }
    }
}
</style>
