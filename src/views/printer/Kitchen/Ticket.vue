<template>
    <div class="ticket" @click.stop>
        <el-radio-group class="mb-12" :value="orderMsgType" @input="orderMsgTypeChangeFun">
            <el-radio-button label="1">Front Station</el-radio-button>
            <el-radio-button label="2">{{ $t('onlineOrder_2') }}</el-radio-button>
            <el-radio-button label="3">{{ $t('thirdPartyDelivery') }}</el-radio-button>
        </el-radio-group>
        <vue-perfect-scrollbar :settings="{ maxScrollbarLength: 150 }" style="height: calc(100vh - 200px)">
            <div class="canvas cursor-pointer" :style="canvasStyle">
                <div class="canvas--merchant" :class="activeFun(merchant)" v-if="merchant.showPart" @click="selectPartFun('merchant')">
                    <img class="canvas--merchant-logo" v-if="merchant.logo" :src="merchantLogo" alt="" />
                    <div class="canvas--merchant-name" :style="setFontSize(merchant.size_2_0, merchant)" v-show="merchant.name">
                        {{ merchantDetail.merchantName }}
                    </div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.size_1_0, merchant)" v-show="merchant.address">{{ merchantDetail.address }}</div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.size_1_0, merchant)" v-show="merchant.mobile">
                        {{ merchantDetail.concatMobile }}
                    </div>
                </div>
                <svg class="print-line" v-if="merchant.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                </svg>
                <div v-if="order.showPart" class="canvas--order">
                    <div class="canvas--order--daneIn" v-if="orderMsgType == 1">
                        <div class="canvas--order--flex">
                            <div>
                                <div v-if="orderSort.showPart" :style="setFontSize(orderSort.size_2_0, orderSort)" class="bold" :class="activeFun(orderSort)" @click="selectPartFun('orderSort')">
                                    #1
                                </div>
                            </div>
                            <div
                                v-if="orderType.showPart"
                                :style="setFontSize(orderType[`size_2_${expense_diy_id}`], channel)"
                                class="bold"
                                :class="activeFun(orderType)"
                                @click="selectPartFun('orderType')"
                            >
                                Delivery
                            </div>
                        </div>
                        <div class="canvas--order--flex">
                            <div>
                                <div v-if="createTime.showPart" :style="setFontSize(createTime.size_1_0, createTime)" :class="activeFun(createTime)" @click="selectPartFun('createTime')">
                                    12/8/2022 7:58:11 AM
                                </div>
                            </div>
                            <div v-if="server.showPart" :style="setFontSize(server.size_1_0, server)" :class="activeFun(server)" @click="selectPartFun('server')">Server: TomTom</div>
                        </div>
                        <svg class="print-line" v-if="order.table || order.customers" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div
                            v-if="tableInfo.table || tableInfo.customers"
                            :style="setFontSize(tableInfo.size_2_0, tableInfo)"
                            class="bold"
                            style="text-align: center"
                            :class="activeFun(tableInfo)"
                            @click="selectPartFun('tableInfo')"
                        >
                            <span v-if="tableInfo.table && tableInfo.customers">
                                <span v-if="defaultLangId === zh_hans_id">桌台号 - 顾客数:1</span>
                                <span v-else>TableS2 - Guests:1</span>
                            </span>
                            <span v-if="tableInfo.table && !tableInfo.customers">
                                <span v-if="defaultLangId === zh_hans_id">桌台号</span>
                                <span v-else>TableS2</span>
                            </span>
                            <span v-if="!tableInfo.table && tableInfo.customers">
                                <span v-if="defaultLangId === zh_hans_id">顾客数:1</span>
                                <span v-else>Guests:1</span>
                            </span>
                        </div>
                        <div v-if="orderLocator.showPart">
                            <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                                <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                            </svg>
                            <div class="d-flex justify-content-center align-items-center" :class="activeFun(orderLocator)" @click="selectPartFun('orderLocator')">
                                <span :style="setFontSize(orderLocator.size_1_0, orderLocator)">
                                    <span v-if="defaultLangId === zh_hans_id">号码牌</span>
                                    <span v-else>Order Locator</span>
                                </span>
                                <span class="font-weight-bolder ml-8" :style="setFontSize(orderLocator.size_2_0, orderLocator)">48</span>
                            </div>
                        </div>
                        <div v-if="deviceName.showPart" class="font-weight-bolder">
                            <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                                <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                            </svg>
                            <div class="d-flex justify-content-center" :class="activeFun(deviceName)" @click="selectPartFun('deviceName')" :style="setFontSize(deviceName.size_1_0, deviceName)">
                                Kiosk(8888)
                            </div>
                        </div>
                    </div>
                    <div class="canvas--order--online" v-if="orderMsgType == 2">
                        <div class="canvas--order--flex">
                            <div>
                                <div v-if="orderSort.showPart" :style="setFontSize(orderSort.size_2_0, orderSort)" class="bold" :class="activeFun(orderSort)" @click="selectPartFun('orderSort')">
                                    #1
                                </div>
                            </div>
                            <div v-if="ooOrderType.showPart" :class="activeFun(ooOrderType)" @click="selectPartFun('ooOrderType')">
                                <span v-if="orderTypeList.length">
                                    <span v-for="(item, index) in orderTypeList" :key="index" :style="setFontSize(ooOrderType[`size_2_${item.id}`], ooOrderType)">{{ item.label }}</span>
                                </span>
                                <span v-else :style="setFontSize(ooOrderType[`size_2_${expense_diy_id}`], ooOrderType)">Delivery</span>
                            </div>
                        </div>
                        <div class="canvas--order--flex">
                            <div>
                                <div v-if="ooChannel.showPart" :class="activeFun(ooChannel)" @click="selectPartFun('ooChannel')">
                                    <div v-if="defaultLangId === zh_hans_id" :style="setFontSize(ooChannel[`size_1_${zh_hans_id}`], ooChannel)" class="bold">在线点餐</div>
                                    <div v-else :style="setFontSize(ooChannel[`size_1_${expense_diy_id}`], ooChannel)" class="bold">Online</div>
                                </div>
                            </div>
                            <div v-if="ticketNum.showPart" :style="setFontSize(ticketNum.size_2_0, ticketNum)" class="bold" :class="activeFun(ticketNum)" @click="selectPartFun('ticketNum')">
                                P0001
                            </div>
                        </div>
                        <div v-if="createTime.showPart" :style="setFontSize(createTime.size_1_0, createTime)" :class="activeFun(createTime)" @click="selectPartFun('createTime')">
                            12/8/2022 7:58:11 AM
                        </div>
                    </div>
                    <div class="canvas--order--delivery" v-if="orderMsgType == 3">
                        <div class="canvas--order--flex">
                            <div>
                                <div v-if="orderSort.showPart" :style="setFontSize(orderSort.size_2_0, orderSort)" class="bold" :class="activeFun(orderSort)" @click="selectPartFun('orderSort')">
                                    #1
                                </div>
                            </div>
                            <div v-if="ooOrderType.showPart" class="bold" :class="activeFun(ooOrderType)" @click="selectPartFun('ooOrderType')">
                                <span v-if="orderTypeList.length">
                                    <span v-for="(item, index) in orderTypeList" :key="index" :style="setFontSize(ooOrderType[`size_2_${item.id}`], ooOrderType)">{{ item.label }}</span>
                                </span>
                                <span v-else :style="setFontSize(ooOrderType[`size_2_${expense_diy_id}`], ooOrderType)">Delivery</span>
                            </div>
                        </div>
                        <div class="canvas--order--flex">
                            <div>
                                <div v-if="ooChannel.showPart" :class="activeFun(ooChannel)" :style="setFontSize(ooChannel[`size_1_${expense_diy_id}`], ooChannel)" @click="selectPartFun('ooChannel')">
                                    UberEats
                                </div>
                            </div>
                            <div v-if="ticketNum.showPart" :style="setFontSize(ticketNum.size_2_0, ticketNum)" class="bold" :class="activeFun(ticketNum)" @click="selectPartFun('ticketNum')">
                                U032321
                            </div>
                        </div>
                        <div v-if="createTime.showPart" :style="setFontSize(createTime.size_1_0, createTime)" :class="activeFun(createTime)" @click="selectPartFun('createTime')">
                            12/8/2022 7:58:11 AM
                        </div>
                    </div>
                </div>
                <svg v-if="order.showPart" class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                </svg>
                <div class="canvas--userInfo" :class="activeFun(user)" v-if="user.showPart" @click="selectPartFun('user')">
                    <div class="canvas--userInfo-text" v-show="user.mealPickupTime" :style="setFontSize(user.size_1_0, user)">
                        <span v-if="defaultLangId === zh_hans_id">顾客取餐时间</span>
                        <span v-else>Customer Delivery Time</span>
                    </div>
                    <div class="canvas--userInfo-text bold-text" v-show="user.mealPickupTime" :style="setFontSize(user.size_2_0, user)">12/8/24 7:58 PM</div>
                    <div class="canvas--userInfo-text" v-show="user.userName" :style="setFontSize(user.size_1_0, user)">
                        Chance Smith
                        <span v-show="orderMsgType == 3">(Customer Note)</span>
                    </div>
                    <div class="canvas--userInfo-text" v-show="user.mobile" :style="setFontSize(user.size_1_0, user)">
                        <span v-show="orderMsgType == 3">+1</span>
                        987-654-3210
                    </div>
                    <div class="canvas--userInfo-text" :style="setFontSize(user.size_1_0, user)">
                        <span v-show="orderMsgType == 3">aimmez@zbspos.com</span>
                    </div>
                    <div class="canvas--userInfo-text" :style="setFontSize(user.size_1_0, user)">
                        <span v-show="orderMsgType == 3">(FrontEats)</span>
                    </div>
                    <div class="canvas--userInfo-text" v-show="user.address" :style="setFontSize(user.size_1_0, user)">
                        987 Blessing Dr, Atlanta, GA 98760
                        <span v-show="orderMsgType == 3">(Extra Address Info)</span>
                    </div>
                    <div class="canvas--userInfo-text" v-show="user.deliveryDistance" :style="setFontSize(user.size_1_0, user)">
                        <span>[ 2.15miles ]</span>
                    </div>
                </div>
                <svg v-if="user.showPart" class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                </svg>
                <div class="canvas--mealInfo" :class="activeFun(meal)" v-if="meal.showPart" @click="selectPartFun('meal')">
                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.size_2_0, meal)">2</div>
                            <div class="part" v-show="meal.mealName">
                                <div class="mealName">
                                    <div v-for="(item, index) in mealNameList" :key="index" :style="setFontSize(meal[`size_2_${item.id}`], meal)">{{ item.mealName }}({{ item.specName }})</div>
                                </div>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.size_2_0, meal)">$14.50</div>
                    </div>
                    <template v-if="meal.partingLine">
                        <svg v-if="!meal.separatorNumber" class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div v-else class="d-flex align-items-center">
                            <svg class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                                <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                            </svg>
                            <div style="font-size: 28px">#1</div>
                        </div>
                    </template>
                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.size_2_0, meal)">2</div>
                            <div class="mealName" v-show="meal.mealName">
                                <div v-for="(item, index) in mealNameList" :key="index" :style="setFontSize(meal[`size_2_${item.id}`], meal)">{{ item.mealName }}({{ item.specName }})</div>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.size_2_0, meal)">$15.50</div>
                    </div>
                    <div class="modifier-wrapper">
                        <div class="quantity" v-show="meal.quantity"></div>
                        <div class="w-100" :class="setModifierStyle">
                            <div class="modifier">
                                <span :style="setFontSize(meal.size_1_0, meal)">+1*</span>
                                <span v-for="(item, index) in soyMilkList" :key="index" :style="setFontSize(meal[`size_1_${item.id}`], meal)">{{ item.specName + ' ' }}</span>
                            </div>
                        </div>
                        <div v-show="meal.mealPrice" :style="setFontSize(meal.size_1_0, meal)">$0.50</div>
                    </div>
                    <template v-if="meal.partingLine">
                        <svg v-if="!meal.separatorNumber" class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div v-else class="d-flex align-items-center">
                            <svg class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                                <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                            </svg>
                            <div style="font-size: 28px">#2</div>
                        </div>
                    </template>

                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.size_2_0, meal)">2</div>
                            <div class="mealName" v-show="meal.mealName">
                                <div v-for="(item, index) in mealNameList" :key="index" :style="setFontSize(meal[`size_2_${item.id}`], meal)">{{ item.mealName }}({{ item.specName }})</div>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.size_2_0, meal)">$16.50</div>
                    </div>

                    <Draggable v-model="ticketConfig.meal.sortList" group="mealDrag" animation="300" dragClass="sortable-chosen" ghostClass="ghostClass" chosenClass="chosenClass" @start="" @end="">
                        <div v-for="name in ticketConfig.meal.sortList" :key="name">
                            <div v-if="name === 'note' && meal.note" class="modifier-wrapper">
                                <div class="quantity" v-show="meal.quantity"></div>
                                <div class="note bold-text" :class="activeFun({ type: 'meal.note' })" @click.stop="selectPartFun('meal.note')" :style="setFontSize(meal.note_size, meal)">
                                    Note：no spice
                                </div>
                            </div>
                            <div v-if="name === 'modifier'" class="modifier-wrapper">
                                <div class="quantity" v-show="meal.quantity"></div>
                                <div :class="setModifierStyle" class="d-flex justify-content-between w-100">
                                    <div class="modifier">
                                        <span :style="setFontSize(meal.size_1_0, meal)">+1*</span>
                                        <span v-for="(item, index) in soyMilkList" :key="index" :style="setFontSize(meal[`size_1_${item.id}`], meal)">
                                            {{ item.specName + ' ' }}
                                        </span>
                                        <span v-if="meal.modifierPrice" :style="setFontSize(meal.size_1_0, meal)">($3)</span>
                                    </div>
                                    <div v-show="meal.mealPrice" :style="setFontSize(meal.size_1_0, meal)">$0.50</div>
                                </div>
                            </div>
                            <div v-if="name === 'modifier'" class="modifier-wrapper">
                                <div class="quantity" v-show="meal.quantity"></div>
                                <div :class="setModifierStyle" class="w-100">
                                    <div class="d-flex justify-content-between">
                                        <div class="modifier">
                                            <div v-if="ticketConfig.meal.specialRequirements === 1">
                                                <div>
                                                    <span :style="setFontSize(meal.size_1_0, meal)">+2*</span>
                                                    <span v-for="(item, index) in coffeeJelly" :key="index" :style="setFontSize(meal[`size_1_${item.id}`], meal)">
                                                        {{ item.specName + ' ' }}
                                                    </span>
                                                    <span v-if="meal.modifierPrice" :style="setFontSize(meal.size_1_0, meal)">($3)</span>
                                                </div>
                                            </div>
                                            <div v-else>
                                                <span :style="setFontSize(meal.size_1_0, meal)">+2*</span>
                                                <span v-html="setModifierDom(meal)"></span>
                                            </div>
                                        </div>
                                        <div :style="setFontSize(meal.size_1_0, meal)" v-show="meal.mealPrice">$1.00</div>
                                    </div>
                                    <div v-if="ticketConfig.meal.specialRequirements === 1" class="d-flex justify-content-between">
                                        <div class="pl-24">
                                            <span :style="setFontSize(meal.size_1_0, meal)">+2*</span>
                                            <span v-html="setSpecialRequirementsDom(meal)"></span>
                                        </div>
                                        <div :style="setFontSize(meal.size_1_0, meal)" v-show="meal.mealPrice">$1.00</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Draggable>
                    <template v-if="meal.showPart">
                        <svg v-if="!meal.separatorNumber" class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div v-else class="d-flex align-items-center">
                            <svg class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                                <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                            </svg>
                            <div style="font-size: 28px">#3</div>
                        </div>
                    </template>
                </div>
                <div v-if="note.orderNote">
                    <div class="canvas-note" :class="activeFun(note)" @click="selectPartFun('note')" :style="setFontSize(note.size_1_0, note)">Note：This is a customer note.</div>
                    <svg class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                    </svg>
                </div>
                <div v-if="totalItems.showPart">
                    <div :class="activeFun(totalItems)" @click="selectPartFun('totalItems')" :style="setFontSize(totalItems.size_1_0, totalItems)">
                        <div class="font-weight-bolder" v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(totalItems[`size_1_${zh_hans_id}`], totalItems)">数量合计</span>
                            <span v-if="english || diy || es" :style="setFontSize(totalItems[`size_1_${expense_diy_id}`], totalItems)">Total Items</span>
                            <span>: 6</span>
                        </div>
                        <div class="font-weight-bolder" v-else>
                            <span v-if="english || diy || es" :style="setFontSize(totalItems[`size_1_${expense_diy_id}`], totalItems)">Total Items</span>
                            <span v-if="zhHans" :style="setFontSize(totalItems[`size_1_${zh_hans_id}`], totalItems)">数量合计</span>
                            <span>: 6</span>
                        </div>
                    </div>
                    <svg class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                    </svg>
                </div>
                <div class="canvas--expense" :class="activeFun(expense)" @click="selectPartFun('expense')" v-if="expense.showPart">
                    <div class="canvas--expense--item" v-show="expense.smallTotal">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">小计</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Subtotal</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Subtotal</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">小计</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$12.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.discountAmount && orderMsgType != 1">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">{{ orderMsgType == 3 ? '优惠金额' : '积分抵现' }}</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">{{ orderMsgType == 3 ? 'Discount Amount' : 'Redeem Points' }}</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">{{ orderMsgType == 3 ? 'Discount Amount' : 'Redeem Points' }}</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">{{ orderMsgType == 3 ? '优惠金额' : '积分抵现' }}</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">-$2.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.couponDiscountPrice && orderMsgType == 2">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">优惠券</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Coupon Code</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Coupon Code</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">优惠券</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">-$2.00</div>
                    </div>

                    <div class="canvas--expense--item" v-show="expense.tax">
                        <div :style="setFontSize(expense[`size_1_${en_id}`])">{{ orderMsgType == 2 ? 'Tax1(8%)' : defaultLangId === zh_hans_id ? '税' : 'Tax' }}</div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$1.68</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.overallDiscount">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">折扣</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Discount</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Discount</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">折扣</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$1.20</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.tip">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">小费</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Tip</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Tip</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">小费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$2.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.boxFee && orderMsgType != 1">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">打包费</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Packaging Fee</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Packaging Fee</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">打包费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$1.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.serviceFee">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">服务费</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Service Charge</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Service Charge</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">服务费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$1.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.deliveryFee && orderMsgType != 1">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">配送费</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Delivery Fee</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Delivery Fee</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">配送费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$3.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.convFee && orderMsgType == 2">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">平台费</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Convenience Fee</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Convenience Fee</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">平台费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$3.10</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.transactionFee && orderMsgType == 2">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">信用卡手续费</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Other Fee</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Other Fee</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">信用卡手续费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$3.10</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.transactionFee && orderMsgType == 1">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`], expense)">POS刷卡手续费</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Processing Fee</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_1_${expense_diy_id}`], expense)">Processing Fee</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_1_${zh_hans_id}`])">POS刷卡手续费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_1_0, expense)">$3.10</div>
                    </div>
                    <div class="canvas--expense--total" v-show="expense.subTotal">
                        <div v-if="defaultLangCode === 'zh_hans'">
                            <span v-if="zhHans" :style="setFontSize(expense[`size_2_${zh_hans_id}`], expense)">总计</span>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_2_${expense_diy_id}`], expense)">Total</span>
                        </div>
                        <div v-else>
                            <span v-if="english || diy || es" :style="setFontSize(expense[`size_2_${expense_diy_id}`], expense)">Total</span>
                            <span v-if="zhHans" :style="setFontSize(expense[`size_2_${zh_hans_id}`])">总计</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.size_2_0, expense)">$72.38</div>
                    </div>
                    <div v-if="orderMsgType === 2 && (expense.cardPrice || expense.cashPrice)">============================================</div>
                    <div class="card-cash-price" v-if="orderMsgType === 2 && (expense.cardPrice || expense.cashPrice)">
                        <div class="itemWrp" v-if="expense.cardPrice">
                            <div>
                                <span v-if="defaultLangId === zh_hans_id" :style="setFontSize(expense[`size_2_${zh_hans_id}`], expense)">刷卡价</span>
                                <span v-else :style="setFontSize(expense[`size_2_${expense_diy_id}`], expense)">Card Price</span>
                            </div>
                            <div class="bold-text" :style="setFontSize(expense.size_2_0, expense)">$42.20</div>
                        </div>
                        <div v-if="expense.cardPrice && expense.cashPrice">/</div>
                        <div class="itemWrp" v-if="expense.cashPrice">
                            <div>
                                <span v-if="defaultLangId === zh_hans_id" :style="setFontSize(expense[`size_2_${zh_hans_id}`], expense)">现金价</span>
                                <span v-else :style="setFontSize(expense[`size_2_${expense_diy_id}`], expense)">Cash Price</span>
                            </div>
                            <div class="bold-text" :style="setFontSize(expense.size_2_0, expense)">$42.20</div>
                        </div>
                    </div>
                    <div v-if="expense.showPart && (expense.cardPrice || expense.cashPrice) && orderMsgType === 2">============================================</div>
                    <svg v-if="expense.showPart" class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                    </svg>
                </div>
                <div v-if="trading.showPart" class="canvas--payWrp">
                    <div :class="activeFun(trading)" @click="selectPartFun('trading')">
                        <div class="canvas--payWrp--item" :style="setFontSize(trading.size_1_0, trading)">
                            <div>Card(****9087)</div>
                            <div class="text-right">
                                <span>$25.00</span>
                            </div>
                        </div>
                        <div class="canvas--payWrp--item" :style="setFontSize(trading.size_1_0, trading)">
                            <div>Cash</div>
                            <div class="text-right">
                                <span>$30.00</span>
                            </div>
                        </div>
                    </div>
                    <svg class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                    </svg>
                </div>
                <div v-if="tipSuggestions.showPart" class="canvas--payWrp">
                    <div class="canvas--payWrp--tips" :class="activeFun(tipSuggestions)" @click="selectPartFun('tipSuggestions')">
                        <div class="canvas--payWrp--tips--title" :style="setFontSize(tipSuggestions.size_2_0, tipSuggestions)">Tip Suggestions</div>
                        <div :style="setFontSize(tipSuggestions.size_1_0, tipSuggestions)" class="mt-8">
                            <span class="mr-20">18% Tip: $20</span>
                            <span>Total: $60.00</span>
                        </div>
                        <div :style="setFontSize(tipSuggestions.size_1_0, tipSuggestions)">
                            <span class="mr-20">20% Tip: $26</span>
                            <span>Total: $66.00</span>
                        </div>
                        <div :style="setFontSize(tipSuggestions.size_1_0, tipSuggestions)">
                            <span class="mr-20">22% Tip: $30</span>
                            <span>Total: $70.00</span>
                        </div>
                    </div>
                    <svg v-if="tipSuggestions.showPart" class="print-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                    </svg>
                </div>
                <div class="canvas--rating mt-32 mb-24" v-if="review && review.showPart">
                    <img class="star_1" v-if="review.starStyle === 1" src="../../../assets/image/ticket/star_1.png" alt="" />
                    <img class="star_2_1" v-if="review.starStyle === 2" src="../../../assets/image/ticket/star_2.png" alt="" />
                    <img class="star_2_2" v-if="review.starStyle === 2" src="../../../assets/image/ticket/star_2.png" alt="" />
                    <img class="star_3_1" v-if="review.starStyle === 3" src="../../../assets/image/ticket/star_3.png" alt="" />
                    <img class="star_3_2" v-if="review.starStyle === 3" src="../../../assets/image/ticket/star_3.png" alt="" />
                    <img class="star_4_1" v-if="review.starStyle === 4" src="../../../assets/image/ticket/star_4_1.png" alt="" />
                    <img class="star_4_2" v-if="review.starStyle === 4" src="../../../assets/image/ticket/star_4_2.png" alt="" />
                    <img class="code" src="../../../assets/image/ticket/qr_code.png" alt="" />
                    <div class="font-weight-bold mt-20 text-center code-text" :class="activeFun(review)" :style="setFontSize(review.size_1_0, review)" @click="selectPartFun('review')">
                        {{ review.text }}
                    </div>
                </div>
                <div class="canvas--footer" :class="activeFun(footer)" @click="selectPartFun('footer')">
                    <svg v-if="footer.barCode" class="bar-code" xmlns="http://www.w3.org/2000/svg" width="380" height="74" viewBox="0 0 380 74" fill="none">
                        <path
                            fill-rule="evenodd"
                            clip-rule="evenodd"
                            d="M1.78284 74.0004H12.4799C13.4649 74.0004 14.2627 73.5405 14.2627 72.9726V1.02811C14.2627 0.460281 13.4649 0.000366211 12.4799 0.000366211H1.78284C0.797822 0.000366211 0 0.460281 0 1.02811V72.9726C0 73.5405 0.797822 74.0004 1.78284 74.0004ZM73.1099 74.0004H83.807C84.792 74.0004 85.5898 73.5405 85.5898 72.9726V1.02811C85.5898 0.460281 84.792 0.000366211 83.807 0.000366211H73.1099C72.1249 0.000366211 71.3271 0.460281 71.3271 1.02811V72.9726C71.3271 73.5405 72.1249 74.0004 73.1099 74.0004ZM62.3861 72.9726C62.3861 73.5405 63.184 74.0004 64.169 74.0004C65.154 74.0004 65.9518 73.5405 65.9518 72.9726V1.02811C65.9518 0.460281 65.154 0.000366211 64.169 0.000366211C63.184 0.000366211 62.3861 0.460281 62.3861 1.02811V72.9726ZM94.5263 74.0004H105.223C106.208 74.0004 107.006 73.5405 107.006 72.9726V1.02811C107.006 0.460281 106.208 0.000366211 105.223 0.000366211H94.5263C93.5413 0.000366211 92.7435 0.460281 92.7435 1.02811V72.9726C92.7435 73.5405 93.5413 74.0004 94.5263 74.0004ZM172.969 74.0004H183.666C184.649 74.0004 185.449 73.5405 185.449 72.9726V1.02811C185.449 0.460281 184.651 0.000366211 183.666 0.000366211H172.969C171.984 0.000366211 171.186 0.460281 171.186 1.02811V72.9726C171.186 73.5405 171.984 74.0004 172.969 74.0004ZM119.426 74.0004H122.992C123.974 74.0004 124.775 73.5405 124.775 72.9726V1.02811C124.775 0.460281 123.977 0.000366211 122.992 0.000366211H119.426C118.441 0.000366211 117.643 0.460281 117.643 1.02811V72.9726C117.643 73.5405 118.441 74.0004 119.426 74.0004ZM23.0878 74.0004H48.0476C49.0326 74.0004 49.8305 73.5405 49.8305 72.9726V1.02811C49.8305 0.460281 49.0326 0.000366211 48.0476 0.000366211H23.0878C22.1028 0.000366211 21.305 0.460281 21.305 1.02811V72.9726C21.305 73.5405 22.1028 74.0004 23.0878 74.0004ZM137.306 74.0004H162.265C163.25 74.0004 164.048 73.5405 164.048 72.9726V1.02811C164.048 0.460281 163.25 0.000366211 162.265 0.000366211H137.306C136.321 0.000366211 135.523 0.460281 135.523 1.02811V72.9726C135.523 73.5405 136.321 74.0004 137.306 74.0004ZM196.334 74.0004H207.031C208.016 74.0004 208.814 73.5405 208.814 72.9726V1.02811C208.814 0.460281 208.016 0.000366211 207.031 0.000366211H196.334C195.349 0.000366211 194.551 0.460281 194.551 1.02811V72.9726C194.551 73.5405 195.349 74.0004 196.334 74.0004ZM267.661 74.0004H278.358C279.343 74.0004 280.141 73.5405 280.141 72.9726V1.02811C280.141 0.460281 279.343 0.000366211 278.358 0.000366211H267.661C266.676 0.000366211 265.878 0.460281 265.878 1.02811V72.9726C265.878 73.5405 266.676 74.0004 267.661 74.0004ZM256.937 72.9726C256.937 73.5405 257.735 74.0004 258.72 74.0004C259.705 74.0004 260.503 73.5405 260.503 72.9726V1.02811C260.503 0.460281 259.705 0.000366211 258.72 0.000366211C257.735 0.000366211 256.937 0.460281 256.937 1.02811V72.9726ZM289.077 74.0004H299.774C300.759 74.0004 301.557 73.5405 301.557 72.9726V1.02811C301.557 0.460281 300.759 0.000366211 299.774 0.000366211H289.077C288.092 0.000366211 287.294 0.460281 287.294 1.02811V72.9726C287.294 73.5405 288.092 74.0004 289.077 74.0004ZM367.52 74.0004H378.217C379.2 74.0004 380 73.5405 380 72.9726V1.02811C380 0.460281 379.202 0.000366211 378.217 0.000366211H367.52C366.535 0.000366211 365.737 0.460281 365.737 1.02811V72.9726C365.737 73.5405 366.535 74.0004 367.52 74.0004ZM313.977 74.0004H317.543C318.525 74.0004 319.325 73.5405 319.325 72.9726V1.02811C319.325 0.460281 318.528 0.000366211 317.543 0.000366211H313.977C312.992 0.000366211 312.194 0.460281 312.194 1.02811V72.9726C312.194 73.5405 312.992 74.0004 313.977 74.0004ZM217.639 74.0004H242.599C243.584 74.0004 244.381 73.5405 244.381 72.9726V1.02811C244.381 0.460281 243.584 0.000366211 242.599 0.000366211H217.639C216.654 0.000366211 215.856 0.460281 215.856 1.02811V72.9726C215.856 73.5405 216.654 74.0004 217.639 74.0004ZM331.857 74.0004H356.816C357.801 74.0004 358.599 73.5405 358.599 72.9726V1.02811C358.599 0.460281 357.801 0.000366211 356.816 0.000366211H331.857C330.872 0.000366211 330.074 0.460281 330.074 1.02811V72.9726C330.074 73.5405 330.872 74.0004 331.857 74.0004Z"
                            fill="#333333"
                        />
                    </svg>
                    <div class="canvas--payWrp--item mt-12" v-show="footer.orderSn" :style="setFontSize(footer[`size_1_${defaultLangId}`], footer)">
                        <div>Order Number:</div>
                        <div class="text-right">
                            <span>202212310835001</span>
                        </div>
                    </div>
                    <div v-show="footer.ticketImage">
                        <div class="canvas--footer-text" :style="setFontSize(footer.size_1_0, footer)">
                            {{ footer.imageInstructions }}
                        </div>
                        <div class="canvas--footer-image" v-if="footer.imageUrl">
                            <img :style="`width: ${footer.imagePercent || 100}%;`" :src="footer.imageUrl" alt="" />
                        </div>
                    </div>
                    <div class="canvas--footer-instructions" :style="setFontSize(footer.size_2_0, footer)" v-show="footer.bottomText">{{ footer.bottomTextInstructions }}</div>
                    <div class="mt-12" v-show="pay.payStatus">
                        <svg xmlns="http://www.w3.org/2000/svg" width="35%" height="2" viewBox="0 0 160 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div class="canvas--footer-payStatus" :style="setFontSize(footer.size_4_0, footer)">
                            <span>PAID</span>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" width="35%" height="2" viewBox="0 0 160 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                    </div>
                    <div class="orderType-wrp" v-if="footer.orderType">
                        <svg class="orderType-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4" />
                        </svg>
                        <div class="orderType-text" v-if="orderTypeList.length > 0">
                            <span v-for="(way, index) in orderTypeList" :key="index" :style="setFontSize(footer[`size_4_${way.id}`])">{{ way.label }}</span>
                        </div>
                        <div class="orderType-text" v-else :style="setFontSize(footer.size_4_0)">
                            <span>Delivery</span>
                        </div>
                    </div>
                    <div class="canvas--footer-link" :style="setFontSize(footer.size_2_0, footer)">
                        <span v-show="footer.merchantCopy">
                            <span>Merchant Copy</span>
                        </span>
                        <span v-show="footer.customerCopy && !footer.merchantCopy">
                            <span>Customer Copy</span>
                        </span>
                    </div>
                    <div class="canvas--footer-printed" v-show="footer.checkOut">
                        <span :style="setFontSize(footer.size_1_0, footer)">
                            <span>CHECK OUT:</span>
                            <span>{{ Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'MM/DD/YYYY hh:mm a' }) }}</span>
                        </span>
                    </div>
                    <div class="canvas--footer-printed" :style="setFontSize(footer.size_3_0, footer)" v-if="footer.printerTime || footer.printerName">
                        <span>PRINTED:</span>
                        <span v-show="footer.printerTime">{{ Date.intlDateTimeFormat({ timestamp: Date.now(), format: 'MM/DD/YYYY hh:mm a' }) }}</span>
                    </div>
                </div>
                <div class="printName-wrp" :class="activeFun(printName)" @click="selectPartFun('printName')" v-show="printName.showPart" :style="setFontSize(printName.size_1_0, printName)">
                    Kitchen
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
import { mapState } from 'vuex';
import { kitchenTicket } from '@/dictionary/template/kitchenTicket';
import { kitchenLogic } from '@/mixins/printer/kitchenLogic';
import Draggable from 'vuedraggable';

export default {
    components: {
        Draggable
    },
    props: {
        //小票的类型（Front Station/在线订单/三方外卖）
        orderMsgType: {
            type: Number,
            default: 1
        }
    },
    mixins: [kitchenLogic],
    data() {
        return {
            curPart: null,
            ticketConfig: kitchenTicket()
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('printer', ['submitParams', 'schemeDetail', 'orderTypeLanguage', 'lineSpacing']),
        canvasStyle() {
            const { ticketConfig } = this;
            let topBlank = ticketConfig?.merchant.topBlank + 1 || 1;
            let bottomBlank = ticketConfig?.footer.bottomBlank + 1 || 1;
            return `padding-top: ${topBlank * 20}px;padding-bottom: ${bottomBlank * 20}px`;
        },
        //就餐方式
        orderTypeList() {
            let list = this.selectLanguageList.map((item) => {
                return {
                    ...item,
                    label: this.orderTypeLanguage[item.id]
                };
            });
            return list.filter((item) => item.label);
        },
        setModifierStyle() {
            return this.ticketConfig.meal?.modifierStyles === 1 ? 'modifier-style-1' : '';
        },
        merchantLogo() {
            return this.merchantDetail?.logo || require('@/assets/images/logo/ticket_merchant_default_logo.png');
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                if (newVal.ticketConfig) {
                    let config = JSON.parse(JSON.stringify(newVal.ticketConfig));
                    //处理存量数据，sortList为boolean的时候
                    let kitchen = kitchenTicket();
                    if (!config.meal.hasOwnProperty('sortList') || (config.meal.hasOwnProperty('sortList') && typeof config.meal.sortList === 'boolean')) {
                        config.meal.sortList = kitchen.meal.sortList;
                    }
                    if (!config.meal.hasOwnProperty('note_size') || (config.meal.hasOwnProperty('note_size') && typeof config.meal.note_size === 'boolean')) {
                        config.meal.note_size = kitchen.meal.note_size;
                    }
                    this.ticketConfig = config;
                    //全局的字号大小的滑块
                    if (this.ticketConfig?.other) {
                        let sliderVal = this.ticketConfig?.other?.slider_0 || this.ticketConfig?.other?.slider_all;
                        this.$store.commit('printer/SET_SLIDER_VALUE', sliderVal);
                    }
                    this.setLangSizeFun();
                }
            },
            immediate: true
        },
        ticketConfig: {
            handler(newVal) {
                //判断订单条形码,订单号,付款状态,结账时间是否开启，不开启则隐藏虚线
                this.$nextTick(() => {
                    let domList = document.querySelectorAll('.print-line');
                    if (!(newVal.footer?.barCode || newVal.footer?.orderSn || newVal.footer?.checkOut || newVal.pay?.payStatus)) {
                        Array.from(domList).map((item, index) => {
                            item.style = index === domList.length - 1 ? 'display: none;' : 'display: block;';
                        });
                    } else {
                        Array.from(domList).map((item) => {
                            item.style = 'display: block;';
                        });
                    }
                });
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    ticketConfig: newVal
                });
            },
            deep: true
        }
    },
    methods: {
        setModifierDom(meal) {
            let dom = '';
            //去重
            this.coffeeJelly?.map((item) => {
                dom = dom + `<span style="${this.setFontSize(meal[`size_1_${item.id}`], meal)}">${item.specName + ' '}($3) </span>`;
                if (item.id === this.zh_hans_id) {
                    dom = dom + `<span style="${this.setFontSize(meal.size_1_0, meal)}"> /+2* </span>`;
                    dom = dom + `<span style="${this.setFontSize(meal[`size_1_${item.id}`], meal)}">特殊要求 </span>`;
                } else {
                    dom = dom + `<span style="${this.setFontSize(meal.size_1_0, meal)}"> /+2* </span>`;
                    dom = dom + `<span style="${this.setFontSize(meal[`size_1_${item.id}`], meal)}">Special Request </span>`;
                }
            });
            return dom;
        },
        setSpecialRequirementsDom(meal) {
            let dom = '';
            this.coffeeJelly?.map((item) => {
                if (item.id === this.zh_hans_id) {
                    dom = dom + `<span style="${this.setFontSize(meal[`size_1_${item.id}`], meal)}"> 特殊要求 </span>`;
                } else {
                    dom = dom + `<span style="${this.setFontSize(meal[`size_1_${item.id}`], meal)}"> Special Request </span>`;
                }
            });
            return dom;
        },
        orderMsgTypeChangeFun(val) {
            this.$emit('update:orderMsgType', Number(val));
        }
    }
};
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
            font-family: DIN-Bold;
            text-align: center;
        }

        &-text {
            text-align: center;
            color: #999999;
            font-size: 16px;
            font-weight: 500;
        }
    }

    &--order {
        width: 100%;
        border: 2px solid #fafafa;

        &--flex {
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .bold {
            font-weight: bold;
        }
    }

    &--userInfo {
        width: 100%;
        border: 2px solid #fafafa;
        font-size: 20px;

        &-text {
            text-align: center;
        }
    }

    &--mealInfo {
        width: 100%;
        border: 2px solid #fafafa;

        .quantity {
            width: 36px;
        }

        &--meal {
            font-size: 20px;
            display: flex;

            &--info {
                width: 80%;
                display: flex;
            }

            .price {
                width: 20%;
                text-align: right;
            }
        }

        .modifier-wrapper {
            width: 100%;
            display: flex;
            color: #999999;

            .modifier {
                width: 100%;
                box-sizing: border-box;
                font-size: 16px;
                color: #999999;
                margin-left: 2px;
            }
        }
        .modifier-style-1 {
            background-color: #333333;
            color: #ffffff;
            .modifier {
                color: #ffffff;
            }
        }
        &-note {
            border: 2px solid #fafafa;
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
        }

        &--total {
            width: 100%;
            display: grid;
            grid-template-columns: 70% 30%;
            margin-top: 8px;
            font-size: 20px;
            font-weight: bold;
        }

        .card-cash-price {
            width: 100%;
            display: flex;
            justify-content: center;
            align-items: center;

            .itemWrp {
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
            grid-template-columns: 50% 50%;
        }

        &--tips {
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            flex-wrap: 20px;
            margin-top: 12px;
            &--title {
                font-size: 20px;
                font-weight: bold;
            }
        }

        .bar-code {
            margin-top: 12px;
        }
    }

    &--orderSn {
        display: flex;
        justify-content: center;
    }
    &--rating {
        width: 100%;
        border: 1px solid #b1b1b1;
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        padding-bottom: 24px;
        .star_1 {
            width: 230px;
            height: 36px;
            position: absolute;
            top: 0;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: #fafafa;
        }
        .star_2_1 {
            width: 323px;
            height: 26px;
            position: absolute;
            top: 0;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: #fafafa;
        }
        .star_2_2 {
            width: 323px;
            height: 26px;
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translate(-50%, 50%);
            background-color: #fafafa;
        }
        .star_3_1 {
            width: 323px;
            height: 26px;
            position: absolute;
            top: 0;
            left: 50%;
            transform: translate(-50%, -50%);
            background-color: #fafafa;
        }
        .star_3_2 {
            width: 318px;
            height: 23px;
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translate(-50%, 50%);
            background-color: #fafafa;
        }
        .star_4_1 {
            width: 72px;
            height: 50px;
            position: absolute;
            top: 0;
            left: 10%;
            transform: translateY(-50%);
            background-color: #fafafa;
        }
        .star_4_2 {
            width: 72px;
            height: 50px;
            position: absolute;
            bottom: 0;
            right: 10%;
            background-color: #fafafa;
            transform: translateY(50%);
        }
        .code {
            width: 200px;
            height: 200px;
            margin-top: 40px;
        }
    }
    &--footer {
        width: 100%;
        border: 2px solid #fafafa;

        &-text {
            font-size: 16px;
            word-wrap: break-word;
        }

        &-image {
            width: 100%;
            display: flex;
            justify-content: center;
            margin-top: 12px;
            margin-bottom: 12px;

            img {
                width: 100%;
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

        &-payStatus {
            display: inline-block;
            width: 30%;
            text-align: center;
            font-size: 20px;
            font-weight: bold;
        }

        &-link {
            font-size: 20px;
            text-align: center;
            font-weight: bold;
            margin-top: 8px;
            line-height: 60px;
        }

        &-printed {
            font-size: 16px;
            text-align: center;
            border: 2px solid #fafafa;
        }
    }
    .orderType-wrp {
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

    .bold-text {
        font-weight: bold;
    }

    .sortable-chosen {
        color: #695aff;
    }
}
.printName-wrp {
    width: 100%;
    text-align: center;
    font-weight: bolder;
    border: 2px solid #fafafa;
}
.part-active {
    border: 2px solid #695aff;
    background-color: #ffffff;
}
</style>
