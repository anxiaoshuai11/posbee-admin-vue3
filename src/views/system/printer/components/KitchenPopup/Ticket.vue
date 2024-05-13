<template>
    <div class="ticket" @click.stop>
        <v-select
                v-model="language"
                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                label="name"
                :options="ticketLanguage"
                :placeholder="$t('selectLangPlease')"
                :clearable="false"
                @input="langSelectFun"
        />
        <div class="ticket--slider mt-32">
            <vue-slider v-model="sliderValue" :min="1" @change="sliderChangeFun" :max="100" direction="ltr"/>
        </div>
        <div class="ticket-instructions">{{ $t('textAdjustmentTips') }}</div>
        <vue-perfect-scrollbar
                :settings="{maxScrollbarLength: 150}"
                class="mt-28"
                style="height: 60vh"
        >
            <div class="canvas cursor-pointer" :style="canvasStyle">
                <div class="canvas--merchant" :class="activeFun(merchant)" v-if="merchant.showPart"
                     @click="selectPartFun('merchant')">
                    <img class="canvas--merchant-logo" v-if="merchant.logo" :src="merchantDetail.logo" alt="">
                    <div class="canvas--merchant-name" :style="setFontSize(merchant.size_2_0)" v-show="merchant.name">
                        {{merchantDetail.merchantName}}
                    </div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.size_1_0)"
                         v-show="merchant.address">{{merchantDetail.address}}
                    </div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.size_1_0)"
                         v-show="merchant.mobile">{{merchantDetail.concatMobile}}
                    </div>
                </div>
                <svg v-if="merchant.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                     viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--order" :class="activeFun(order)" v-if="order.showPart"
                     @click="selectPartFun('order')">
                    <div class="canvas--order--way">
                        <div v-show="order.orderSort" :style="setFontSize(order.size_2_0)">#1</div>
                        <div v-show="order.ticketNum" :style="setFontSize(order.size_2_0)">DE001</div>
                        <div class="text-right" v-show="order.orderType">
                            <div v-for="(way, index) in orderTypeList" :key="index"
                                  :style="setFontSize(order[`size_2_${way.id}`])"> {{way.label}}</div>
                        </div>
                    </div>
                    <div class="canvas--order--channel">
                        <div v-if="order.channel">
                            <span v-if="defaultLangId === zh_hans_id"
                                  :style="setFontSize(order[`size_1_${zh_hans_id}`])">在线点餐</span>
                            <span v-else :style="setFontSize(order[`size_1_${en_id}`])">Online</span>
                        </div>
                        <div v-show="order.createTime" :style="setFontSize(order.size_1_0)">
                            <div>12/8/2022 7:58:11 AM</div>
                        </div>
                    </div>
                </div>
                <svg v-if="order.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                     viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--userInfo" :class="activeFun(user)" v-if="user.showPart"
                     @click="selectPartFun('user')">
                    <div class="canvas--userInfo-text" v-show="user.mealPickupTime" :style="setFontSize(user.size_1_0)">
                        <span v-if="defaultLangId === zh_hans_id">顾客取餐时间</span>
                        <span v-else>Customer PickUp Time</span>
                    </div>
                    <div class="canvas--userInfo-text bold-text" v-show="user.mealPickupTime" :style="setFontSize(user.size_2_0)">
                        12/8/24 7:58 PM
                    </div>
                    <div class="canvas--userInfo-text" v-show="user.userName" :style="setFontSize(user.size_1_0)">
                        Chance Smith
                    </div>
                    <div class="canvas--userInfo-text" v-show="user.mobile" :style="setFontSize(user.size_1_0)">
                        987-654-3210
                    </div>
                    <div class="canvas--userInfo-text" v-show="user.address" :style="setFontSize(user.size_1_0)">987
                        Blessing Dr, Atlanta, GA 98760
                    </div>
                </div>
                <svg v-if="user.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2"
                     fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--mealInfo" :class="activeFun(meal)" v-if="meal.showPart"
                     @click="selectPartFun('meal')">
                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.size_2_0)">2</div>
                            <div class="part" v-show="meal.mealName">
                                <div class="mealName">
                                    <div v-for="(item, index) in mealNameList" :key="index"
                                         :style="setFontSize(meal[`size_2_${item.id}`])">{{item.mealName}}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.size_2_0)">$14.50</div>
                    </div>
                    <svg v-if="meal.partingLine" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                         viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                    </svg>
                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.size_2_0)">2</div>
                            <div class="part" v-show="meal.mealName">
                                <div class="mealName">
                                    <div v-for="(item, index) in mealNameList" :key="index" :style="setFontSize(meal[`size_2_${item.id}`])">{{item.mealName}}</div>
                                </div>
                                <div class="modifier">
                                    <span :style="setFontSize(meal.size_1_0)">+1* </span>
                                    <span v-for="(item, index) in soyMilkList" :key="index"
                                          :style="setFontSize(meal[`size_1_${item.id}`])">{{item.specName + ' '}}</span>
                                    <span> $0.50</span>
                                </div>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.size_2_0)">$15.50</div>
                    </div>
                    <svg v-if="meal.partingLine" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                         viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                    </svg>
                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.size_2_0)">2</div>
                            <div class="part" v-show="meal.mealName">
                                <div class="mealName">
                                    <div v-for="(item, index) in mealNameList" :key="index"
                                         :style="setFontSize(meal[`size_2_${item.id}`])">{{item.mealName}}
                                    </div>
                                </div>
                                <Draggable
                                        v-model="ticketConfig.meal.sortList"
                                        group="mealDrag"
                                        animation="300"
                                        dragClass="dragClass"
                                        ghostClass="ghostClass"
                                        chosenClass="chosenClass"
                                        @start=""
                                        @end=""
                                >
                                    <span v-for="name in ticketConfig.meal.sortList" :key="name">
                                        <div v-show="name === 'note' && meal.note" class="canvas--mealInfo-note bold-text" :class="activeFun({type: 'meal.note'})" @click.stop="selectPartFun('meal.note')" :style="setFontSize(meal.note_size)">Note：no spice</div>
                                        <div v-show="name === 'modifier'" class="modifier" :style="setFontSize(meal.size_1_0)">
                                            <span v-for="(item, index) in mealSpecification" :key="index">{{item.specName + ' '}}</span>
                                        </div>
                                        <div v-show="name === 'modifier'" class="modifier">
                                            <span :style="setFontSize(meal.size_1_0)">+1* </span>
                                            <span v-for="(item, index) in soyMilkList" :key="index"
                                                  :style="setFontSize(meal[`size_1_${item.id}`])">{{item.specName + ' '}}</span>
                                            <span> $0.50</span>
                                        </div>
                                        <div v-show="name === 'modifier'" class="modifier">
                                            <span :style="setFontSize(meal.size_1_0)">+2* </span>
                                            <span v-for="(item, index) in coffeeJelly" :key="index"
                                                  :style="setFontSize(meal[`size_1_${item.id}`])">{{item.specName + ' '}}</span>
                                            <span> $1.00</span>
                                        </div>
                                    </span>
                                </Draggable>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.size_2_0)">$16.50</div>
                    </div>
                </div>
                <svg v-if="meal.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2"
                     fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas-note" :class="activeFun(note)" v-if="note.orderNote" @click="selectPartFun('note')"
                     :style="setFontSize(note.size_1_0)">Note：no utensil needed, thank you.
                </div>
                <svg v-if="note.orderNote" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                     viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div
                    class="canvas--expense"
                    :class="activeFun(expense)"
                    @click="selectPartFun('expense')"
                    v-if="expense.showPart"
                >
                    <div class="canvas--expense--item" v-show="expense.smallTotal">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">小计 </span>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Subtotal </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Subtotal </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">小计</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">$12.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.discountAmount">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">积分抵现 </span>
                            <span v-if="english || diy " :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Redeem Points </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy " :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Redeem Points </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">积分抵现</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">-$2.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.couponDiscountPrice">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">优惠券 </span>
                            <span v-if="english || diy " :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Coupon Code </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy " :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Coupon Code </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">优惠券</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">-$2.00</div>
                    </div>

                    <div class="canvas--expense--item" v-show="expense.tax">
                        <div :style="setFontSize(expense[`size_1_${en_id}`])">Tax1(8%)</div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">$1.68</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.tip">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">小费 </span>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Tip </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Tip </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">小费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">$2.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.boxFee">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">打包费 </span>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Packaging Fee </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Packaging Fee </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">打包费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">$1.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.deliveryFee">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">配送费 </span>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Delivery Fee </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Delivery Fee </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">配送费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">$3.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.convFee">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">平台费 </span>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Convenience Fee </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Convenience Fee </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">平台费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">$3.10</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.transactionFee">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">信用卡手续费 </span>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Other Feee </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_1_${expense_diy_id}`])">Other Feee </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">信用卡手续费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0)">$3.10</div>
                    </div>
                    <div class="canvas--expense--total" v-show="expense.subTotal">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_2_${zh_hans_id}`])">总计 </span>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_2_${expense_diy_id}`])">Total </span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy" :style="setFontSize(expense[`size_2_${expense_diy_id}`])">Total </span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_2_${zh_hans_id}`])">总计</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_2_0)">$72.38</div>
                    </div>
                    <div v-if="expense.cardCashPrice">============================================</div>
                    <div class="card-cash-price" v-if="expense.cardCashPrice">
                        <div class="itemWrp">
                            <div>
                                <span v-if="defaultLangId === zh_hans_id" :style="setFontSize(expense[`size_2_${zh_hans_id}`])">刷卡价</span>
                                <span v-else :style="setFontSize(expense[`size_2_${expense_diy_id}`])">Card Price</span>
                            </div>
                            <div class="bold-text" :style="setFontSize(expense.size_2_0)">$42.20</div>
                        </div>
                        <div>/</div>
                        <div class="itemWrp">
                            <div>
                                <span v-if="defaultLangId === zh_hans_id" :style="setFontSize(expense[`size_2_${zh_hans_id}`])">现金价</span>
                                <span v-else :style="setFontSize(expense[`size_2_${expense_diy_id}`])">Cash Price</span>
                            </div>
                            <div class="bold-text" :style="setFontSize(expense.size_2_0)">$42.20</div>
                        </div>
                    </div>
                </div>
                <div v-if="expense.showPart && expense.cardCashPrice">===================================================</div>
                <svg v-if="expense.showPart && !expense.cardCashPrice" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                     viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--payWrp" :class="activeFun(pay)" @click="selectPartFun('pay')">
                    <div class="canvas--payWrp--item" v-show="pay.orderSn" :style="setFontSize(pay[`size_1_${expense_diy_id}`])">
                        <div v-if="defaultLangId === zh_hans_id">订单号</div>
                        <div v-else>Order Number</div>
                        <div class="text-right">202212310835001</div>
                    </div>
                    <div class="canvas--payWrp--item" v-show="pay.payStatus" :style="setFontSize(pay[`size_1_${expense_diy_id}`])">
                        <div v-if="defaultLangId === zh_hans_id">支付状态</div>
                        <div v-else>Payment Status</div>
                        <div class="text-right">
                            <span v-if="defaultLangId === zh_hans_id">已支付</span>
                            <span v-else>Paid</span>
                        </div>
                    </div>
                    <div class="canvas--payWrp--item" v-show="pay.payType" :style="setFontSize(pay[`size_1_${expense_diy_id}`])">
                        <div v-if="defaultLangId === zh_hans_id">支付方式</div>
                        <div v-else>Payment Method</div>
                        <div class="text-right">
                            <span v-if="defaultLangId === zh_hans_id">网络支付</span>
                            <span v-else>Online Payment</span>
                        </div>
                    </div>
                    <svg v-if="pay.barCode" class="bar-code" xmlns="http://www.w3.org/2000/svg" width="380" height="74"
                         viewBox="0 0 380 74" fill="none">
                        <path fill-rule="evenodd" clip-rule="evenodd"
                              d="M1.78284 74.0004H12.4799C13.4649 74.0004 14.2627 73.5405 14.2627 72.9726V1.02811C14.2627 0.460281 13.4649 0.000366211 12.4799 0.000366211H1.78284C0.797822 0.000366211 0 0.460281 0 1.02811V72.9726C0 73.5405 0.797822 74.0004 1.78284 74.0004ZM73.1099 74.0004H83.807C84.792 74.0004 85.5898 73.5405 85.5898 72.9726V1.02811C85.5898 0.460281 84.792 0.000366211 83.807 0.000366211H73.1099C72.1249 0.000366211 71.3271 0.460281 71.3271 1.02811V72.9726C71.3271 73.5405 72.1249 74.0004 73.1099 74.0004ZM62.3861 72.9726C62.3861 73.5405 63.184 74.0004 64.169 74.0004C65.154 74.0004 65.9518 73.5405 65.9518 72.9726V1.02811C65.9518 0.460281 65.154 0.000366211 64.169 0.000366211C63.184 0.000366211 62.3861 0.460281 62.3861 1.02811V72.9726ZM94.5263 74.0004H105.223C106.208 74.0004 107.006 73.5405 107.006 72.9726V1.02811C107.006 0.460281 106.208 0.000366211 105.223 0.000366211H94.5263C93.5413 0.000366211 92.7435 0.460281 92.7435 1.02811V72.9726C92.7435 73.5405 93.5413 74.0004 94.5263 74.0004ZM172.969 74.0004H183.666C184.649 74.0004 185.449 73.5405 185.449 72.9726V1.02811C185.449 0.460281 184.651 0.000366211 183.666 0.000366211H172.969C171.984 0.000366211 171.186 0.460281 171.186 1.02811V72.9726C171.186 73.5405 171.984 74.0004 172.969 74.0004ZM119.426 74.0004H122.992C123.974 74.0004 124.775 73.5405 124.775 72.9726V1.02811C124.775 0.460281 123.977 0.000366211 122.992 0.000366211H119.426C118.441 0.000366211 117.643 0.460281 117.643 1.02811V72.9726C117.643 73.5405 118.441 74.0004 119.426 74.0004ZM23.0878 74.0004H48.0476C49.0326 74.0004 49.8305 73.5405 49.8305 72.9726V1.02811C49.8305 0.460281 49.0326 0.000366211 48.0476 0.000366211H23.0878C22.1028 0.000366211 21.305 0.460281 21.305 1.02811V72.9726C21.305 73.5405 22.1028 74.0004 23.0878 74.0004ZM137.306 74.0004H162.265C163.25 74.0004 164.048 73.5405 164.048 72.9726V1.02811C164.048 0.460281 163.25 0.000366211 162.265 0.000366211H137.306C136.321 0.000366211 135.523 0.460281 135.523 1.02811V72.9726C135.523 73.5405 136.321 74.0004 137.306 74.0004ZM196.334 74.0004H207.031C208.016 74.0004 208.814 73.5405 208.814 72.9726V1.02811C208.814 0.460281 208.016 0.000366211 207.031 0.000366211H196.334C195.349 0.000366211 194.551 0.460281 194.551 1.02811V72.9726C194.551 73.5405 195.349 74.0004 196.334 74.0004ZM267.661 74.0004H278.358C279.343 74.0004 280.141 73.5405 280.141 72.9726V1.02811C280.141 0.460281 279.343 0.000366211 278.358 0.000366211H267.661C266.676 0.000366211 265.878 0.460281 265.878 1.02811V72.9726C265.878 73.5405 266.676 74.0004 267.661 74.0004ZM256.937 72.9726C256.937 73.5405 257.735 74.0004 258.72 74.0004C259.705 74.0004 260.503 73.5405 260.503 72.9726V1.02811C260.503 0.460281 259.705 0.000366211 258.72 0.000366211C257.735 0.000366211 256.937 0.460281 256.937 1.02811V72.9726ZM289.077 74.0004H299.774C300.759 74.0004 301.557 73.5405 301.557 72.9726V1.02811C301.557 0.460281 300.759 0.000366211 299.774 0.000366211H289.077C288.092 0.000366211 287.294 0.460281 287.294 1.02811V72.9726C287.294 73.5405 288.092 74.0004 289.077 74.0004ZM367.52 74.0004H378.217C379.2 74.0004 380 73.5405 380 72.9726V1.02811C380 0.460281 379.202 0.000366211 378.217 0.000366211H367.52C366.535 0.000366211 365.737 0.460281 365.737 1.02811V72.9726C365.737 73.5405 366.535 74.0004 367.52 74.0004ZM313.977 74.0004H317.543C318.525 74.0004 319.325 73.5405 319.325 72.9726V1.02811C319.325 0.460281 318.528 0.000366211 317.543 0.000366211H313.977C312.992 0.000366211 312.194 0.460281 312.194 1.02811V72.9726C312.194 73.5405 312.992 74.0004 313.977 74.0004ZM217.639 74.0004H242.599C243.584 74.0004 244.381 73.5405 244.381 72.9726V1.02811C244.381 0.460281 243.584 0.000366211 242.599 0.000366211H217.639C216.654 0.000366211 215.856 0.460281 215.856 1.02811V72.9726C215.856 73.5405 216.654 74.0004 217.639 74.0004ZM331.857 74.0004H356.816C357.801 74.0004 358.599 73.5405 358.599 72.9726V1.02811C358.599 0.460281 357.801 0.000366211 356.816 0.000366211H331.857C330.872 0.000366211 330.074 0.460281 330.074 1.02811V72.9726C330.074 73.5405 330.872 74.0004 331.857 74.0004Z"
                              fill="#333333"/>
                    </svg>
                </div>
                <svg v-if="payShowPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2"
                     fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--footer" :class="activeFun(footer)" @click="selectPartFun('footer')">
                    <div v-show="footer.ticketImage">
                        <div class="canvas--footer-text" :style="setFontSize(footer.size_1_0)">
                            {{footer.imageInstructions}}
                        </div>
                        <div class="canvas--footer-image" v-if="footer.imageUrl">
                            <img :src="footer.imageUrl" alt="">
                        </div>
                    </div>
                    <div class="canvas--footer-instructions" :style="setFontSize(footer.size_2_0)"
                         v-show="footer.bottomText">{{footer.bottomTextInstructions}}
                    </div>
                    <div class="canvas--footer--orderType" v-if="footer.orderType && orderTypeText">
                        <svg class="orderType-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                             viewBox="0 0 380 2"
                             fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                        </svg>
                        <div class="orderType-text" :class="setOrderTypeActive(footer)" v-if="orderTypeList.length>0">
                            <span v-for="(way, index) in orderTypeList" :key="index"
                                  :style="setFontSize(footer[`size_2_${way.id}`])"> {{way.label}}</span>
                        </div>
                    </div>
                    <div class="canvas--footer-printed" :style="setFontSize(footer.size_1_0)"
                         v-if="footer.printerTime || footer.printerName">
                        <span>PRINTED：</span>
                        <span v-show="footer.printerTime">{{Date.now() | formatAMPM()}} </span>
                        <span v-show="footer.printerName">term</span>
                    </div>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
    import {formatAMPM} from '@/utils/time'
    import {mapState} from 'vuex'
    import {foregroundTicket} from '@/dictionary/template/foregroundTicket'
    import {kitchenTicket} from '@/dictionary/template/kitchenTicket'
    import {ticketLogic} from '@/mixins/printer/ticketLogic'
    import Draggable from 'vuedraggable'

    export default {
        components: {
            Draggable
        },
        filters: {
            formatAMPM
        },
        mixins: [ticketLogic],
        data() {
            return {
                language: null,
                sliderValue: 50,
                curPart: null,
                ticketConfig: kitchenTicket(),
                ticketLanguage: [],
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('printer', ['submitParams', 'schemeDetail', 'orderTypeLanguage']),
            payShowPart() {
                const {pay} = this
                return !(!pay.orderSn && !pay.payStatus && !pay.payType && !pay.barCode)
            },
            canvasStyle() {
                const {ticketConfig} = this
                let topBlank = ticketConfig?.merchant.topBlank || 0
                let bottomBlank = ticketConfig?.footer.bottomBlank || 0
                return `padding-top: ${topBlank * 20}px;padding-bottom: ${bottomBlank * 20}px`
            },
            //就餐方式
            orderTypeList() {
                return this.selectLanguageList.map(item => {
                    return {
                        ...item,
                        label: this.orderTypeLanguage[item.id]
                    }
                })
            },
            orderTypeText() {
                return this.orderTypeList.map(item => {
                    return item.label
                }).join('')
            },
            // defaultLangOrderTypeText() {
            //     let obj = this.orderTypeList.find(item => item.code === this.defaultLangCode)
            //     return obj ? obj.label : null
            // },
            mealNameList() {
                return this.selectLanguageList.map(item => {
                    return {
                        ...item,
                        mealName: item.code === 'zh_hans' ? '热白巧克力摩卡' : 'Hot Chocolate Mocha'
                    }
                })
            },
        },
        watch: {
            schemeDetail(newVal) {
                if (newVal.ticketConfig) {
                    let config = JSON.parse(JSON.stringify(newVal.ticketConfig))
                    //处理存量数据，sortList为boolean的时候
                    let kitchen = kitchenTicket()
                    if(!config.meal.hasOwnProperty('sortList') || (config.meal.hasOwnProperty('sortList') && typeof config.meal.sortList === 'boolean')) {
                        config.meal.sortList = kitchen.meal.sortList
                    }
                    if(!config.meal.hasOwnProperty('note_size') || (config.meal.hasOwnProperty('note_size') && typeof config.meal.note_size === 'boolean')) {
                        config.meal.note_size = kitchen.meal.note_size
                    }
                    this.ticketConfig = config
                    this.setLangSizeFun()
                }
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    ticketConfig: this.ticketConfig
                })
            },
            ticketConfig: {
                handler(newVal) {
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        ticketConfig: newVal
                    })
                },
                deep: true
            }
        },
        methods: {
            setOrderTypeActive(val) {
                return val.type === this.curPart?.type ? 'orderType-active' : ''
            },
            //获取打印的内容
            getTestPrinterInfoFun() {
                return {
                    ticketLanguage: this.selectLanguageList,
                    orderTypeList: this.orderTypeList,
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .ticket {
        width: 440px;

        &--slider {
            width: 100%;
            height: 30px;
        }

        &-instructions {
            font-size: 16px;
            color: #999999;
        }
    }

    .canvas {
        width: 100%;
        padding-left: 30px;
        padding-right: 30px;
        box-sizing: border-box;
        background-color: #fafafa;
        font-family: DIN-Regular;
        color: #333333;

        &--merchant {
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            border: 2px solid #fafafa;

            &-logo {
                width: 110px;
                height: 101px;
            }

            &-name {
                font-size: 28px;
                font-weight: bold;
                margin: 8px 0;
                font-family: DIN-Bold;
                text-align: center;
            }

            &-text {
                text-align: center;
                color: #999999;
                font-size: 16px;
                margin-bottom: 8px;
                font-weight: 500;
            }
        }

        &--order {
            width: 100%;
            border: 2px solid #fafafa;

            &--way {
                width: 100%;
                font-size: 28px;
                font-weight: bold;
                display: grid;
                grid-template-columns: 32.5% 32.5% 35%;
                font-family: DIN-Bold;
            }

            &--channel {
                width: 100%;
                font-size: 16px;
                display: flex;
                align-items: center;
                color: #999999;

                div:first-child {
                    width: 33.33%;
                }

                div:last-child {
                    width: 66.66%;
                }
            }
        }


        &--userInfo {
            width: 100%;
            border: 2px solid #fafafa;
            font-size: 20px;

            &-text {
                text-align: center;
                margin-top: 8px;
            }
        }

        &--mealInfo {
            width: 100%;
            border: 2px solid #fafafa;

            &--meal {
                font-size: 20px;
                display: flex;

                &--info {
                    width: 70%;
                    display: flex;

                    .quantity {
                        width: 36px;
                    }

                    .part {
                        .mealName {
                            min-height: 28px;
                        }

                        .modifier {
                            width: 100%;
                            box-sizing: border-box;
                            font-size: 16px;
                            color: #999999;
                        }
                    }
                }

                .price {
                    width: 30%;
                    text-align: right;
                }
            }

            &-note {
                font-size: 16px;
            }
        }

        &-note {
            width: 100%;
            border: 2px solid #fafafa;
            font-size: 20px;
        }

        &--expense {
            width: 100%;
            border: 2px solid #fafafa;
            font-size: 16px;

            &--item {
                width: 100%;
                display: grid;
                grid-template-columns: 70% 30%;
                margin-top: 8px;
            }

            &--total {
                width: 100%;
                display: grid;
                grid-template-columns: 70% 30%;
                margin-top: 8px;
                font-size: 20px;
                font-weight: bold;
            }
            .card-cash-price{
                width: 100%;
                display: flex;
                align-items: center;
                .itemWrp{
                    width: 50%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                }
            }
        }

        &--payWrp {
            width: 100%;
            border: 2px solid #fafafa;
            font-size: 16px;

            &--item {
                width: 100%;
                display: grid;
                grid-template-columns: 40% 60%;
                margin-top: 8px;
            }

            .bar-code {
                margin-top: 12px;
            }
        }

        &--footer {
            width: 100%;
            border: 2px solid #fafafa;

            &--orderType {
                width: 100%;
                height: fit-content;
                display: flex;
                justify-content: center;
                position: relative;

                .orderType-line {
                    position: absolute;
                    top: 50%;
                    left: 0;
                    transform: translateY(-50%);
                    z-index: 0;
                }

                .orderType-text {
                    max-width: 220px;
                    padding: 0 20px;
                    box-sizing: border-box;
                    background-color: #fafafa;
                    font-size: 22px;
                    z-index: 1;
                }

                .orderType-active {
                    background-color: #ffffff;
                }
            }

            &-text {
                font-size: 16px;
                word-wrap: break-word;
            }

            &-image {
                width: 100%;
                display: flex;
                justify-content: center;
                margin: 12px;

                img {
                    width: 200px;
                }
            }

            &-instructions {
                width: 100%;
                font-size: 24px;
                font-weight: bold;
                text-align: center;
                line-height: normal;
                word-wrap: break-word;
            }

            &-printed {
                font-size: 16px;
                text-align: center;
                margin-top: 12px;
                border: 2px solid #fafafa;
            }
        }
        .bold-text{
            font-weight: bold;
        }
    }

    .part-active {
        border: 2px solid #695AFF;
        background-color: #ffffff;
    }
</style>
