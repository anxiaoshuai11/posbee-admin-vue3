<template>
    <div class="ticket">
        <v-select
            v-model="language"
            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
            label="name"
            :options="ticketLanguage"
            placeholder="请选择语言"
            :clearable="false"
            @input="langSelectFun"
        />
        <div class="ticket--slider mt-32">
            <vue-slider v-model="sliderValue" :min="0" @change="sliderChangeFun" :max="100" direction="ltr"/>
        </div>
        <div class="ticket-instructions">* 点击小票中的模块，可以对该模块进行整体文字大小调整</div>
        <vue-perfect-scrollbar
                :settings="{maxScrollbarLength: 150}"
                class="mt-28"
                style="height: 61vh"
        >
            <div class="canvas cursor-pointer" :style="canvasStyle">
                <div class="canvas--merchant" :class="activeFun(merchant)" v-if="merchant.showPart"
                     @click="selectPartFun('merchant')">
                    <img class="canvas--merchant-logo" v-if="merchant.logo" :src="merchantDetail.logo" alt="">
                    <div class="canvas--merchant-name" :style="setFontSize(merchant.nameSize)" v-show="merchant.name">
                        {{merchantDetail.merchantName}}
                    </div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.addressSize)"
                         v-show="merchant.address">{{merchantDetail.address}}
                    </div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.mobileSize)"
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
                        <div v-show="order.orderSort" :style="setFontSize(order.orderSortSize)">#1</div>
                        <div v-show="order.ticketNum" :style="setFontSize(order.ticketNumSize)">DE001</div>
                        <div class="text-right" :style="setFontSize(order.eatingWaySize)">
                            <span v-show="order.eatingWay">Delivery</span>
                        </div>
                    </div>
                    <div class="canvas--order--channel" >
                        <div v-if="order.channel">
                            <span v-show="defaultLang === 'zh-hans'" :style="setFontSize(order.zh_hans_channelSize)">在线点餐</span>
                            <span v-show="defaultLang === 'en'" :style="setFontSize(order.en_channelSize)">Online</span>
                        </div>
                        <div v-show="order.createTime" :style="setFontSize(order.createTimeSize)" >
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
                    <div class="canvas--userInfo-text" v-show="user.userName" :style="setFontSize(user.userNameSize)">
                        Chance Smith
                    </div>
                    <div class="canvas--userInfo-text" v-show="user.mobile" :style="setFontSize(user.mobileSize)">
                        987-654-3210
                    </div>
                    <div class="canvas--userInfo-text" v-show="user.address" :style="setFontSize(user.addressSize)">987 Blessing Dr, Atlanta, GA 98760</div>
                </div>
                <svg v-if="user.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--mealInfo" :class="activeFun(meal)" v-if="meal.showPart"
                     @click="selectPartFun('meal')">
                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.quantitySize)">2</div>
                            <div class="part">
                                <div class="mealName">
                                    <div v-show="meal.mealName && english" :style="setFontSize(meal.en_mealNameSize)">
                                        Hot Chocolate Mocha
                                    </div>
                                    <div v-show="meal.mealName && zhHans"
                                         :style="setFontSize(meal.zh_hans_mealNameSize)">热白巧克力摩卡
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.mealPriceSize)">$14.50</div>
                    </div>
                    <svg v-if="meal.partingLine" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                         viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                    </svg>
                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.quantitySize)">2</div>
                            <div class="part">
                                <div class="mealName">
                                    <div v-show="meal.mealName && english" :style="setFontSize(meal.en_mealNameSize)">
                                        Hot Chocolate Mocha
                                    </div>
                                    <div v-show="meal.mealName && zhHans"
                                         :style="setFontSize(meal.zh_hans_mealNameSize)">热白巧克力摩卡
                                    </div>
                                </div>
                                <div class="modifier" :style="setFontSize(meal.specSize)">
                                    <span>+ </span>
                                    <span v-if="english">No Veg </span>
                                    <span v-if="zhHans">不要蔬菜</span>
                                </div>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.mealPriceSize)">$14.50</div>
                    </div>
                    <div class="canvas--mealInfo-note" :style="setFontSize(meal.noteSize)" v-show="meal.note">Note：no
                        spice
                    </div>
                    <svg v-if="meal.partingLine" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                         viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                    </svg>
                    <div class="canvas--mealInfo--meal">
                        <div class="canvas--mealInfo--meal--info">
                            <div class="quantity" v-show="meal.quantity" :style="setFontSize(meal.quantitySize)">2</div>
                            <div class="part">
                                <div class="mealName">
                                    <div v-show="meal.mealName && english" :style="setFontSize(meal.en_mealNameSize)">
                                        Hot Chocolate Mocha
                                    </div>
                                    <div v-show="meal.mealName && zhHans"
                                         :style="setFontSize(meal.zh_hans_mealNameSize)">热白巧克力摩卡
                                    </div>
                                </div>
                                <div class="modifier" :style="setFontSize(meal.specSize)">
                                    <span v-if="english">Large </span>
                                    <span v-if="zhHans">大份</span>
                                </div>
                                <div class="modifier" :style="setFontSize(meal.specSize)">
                                    <span>+1* </span>
                                    <span v-if="english">soy milk </span>
                                    <span v-if="zhHans">豆浆</span>
                                    <span>$0.50</span>
                                </div>
                                <div class="modifier" :style="setFontSize(meal.specSize)">
                                    <span>+2* </span>
                                    <span v-if="english">coffee jelly </span>
                                    <span v-if="zhHans">咖啡冻 </span>
                                    <span>$1.00</span>
                                </div>
                            </div>
                        </div>
                        <div class="price" v-show="meal.mealPrice" :style="setFontSize(meal.mealPriceSize)">$14.50</div>
                    </div>
                </div>
                <svg v-if="meal.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2"
                     fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas-note" :class="activeFun(note)" v-if="note.orderNote" @click="selectPartFun('note')"
                     :style="setFontSize(note.orderNoteSize)">Note：no utensil needed, thank you.
                </div>
                <svg v-if="note.orderNote && !footer.orderType" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                     viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div
                    class="canvas--expense"
                    :class="activeFun(expense)"
                    @click="selectPartFun('expense')"
                    v-if="expense.showPart"
                    >
                    <div class="canvas--expense--item" v-show="expense.discountAmount">
                        <div>
                            <span v-if="english" :style="setFontSize(expense.en_discountAmountSize)">Redeem Points </span>
                            <span v-if="zhHans" :style="setFontSize(expense.zh_hans_discountAmountSize)">积分抵现</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.priceSize)">-$2.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.smallTotal">
                        <div>
                            <span v-if="english" :style="setFontSize(expense.en_smallTotalSize)">Subtotal </span>
                            <span v-if="zhHans" :style="setFontSize(expense.zh_hans_smallTotalSize)">小计</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.priceSize)">$12.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.tax">
                        <div :style="setFontSize(expense.en_smallTotalSize)">Tax1(8%)</div>
                        <div class="text-right" :style="setFontSize(expense.priceSize)">$1.68</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.tip">
                        <div>
                            <span v-if="english" :style="setFontSize(expense.en_tipSize)">Tip </span>
                            <span v-if="zhHans" :style="setFontSize(expense.zh_hans_tipSize)">小费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.priceSize)">$2.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.boxFee">
                        <div>
                            <span v-if="english" :style="setFontSize(expense.en_boxFeeSize)">Packaging Fee </span>
                            <span v-if="zhHans" :style="setFontSize(expense.zh_hans_boxFeeSize)">打包费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.priceSize)">$1.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.deliveryFee">
                        <div>
                            <span v-if="english" :style="setFontSize(expense.en_deliveryFeeSize)">Delivery Fee </span>
                            <span v-if="zhHans" :style="setFontSize(expense.zh_hans_deliveryFeeSize)">配送费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.priceSize)">$3.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.convFee">
                        <div>
                            <span v-if="english" :style="setFontSize(expense.en_convFeeSize)">Convenience Fee </span>
                            <span v-if="zhHans" :style="setFontSize(expense.zh_hans_convFeeSize)">平台费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.priceSize)">$3.10</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.transactionFee">
                        <div>
                            <span v-if="english" :style="setFontSize(expense.en_transactionFeeSize)">Other Feee </span>
                            <span v-if="zhHans" :style="setFontSize(expense.zh_hans_transactionFeeSize)">信用卡手续费</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.priceSize)">$3.10</div>
                    </div>
                    <div class="canvas--expense--total">
                        <div>
                            <span v-if="english" :style="setFontSize(expense.en_subtotalSize)">Total </span>
                            <span v-if="zhHans" :style="setFontSize(expense.zh_hans_subtotalSize)">总计</span>
                        </div>
                        <div class="text-right" :style="setFontSize(expense.totalPriceSize)">$2.00</div>
                    </div>
                </div>
                <svg v-if="expense.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2"
                     viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--payWrp" :class="activeFun(pay)" @click="selectPartFun('pay')">
                    <div class="canvas--payWrp--item" v-show="pay.orderSn" :style="setFontSize(pay.orderSnSize)">
                        <div v-if="defaultLang === 'en'">Order Number</div>
                        <div v-if="defaultLang === 'zh-hans'">订单号</div>
                        <div class="text-right">202212310835001</div>
                    </div>
                    <div class="canvas--payWrp--item" v-show="pay.payStatus" :style="setFontSize(pay.payStatusSize)">
                        <div v-if="defaultLang === 'en'">Payment Status</div>
                        <div v-if="defaultLang === 'zh-hans'">支付状态</div>
                        <div class="text-right">Paid</div>
                    </div>
                    <div class="canvas--payWrp--item" v-show="pay.payType" :style="setFontSize(pay.payTypeSize)">
                        <div v-if="defaultLang === 'en'">Payment Method</div>
                        <div v-if="defaultLang === 'zh-hans'">支付方式</div>
                        <div class="text-right">CardPointe</div>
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
                        <div class="canvas--footer-text" :style="setFontSize(footer.imageInstructionsSize)">
                            {{footer.imageInstructions}}
                        </div>
                        <div class="canvas--footer-image" v-if="footer.imageUrl">
                            <img :src="footer.imageUrl" alt="">
                        </div>
                    </div>
                    <div class="canvas--footer-instructions" :style="setFontSize(footer.bottomTextInstructionsSize)"
                         v-show="footer.bottomText">{{footer.bottomTextInstructions}}
                    </div>
                    <div class="canvas--footer--orderType" v-if="footer.orderType">
                        <svg class="orderType-line" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2"
                             fill="none">
                            <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                        </svg>
                        <div class="titleWrp">Delivery</div>
                    </div>
                    <div class="canvas--footer-printed" :style="setFontSize(footer.printerSize)"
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

    export default {
        filters: {
            formatAMPM
        },
        data() {
            return {
                language: null,
                sliderValue: 50,
                languageOptions: [],
                //当前选中的模块
                curPart: null,
                curKey: null,
                //小票的配置
                ticketConfig: {
                    other: {
                        font: 'default',
                        //餐品价格为0
                        showMealPrice0: true
                    },
                    merchant: {
                        type: 'merchant',
                        //是否显示门店信息
                        showPart: false,
                        logo: false,
                        name: false,
                        address: false,
                        mobile: false,
                        orderNum: false,
                        //店名
                        nameSize: 28,
                        //地址
                        addressSize: 16,
                        mobileSize: 16,
                        //默认字体大小
                        defaultSize_1: 28,
                        defaultSize_2: 16,
                        all_slider: 50,
                        //顶部留白
                        topBlank: 0
                    },
                    order: {
                        type: 'order',
                        showPart: true,
                        orderSort: true,
                        ticketNum: true,
                        eatingWay: true,
                        //点餐渠道
                        channel: true,
                        createTime: true,
                        //订单序号
                        orderSortSize: 28,
                        ticketNumSize: 28,
                        eatingWaySize: 28,
                        zh_hans_channelSize: 16,
                        en_channelSize: 16,
                        createTimeSize: 16,

                        defaultSize_1: 28,
                        defaultSize_2: 16,
                        all_slider: 50
                    },
                    user: {
                        type: 'user',
                        showPart: false,
                        userName: false,
                        address: false,
                        mobile: false,
                        userNameSize: 20,
                        mobileSize: 20,
                        addressSize: 20,
                        defaultSize_1: 20,
                        all_slider: 50
                    },
                    meal: {
                        type: 'meal',
                        showPart: true,
                        quantity: true,
                        mealName: true,
                        mealPrice: false,
                        note: true,
                        partingLine: true,
                        quantitySize: 20,
                        en_mealNameSize: 20,
                        zh_hans_mealNameSize: 20,
                        mealPriceSize: 20,
                        //规格
                        specSize: 16,
                        noteSize: 16,

                        defaultSize_1: 20,
                        defaultSize_2: 16,
                        all_slider: 50
                    },
                    note: {
                        type: 'note',
                        orderNote: true,
                        orderNoteSize: 20,
                        defaultSize_1: 20,
                        all_slider: 50
                    },
                    expense: {
                        type: 'expense',
                        showPart: false,
                        //积分低现
                        discountAmount: false,
                        //小计
                        smallTotal: false,
                        //总计
                        subtotal: false,
                        tax: false,
                        tip: false,
                        //信用卡手续费
                        transactionFee: false,
                        //平台费
                        convFee: false,
                        //打包费
                        boxFee: false,
                        //配送费
                        deliveryFee: false,
                        priceSize: 16,
                        totalPriceSize: 20,
                        en_discountAmountSize: 16,
                        zh_hans_discountAmountSize: 16,
                        en_smallTotalSize: 16,
                        zh_hans_smallTotalSize: 16,
                        en_subtotalSize: 16,
                        zh_hans_subtotalSize: 16,
                        en_taxSize: 16,
                        // zh_hans_taxSize: 16,
                        en_tipSize: 16,
                        zh_hans_tipSize: 16,
                        en_transactionFeeSize: 16,
                        zh_hans_transactionFeeSize: 16,
                        en_convFeeSize: 16,
                        zh_hans_convFeeSize: 16,
                        en_boxFeeSize: 16,
                        zh_hans_boxFeeSize: 16,
                        en_deliveryFeeSize: 16,
                        zh_hans_deliveryFeeSize: 16,

                        defaultSize_1: 16,
                        defaultSize_2: 20,
                        all_slider: 50
                    },
                    pay: {
                        type: 'pay',
                        showPart: false,
                        //订单号
                        orderSn: false,
                        //支付状态
                        payStatus: false,
                        //支付方式
                        payType: false,
                        barCode: false,
                        orderSnSize: 16,
                        payStatusSize: 16,
                        payTypeSize: 16,

                        defaultSize_1: 16,
                        all_slider: 50
                    },
                    footer: {
                        type: 'footer',
                        ticketImage: false,
                        imageInstructions: '扫描二维码下载App 官网地址：http://POSBEE.com',
                        imageUrl: null,
                        bottomText: false,
                        bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',

                        //打印时间
                        printerTime: true,
                        //打印机名称
                        printerName: true,
                        //就餐方式
                        orderType: true,

                        imageInstructionsSize: 16,
                        printerSize: 16,
                        bottomTextInstructionsSize: 24,

                        defaultSize_1: 24,
                        defaultSize_2: 16,
                        //底部文案
                        bottomBlank: 0,
                        all_slider: 50
                    }
                },
                //小票需要现实的语言
                ticketLanguage: [],
                //默认语言
                defaultLang: null
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('printer', ['submitParams', 'schemeDetail']),
            merchant() {
                return this.ticketConfig.merchant
            },
            order() {
                return this.ticketConfig.order
            },
            user() {
                return this.ticketConfig.user
            },
            meal() {
                return this.ticketConfig.meal
            },
            note() {
                return this.ticketConfig.note
            },
            expense() {
                return this.ticketConfig.expense
            },
            pay() {
                return this.ticketConfig.pay
            },
            footer() {
                return this.ticketConfig.footer
            },
            payShowPart() {
                const {pay} = this
                return !(!pay.orderSn && !pay.payStatus && !pay.payType && !pay.barCode)
            },
            canvasStyle() {
                const {ticketConfig} = this.ticketConfig
                let topBlank = ticketConfig?.merchant.topBlank || 0
                let bottomBlank = ticketConfig?.footer.bottomBlank || 0
                return `padding-top: ${topBlank * 20}px;padding-bottom: ${bottomBlank * 20}px`
            },
            //英文
            english() {
                return this.ticketLanguage.some(item => item.tCode === 'en')
            },
            //简体中文
            zhHans() {
                return this.ticketLanguage.some(item => item.tCode === 'zh-hans')
            }
        },
        watch: {
            schemeDetail: {
                handler(newVal) {
                    // if(newVal.ticketConfig) {
                    //     let obj = JSON.parse(newVal.ticketConfig)
                    //     if(obj) {
                    //         this.ticketConfig = obj
                    //         return
                    //     }
                    // }
                    // this.$store.commit('printer/SUBMIT_PARAMS', {
                    //     ticketConfig: this.ticketConfig
                    // })
                },
                deep: true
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
        created() {
            //全局挂载修改小票配置的方法
            this.$bus.$on('updateTicketConfig', (type, config) => {
                for (let key in config) {
                    this.ticketConfig[type][key] = config[key]
                }
            })
            //挂载修改语言的方法
            this.$bus.$on('updateTicketLanguage', this.updateTicketLanguage)
        },
        beforeDestroy() {
            this.$bus.$off('updateTicketConfig')
            this.$bus.$off('updateTicketLanguage')
        },
        methods: {
            activeFun(val) {
                if (val.type === this.curPart?.type) {
                    return 'part-active'
                }
                return ''
            },
            selectPartFun(type) {
                for (let key in this.ticketConfig) {
                    if (type !== key) {
                        continue
                    }
                    this.curPart = this.ticketConfig[type]

                    if (type === 'merchant') {
                        this.sliderValue = this.ticketConfig[type].all_slider
                    } else if (type === 'order') {
                        const {language} = this
                        if (language?.code === 'all') {
                            //全部语言
                            this.sliderValue = this.ticketConfig[type].all_slider
                        } else {
                            //其他语言
                            this.sliderValue = this.ticketConfig[type][`${language.code}_${language.id}_slider`]
                        }
                    }
                }
            },
            setFontSize(val) {
                let size = Number(val).toFixed(2)
                return `font-size: ${size}px;`
            },
            sliderChangeFun(val) {
                const {curPart} = this
                if (!curPart) {
                    return
                }
                const {language} = this
                let changeVal = (Number(val - 50) / 100) + 1
                //如门店信息、客户信息、单号、时间、餐品数量、金额、备注内容等，没有指定语言且商家无法配置多语言的，这些字段统一只有语言选择全部的时候才能进行放大缩小
                if (language?.code === 'all') {
                    this.ticketConfig[curPart.type].all_slider = val
                    if (curPart.type === 'merchant') {
                        this.ticketConfig[curPart.type].nameSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].addressSize = curPart.defaultSize_2 * changeVal
                        this.ticketConfig[curPart.type].mobileSize = curPart.defaultSize_2 * changeVal
                    } else if (curPart.type === 'order') {
                        this.ticketConfig[curPart.type].orderSortSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].ticketNumSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].createTimeSize = curPart.defaultSize_2 * changeVal
                        //字号受到多个语言的控制
                        this.ticketConfig[curPart.type].eatingWaySize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].zh_hans_channelSize = curPart.defaultSize_2 * changeVal
                        this.ticketConfig[curPart.type].en_channelSize = curPart.defaultSize_2 * changeVal
                    } else if (curPart.type === 'user') {
                        this.ticketConfig[curPart.type].userNameSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].mobileSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].addressSize = curPart.defaultSize_1 * changeVal
                    } else if (curPart.type === 'meal') {
                        this.ticketConfig[curPart.type].quantitySize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].en_mealNameSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].zh_hans_mealNameSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].mealPriceSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].specSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].noteSize = curPart.defaultSize_1 * changeVal
                    }else if(curPart.type === 'note') {
                        this.ticketConfig[curPart.type].orderNoteSize = curPart.defaultSize_1 * changeVal
                    }else if(curPart.type === 'expense') {
                        [
                            'en_discountAmountSize',
                            'en_smallTotalSize',
                            'en_subtotalSize',
                            'en_taxSize',
                            'en_tipSize',
                            'en_transactionFeeSize',
                            'en_convFeeSize',
                            'en_boxFeeSize',
                            'en_deliveryFeeSize'
                        ].map(item => {
                            this.ticketConfig[curPart.type][item] = curPart.defaultSize_1 * changeVal
                        })
                        [
                            'zh_hans_discountAmountSize',
                            'zh_hans_smallTotalSize',
                            'zh_hans_subtotalSize',
                            'zh_hans_tipSize',
                            'zh_hans_transactionFeeSize',
                            'zh_hans_convFeeSize',
                            'zh_hans_boxFeeSize',
                            'zh_hans_deliveryFeeSize'
                        ].map(item => {
                            this.ticketConfig[curPart.type][item] = curPart.defaultSize_1 * changeVal
                        })
                    }else if(curPart.type === 'pay') {
                        ['orderSnSize', 'payStatusSize', 'payTypeSize'].map(item => {
                            this.ticketConfig[curPart.type][item] = curPart.defaultSize_1 * changeVal
                        })
                    }else if(curPart.type === 'footer') {
                        this.ticketConfig[curPart.type].bottomTextInstructionsSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].imageInstructionsSize = curPart.defaultSize_2 * changeVal
                        this.ticketConfig[curPart.type].printerSize = curPart.defaultSize_2 * changeVal
                    }
                    return
                }else if(language?.code === 'zh-hans') {
                    this.ticketConfig[curPart.type].zh_hans_slider = val
                    if(curPart.type === 'order') {
                        this.ticketConfig[curPart.type].zh_hans_channelSize = curPart.defaultSize_1 * changeVal
                    }else if(curPart.type === 'meal') {
                        this.ticketConfig[curPart.type].zh_hans_mealNameSize = curPart.defaultSize_1 * changeVal
                    }else if(curPart.type === 'expense') {
                        [
                            'zh_hans_discountAmountSize',
                            'zh_hans_smallTotalSize',
                            'zh_hans_subtotalSize',
                            'zh_hans_tipSize',
                            'zh_hans_transactionFeeSize',
                            'zh_hans_convFeeSize',
                            'zh_hans_boxFeeSize',
                            'zh_hans_deliveryFeeSize',
                        ].map(item => {
                            this.ticketConfig[curPart.type][item] = curPart.defaultSize_1 * changeVal
                        })
                    }
                }else if(language.code === 'en') {
                    this.ticketConfig[curPart.type].en_slider = val
                    if(curPart.type === 'order') {
                        this.ticketConfig[curPart.type].en_channelSize = curPart.defaultSize_1 * changeVal
                    }else if(curPart.type === 'meal') {
                        this.ticketConfig[curPart.type].en_mealNameSize = curPart.defaultSize_1 * changeVal
                    }else if(curPart.type === 'expense') {
                        [
                            'en_discountAmountSize',
                            'en_smallTotalSize',
                            'en_subtotalSize',
                            'en_tipSize',
                            'en_transactionFeeSize',
                            'en_convFeeSize',
                            'en_boxFeeSize',
                            'en_deliveryFeeSize',
                        ].map(item => {
                            this.ticketConfig[curPart.type][item] = curPart.defaultSize_1 * changeVal
                        })
                    }
                }
            },
            updateTicketLanguage(val) {
                this.defaultLang = val[0]?.code
                let list = val.map(item => {
                    item.tCode = item.code
                    //除了中文和英文，其他都默认显示英文
                    if (['en', 'zh-hans'].includes(item.code)) {
                        return item
                    }
                    item.tCode = 'en'
                    return item
                })
                this.ticketLanguage = [{
                    id: null,
                    code: 'all',
                    tCode: 'all',
                    name: '全部语言'
                }, ...list]
                this.language = this.ticketLanguage[0]
                for (let key in this.ticketConfig) {
                    //往配置中插入对应语言的slider初始值
                    this.ticketLanguage.map(item => {
                        // this.ticketConfig[key][`${item.id}_slider`] = 50
                        this.ticketConfig[key].zh_hans_slider = 50
                        this.ticketConfig[key].en_slider = 50
                    })
                }
            },
            langSelectFun(val) {
                if(!this.curPart) {
                    return
                }
                if(val.code === 'all') {
                    this.sliderValue = this.curPart.all_slider
                }else if(val.code === 'zh-hans') {
                    this.sliderValue = this.curPart.zh_hans_slider
                }else if(val.code === 'en') {
                    this.sliderValue = this.curPart.en_slider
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
                grid-template-columns: 33.33% 33.33% 33.33%;
                font-family: DIN-Bold;
            }

            &--channel {
                width: 100%;
                font-size: 16px;
                display: flex;
                align-items: center;
                color: #999999;
                div:first-child{
                    width: 33.33%;
                }
                div:last-child{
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
            &--orderType{
                width: 100%;
                height: fit-content;
                display: flex;
                justify-content: center;
                position: relative;
                .orderType-line{
                    position: absolute;
                    top: 50%;
                    left: 0;
                    transform: translateY(-50%);
                    z-index: 0;
                }
                .titleWrp{
                    padding: 0 20px;
                    background-color: #fafafa;
                    font-size: 24px;
                    z-index: 1;
                }
            }

            &-text {
                font-size: 16px;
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
            }

            &-printed {
                font-size: 16px;
                text-align: center;
                margin-top: 12px;
                border: 2px solid #fafafa;
            }
        }
    }

    .part-active {
        border: 2px solid #695AFF;
        background-color: #ffffff;
    }
</style>
