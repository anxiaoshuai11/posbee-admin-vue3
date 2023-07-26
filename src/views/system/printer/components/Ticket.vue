<template>
    <div class="ticket">
        <v-select
            v-model="language"
            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
            label="name"
            :options="languageOptions"
            placeholder="请选择语言"
            :clearable="false"
        />
        <div class="ticket--slider mt-32">
            <vue-slider v-model="sliderValue" :disabled="language.id !== null" :min="0" @change="sliderChangeFun" :max="100" direction="ltr"/>
        </div>
        <div class="ticket-instructions">* 点击小票中的模块，可以对该模块进行整体文字大小调整</div>
        <vue-perfect-scrollbar
            :settings="{maxScrollbarLength: 150}"
            class="mt-28"
            style="height: 61vh"
        >
            <div class="canvas cursor-pointer" :style="canvasStyle">
                <div class="canvas--merchant" :class="activeFun(merchant)" v-if="merchant.showPart" @click="selectPartFun('merchant')">
                    <svg v-if="merchant.logo" class="mt-8" xmlns="http://www.w3.org/2000/svg" width="110" height="101" viewBox="0 0 110 101" fill="none">
                        <path d="M65.4982 99.3135L77.6548 78.4518H96.1577C97.4279 78.4518 98.6026 77.7736 99.2385 76.673L109.523 58.8542C110.159 57.7536 110.159 56.3973 109.523 55.2966L99.2385 37.4779C98.6026 36.3772 97.4295 35.6991 96.1577 35.6991H86.5268C86.3148 35.6602 86.0964 35.6375 85.8731 35.6375H77.6112L69.3799 21.378L77.6128 7.11683H85.7744C87.6902 7.11683 89.3374 5.64393 89.4281 3.73079C89.5235 1.68816 87.8957 0 85.8747 0H75.5594C74.2892 0 73.1145 0.678179 72.4786 1.7788L63.1859 17.8787H46.7834L37.4907 1.7788C36.8548 0.678179 35.6817 0 34.4098 0H24.2256C22.3098 0 20.6626 1.47289 20.572 3.38604C20.4765 5.42866 22.1043 7.11683 24.1253 7.11683H32.3565L40.5634 21.3343L32.3079 35.6375H24.1269C23.9036 35.6375 23.6852 35.6586 23.4732 35.6991H13.8423C12.5721 35.6991 11.3974 36.3772 10.7615 37.4779L0.476931 55.2966C-0.158977 56.3973 -0.158977 57.7536 0.476931 58.8542L10.7615 76.673C11.3974 77.7736 12.5705 78.4518 13.8423 78.4518H32.3452L44.2268 99.2763C44.9598 100.947 47.2073 101.251 48.1846 100.83C49.8496 100.111 50.2849 98.0818 54.8964 98.0818C59.4611 98.0818 59.8009 99.8185 61.372 100.548C62.3461 101.003 64.8784 100.401 65.4982 99.3135ZM63.126 24.9971L71.3572 39.2583L63.126 53.5194H46.7478L38.4987 39.2291L46.7122 24.9987H63.126V24.9971ZM42.9064 67.2902L46.7478 60.6347H63.2522L67.634 68.2273C63.6293 66.837 59.3462 66.0827 54.8948 66.0827C50.5406 66.0827 46.3465 66.8062 42.4178 68.1383L42.9064 67.2902ZM39.3515 76.3768C44.0148 73.8988 49.2995 72.5004 54.8948 72.5004C60.5549 72.5004 65.8962 73.9328 70.6 76.4626L67.6486 81.6355C63.8153 79.6156 59.4805 78.4761 54.8948 78.4761C50.3723 78.4761 46.0973 79.5832 42.3045 81.5514L39.3515 76.3768ZM54.8948 84.8921C58.3333 84.8921 61.5905 85.7095 64.4949 87.1629L61.2944 92.7745C59.3381 91.8681 57.1731 91.3615 54.8948 91.3615C52.6813 91.3615 50.5745 91.839 48.6619 92.6968L45.4581 87.0804C48.3222 85.6787 51.5195 84.8921 54.8948 84.8921ZM7.66448 57.0754L15.8957 42.8143H32.2723L40.5456 57.1483L36.4729 64.2052L32.3581 71.335H15.8941L7.66448 57.0754ZM94.1059 71.3366H77.6435L69.4123 57.077L77.6435 42.8159H94.1043L102.336 57.077L94.1059 71.3366Z"
                              fill="#333333"/>
                    </svg>
                    <div class="canvas--merchant-name" :style="setFontSize(merchant.fontSize_1)" v-show="merchant.name">POSBEE</div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.fontSize_2)" v-show="merchant.address">9999 Buford Hwy NE, Chamblee, GA 30342</div>
                    <div class="canvas--merchant-text" :style="setFontSize(merchant.fontSize_2)" v-show="merchant.mobile">206-451-2559</div>
                </div>
                <svg v-if="merchant.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--order" :class="activeFun(order)" v-if="order.showPart" @click="selectPartFun('order')">
                    <div class="canvas--order--way" :style="setFontSize(order.fontSize_1)">
                        <div>
                            <span v-show="order.orderSort">#1</span>
                        </div>
                        <div>
                            <span v-show="order.ticketNum">DE001</span>
                        </div>
                        <div class="text-right">
                            <span v-show="order.eatingWay">Delivery</span>
                        </div>
                    </div>
                    <div class="canvas--order--channel" :style="setFontSize(order.fontSize_2)">
                        <div>
                            <span v-show="order.channel">Online</span>
                        </div>
                        <div v-show="order.createTime">
                            <div>12/8/2022</div>
                            <div>7:58:11 AM</div>
                        </div>
                    </div>
                </div>
                <svg v-if="order.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--userInfo" :class="activeFun(user)" v-if="user.showPart" @click="selectPartFun('user')" :style="setFontSize(user.fontSize_1)">
                    <div class="canvas--userInfo-text" v-show="user.userName">Chance Smith</div>
                    <div class="canvas--userInfo-text" v-show="user.mobile">987-654-3210</div>
                    <div class="canvas--userInfo-text" v-show="user.address">987 Blessing Dr, Atlanta, GA 98760</div>
                </div>
                <svg v-if="user.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--mealInfo" :class="activeFun(meal)" v-if="meal.showPart" @click="selectPartFun('meal')">
                    <div class="canvas--mealInfo--meal" :style="setFontSize(meal.fontSize_1)">
                        <div v-show="meal.quantity">2</div>
                        <div v-show="meal.mealName">Hot Chocolate Mocha</div>
                        <div v-show="meal.mealPrice" class="text-right">$14.50</div>
                    </div>
                    <svg v-if="meal.partingLine" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                    </svg>
                    <div class="canvas--mealInfo--meal" :style="setFontSize(meal.fontSize_1)">
                        <div v-show="meal.quantity">2</div>
                        <div v-show="meal.mealName">Hot Chocolate Mocha</div>
                        <div v-show="meal.mealPrice" class="text-right">$14.50</div>
                    </div>
                    <div class="canvas--mealInfo-modifier" :style="setFontSize(meal.fontSize_2)">+ No Veg</div>
                    <div class="canvas--mealInfo-note" :style="setFontSize(meal.fontSize_2)" v-show="meal.note">Note：no spice</div>
                    <svg v-if="meal.partingLine" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                        <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                    </svg>
                    <div class="canvas--mealInfo--meal" :style="setFontSize(meal.fontSize_1)">
                        <div class="info">
                            <div v-show="meal.quantity">2</div>
                            <div v-show="meal.mealName">Hot Chocolate Mocha</div>
                        </div>
                        <div class="price" v-show="meal.mealPrice">$14.50</div>
                    </div>
                    <div class="canvas--mealInfo-modifier" :style="setFontSize(meal.fontSize_2)">Large</div>
                    <div class="canvas--mealInfo-modifier" :style="setFontSize(meal.fontSize_2)">+1* soy milk $0.50</div>
                    <div class="canvas--mealInfo-modifier" :style="setFontSize(meal.fontSize_2)">+2* coffee jelly $1.00</div>
                </div>
                <svg v-if="meal.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas-note" :class="activeFun(note)" v-if="note.orderNote" @click="selectPartFun('note')" :style="setFontSize(note.fontSize_2)">Note：no utensil needed, thank you.</div>
                <svg v-if="note.orderNote" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div
                    class="canvas--expense"
                    :class="activeFun(expense)"
                    @click="selectPartFun('expense')"
                    v-if="expense.showPart"
                    :style="setFontSize(expense.fontSize_1)">
                    <div class="canvas--expense--item" v-show="expense.discountAmount">
                        <div>Redeem Points</div>
                        <div class="text-right">-$2.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.smallTotal">
                        <div>Subtotal</div>
                        <div class="text-right">$12.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.tax">
                        <div>Tax1(8%)</div>
                        <div class="text-right">$1.68</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.tip">
                        <div>Tip</div>
                        <div class="text-right">$2.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.boxFee">
                        <div>Packaging Fee</div>
                        <div class="text-right">$1.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.boxFee">
                        <div>Packaging Fee</div>
                        <div class="text-right">$1.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.deliveryFee">
                        <div>Delivery Fee</div>
                        <div class="text-right">$3.00</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.convFee">
                        <div>Convenience Fee</div>
                        <div class="text-right">$3.10</div>
                    </div>
                    <div class="canvas--expense--item" v-show="expense.transactionFee">
                        <div>Other Feee</div>
                        <div class="text-right">$3.10</div>
                    </div>
                    <div class="canvas--expense--total" :style="setFontSize(expense.fontSize_2)">
                        <div>Total </div>
                        <div class="text-right">$2.00</div>
                    </div>
                </div>
                <svg v-if="expense.showPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--payWrp" :class="activeFun(pay)" @click="selectPartFun('pay')" :style="setFontSize(pay.fontSize_1)">
                    <div class="canvas--payWrp--item" v-show="pay.orderSn">
                        <div>Order Number</div>
                        <div class="text-right">202212310835001</div>
                    </div>
                    <div class="canvas--payWrp--item" v-show="pay.payStatus">
                        <div>Payment Status</div>
                        <div class="text-right">Paid</div>
                    </div>
                    <div class="canvas--payWrp--item" v-show="pay.payType">
                        <div>Payment Method</div>
                        <div class="text-right">CardPointe</div>
                    </div>
                    <svg v-if="pay.barCode" class="bar-code" xmlns="http://www.w3.org/2000/svg" width="380" height="74" viewBox="0 0 380 74" fill="none">
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M1.78284 74.0004H12.4799C13.4649 74.0004 14.2627 73.5405 14.2627 72.9726V1.02811C14.2627 0.460281 13.4649 0.000366211 12.4799 0.000366211H1.78284C0.797822 0.000366211 0 0.460281 0 1.02811V72.9726C0 73.5405 0.797822 74.0004 1.78284 74.0004ZM73.1099 74.0004H83.807C84.792 74.0004 85.5898 73.5405 85.5898 72.9726V1.02811C85.5898 0.460281 84.792 0.000366211 83.807 0.000366211H73.1099C72.1249 0.000366211 71.3271 0.460281 71.3271 1.02811V72.9726C71.3271 73.5405 72.1249 74.0004 73.1099 74.0004ZM62.3861 72.9726C62.3861 73.5405 63.184 74.0004 64.169 74.0004C65.154 74.0004 65.9518 73.5405 65.9518 72.9726V1.02811C65.9518 0.460281 65.154 0.000366211 64.169 0.000366211C63.184 0.000366211 62.3861 0.460281 62.3861 1.02811V72.9726ZM94.5263 74.0004H105.223C106.208 74.0004 107.006 73.5405 107.006 72.9726V1.02811C107.006 0.460281 106.208 0.000366211 105.223 0.000366211H94.5263C93.5413 0.000366211 92.7435 0.460281 92.7435 1.02811V72.9726C92.7435 73.5405 93.5413 74.0004 94.5263 74.0004ZM172.969 74.0004H183.666C184.649 74.0004 185.449 73.5405 185.449 72.9726V1.02811C185.449 0.460281 184.651 0.000366211 183.666 0.000366211H172.969C171.984 0.000366211 171.186 0.460281 171.186 1.02811V72.9726C171.186 73.5405 171.984 74.0004 172.969 74.0004ZM119.426 74.0004H122.992C123.974 74.0004 124.775 73.5405 124.775 72.9726V1.02811C124.775 0.460281 123.977 0.000366211 122.992 0.000366211H119.426C118.441 0.000366211 117.643 0.460281 117.643 1.02811V72.9726C117.643 73.5405 118.441 74.0004 119.426 74.0004ZM23.0878 74.0004H48.0476C49.0326 74.0004 49.8305 73.5405 49.8305 72.9726V1.02811C49.8305 0.460281 49.0326 0.000366211 48.0476 0.000366211H23.0878C22.1028 0.000366211 21.305 0.460281 21.305 1.02811V72.9726C21.305 73.5405 22.1028 74.0004 23.0878 74.0004ZM137.306 74.0004H162.265C163.25 74.0004 164.048 73.5405 164.048 72.9726V1.02811C164.048 0.460281 163.25 0.000366211 162.265 0.000366211H137.306C136.321 0.000366211 135.523 0.460281 135.523 1.02811V72.9726C135.523 73.5405 136.321 74.0004 137.306 74.0004ZM196.334 74.0004H207.031C208.016 74.0004 208.814 73.5405 208.814 72.9726V1.02811C208.814 0.460281 208.016 0.000366211 207.031 0.000366211H196.334C195.349 0.000366211 194.551 0.460281 194.551 1.02811V72.9726C194.551 73.5405 195.349 74.0004 196.334 74.0004ZM267.661 74.0004H278.358C279.343 74.0004 280.141 73.5405 280.141 72.9726V1.02811C280.141 0.460281 279.343 0.000366211 278.358 0.000366211H267.661C266.676 0.000366211 265.878 0.460281 265.878 1.02811V72.9726C265.878 73.5405 266.676 74.0004 267.661 74.0004ZM256.937 72.9726C256.937 73.5405 257.735 74.0004 258.72 74.0004C259.705 74.0004 260.503 73.5405 260.503 72.9726V1.02811C260.503 0.460281 259.705 0.000366211 258.72 0.000366211C257.735 0.000366211 256.937 0.460281 256.937 1.02811V72.9726ZM289.077 74.0004H299.774C300.759 74.0004 301.557 73.5405 301.557 72.9726V1.02811C301.557 0.460281 300.759 0.000366211 299.774 0.000366211H289.077C288.092 0.000366211 287.294 0.460281 287.294 1.02811V72.9726C287.294 73.5405 288.092 74.0004 289.077 74.0004ZM367.52 74.0004H378.217C379.2 74.0004 380 73.5405 380 72.9726V1.02811C380 0.460281 379.202 0.000366211 378.217 0.000366211H367.52C366.535 0.000366211 365.737 0.460281 365.737 1.02811V72.9726C365.737 73.5405 366.535 74.0004 367.52 74.0004ZM313.977 74.0004H317.543C318.525 74.0004 319.325 73.5405 319.325 72.9726V1.02811C319.325 0.460281 318.528 0.000366211 317.543 0.000366211H313.977C312.992 0.000366211 312.194 0.460281 312.194 1.02811V72.9726C312.194 73.5405 312.992 74.0004 313.977 74.0004ZM217.639 74.0004H242.599C243.584 74.0004 244.381 73.5405 244.381 72.9726V1.02811C244.381 0.460281 243.584 0.000366211 242.599 0.000366211H217.639C216.654 0.000366211 215.856 0.460281 215.856 1.02811V72.9726C215.856 73.5405 216.654 74.0004 217.639 74.0004ZM331.857 74.0004H356.816C357.801 74.0004 358.599 73.5405 358.599 72.9726V1.02811C358.599 0.460281 357.801 0.000366211 356.816 0.000366211H331.857C330.872 0.000366211 330.074 0.460281 330.074 1.02811V72.9726C330.074 73.5405 330.872 74.0004 331.857 74.0004Z" fill="#333333"/>
                    </svg>
                </div>
                <svg v-if="payShowPart" xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--footer" :class="activeFun(footer)" @click="selectPartFun('footer')">
                    <div v-show="footer.ticketImage">
                        <div class="canvas--footer-text" :style="setFontSize(footer.fontSize_2)">{{footer.imageInstructions}}</div>
                        <div class="canvas--footer-image" v-if="footer.imageUrl">
                            <img :src="footer.imageUrl" alt="">
                        </div>
                    </div>
                    <div class="canvas--footer-instructions" :style="setFontSize(footer.fontSize_1)" v-show="footer.bottomText">{{footer.bottomTextInstructions}}</div>
                    <div class="canvas--footer-printed" :style="setFontSize(footer.fontSize_2)" v-if="footer.printerTime || footer.printerName">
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
                language: {id: null, name: '全部语言'},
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
                        showPart: true,
                        logo: true,
                        name: true,
                        address: true,
                        mobile: true,
                        orderNum: true,
                        fontSize_1: 28,
                        fontSize_2: 16,
                        defaultSize_1: 28,
                        defaultSize_2: 16,
                        sliderValue: 50,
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
                        fontSize_1: 28,
                        fontSize_2: 16,
                        defaultSize_1: 28,
                        defaultSize_2: 16,
                        sliderValue: 50
                    },
                    user: {
                        type: 'user',
                        showPart: true,
                        userName: true,
                        address: true,
                        mobile: true,
                        fontSize_1: 20,
                        defaultSize_1: 20,
                        sliderValue: 50
                    },
                    meal: {
                        type: 'meal',
                        showPart: true,
                        quantity: true,
                        mealName: true,
                        mealPrice: true,
                        note: true,
                        partingLine: true,
                        fontSize_1: 20,
                        fontSize_2: 16,
                        defaultSize_1: 20,
                        defaultSize_2: 16,
                        sliderValue: 50
                    },
                    note: {
                        type: 'note',
                        orderNote: true,
                        fontSize_1: 20,
                        defaultSize_1: 20,
                        sliderValue: 50
                    },
                    expense: {
                        type: 'expense',
                        showPart: true,
                        //积分低现
                        discountAmount: true,
                        //小计
                        smallTotal: true,
                        //总计
                        subtotal: true,
                        tax: true,
                        tip: true,
                        //信用卡手续费
                        transactionFee: true,
                        //平台费
                        convFee: true,
                        //打包费
                        boxFee: true,
                        //配送费
                        deliveryFee: true,
                        fontSize_1: 16,
                        fontSize_2: 20,
                        defaultSize_1: 16,
                        defaultSize_2: 20,
                        sliderValue: 50
                    },
                    pay: {
                        type: 'pay',
                        showPart: true,
                        //订单号
                        orderSn: true,
                        //支付状态
                        payStatus: true,
                        //支付方式
                        payType: true,
                        barCode: true,
                        fontSize_1: 16,
                        defaultSize_1: 16,
                        sliderValue: 50
                    },
                    footer: {
                        type: 'footer',
                        ticketImage: true,
                        imageInstructions: '扫描二维码下载App 官网地址：http://POSBEE.com',
                        imageUrl: null,
                        //打印时间
                        printerTime: true,
                        //打印机名称
                        printerName: true,
                        fontSize_1: 24,
                        fontSize_2: 16,
                        defaultSize_1: 24,
                        defaultSize_2: 16,
                        sliderValue: 50,
                        //底部文案
                        bottomText: true,
                        bottomTextInstructions: 'To provide customers with more newer, fresher and higher quality delicious experiences.',
                        bottomBlank: 0
                    }
                }
            }
        },
        computed: {
            ...mapState('printer', ['languageList', 'submitParams', 'schemeDetail']),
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
                const {merchant, footer} = this.ticketConfig
                return `padding-top: ${merchant.topBlank * 20}px;padding-bottom: ${footer.bottomBlank * 20}px`
            },
        },
        watch: {
            languageList(newVal) {
                this.languageOptions = [{
                    id: null,
                    name: '全部语言'
                }, ...newVal]
            },
            schemeDetail: {
                handler(newVal) {
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        ...this.submitParams,
                        ticketConfig: null
                    })
                    // if(typeof newVal.ticketConfig === 'string') {
                    //     this.ticketConfig = JSON.parse(newVal.ticketConfig)
                    // }else {
                    //     this.$store.commit('printer/SUBMIT_PARAMS', {
                    //         ...this.submitParams,
                    //         ticketConfig: this.ticketConfig
                    //     })
                    // }
                },
                deep: true
            },
            ticketConfig: {
                handler(newVal) {
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        ...this.submitParams,
                        ticketConfig: newVal
                    })
                },
                deep: true
            }
        },
        created() {
            //全局挂载修改小票配置的方法
            this.$bus.$on('updateTicketConfig', (type, config) => {
                for(let key in config) {
                    this.ticketConfig[type][key] = config[key]
                }
            })
        },
        beforeDestroy() {
            this.$bus.$off('ticket_merchant')
        },
        methods: {
            activeFun(val) {
                if(val.type === this.curPart?.type) {
                    return 'part-active'
                }
                return ''
            },
            selectPartFun(type) {
                for(let key in this.ticketConfig) {
                    if(type === key) {
                        this.sliderValue = this.ticketConfig[type].sliderValue
                        this.curPart = JSON.parse(JSON.stringify(this.ticketConfig[type]))
                    }
                }
            },
            setFontSize(val) {
                let size = Number(val).toFixed(2)
                return `font-size: ${size}px;`
            },
            sliderChangeFun(val) {
                const {curPart} = this
                if(!curPart) {
                    return
                }
                this.ticketConfig[curPart.type].sliderValue = val
                if(curPart?.fontSize_1) {
                    this.ticketConfig[curPart.type].fontSize_1 = curPart.defaultSize_1 * ((Number(val - 50) / 100) + 1)
                }
                if(curPart?.fontSize_2) {
                    this.ticketConfig[curPart.type].fontSize_2 = curPart.fontSize_2 * ((Number(val - 50) / 100) + 1)
                }
            },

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
        &--order{
            width: 100%;
            border: 2px solid #fafafa;
            &--way {
                width: 100%;
                font-size: 28px;
                font-weight: bold;
                display: grid;
                grid-template-columns: 1fr 1fr 1fr;
                font-family: DIN-Bold;
            }

            &--channel {
                width: 100%;
                font-size: 16px;
                display: grid;
                color: #999999;
                grid-template-columns: 1fr 1fr 1fr;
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
                /*display: grid;*/
                /*grid-template-columns: 10% 60% 30%;*/
                .info{
                    width: 70%;
                }
                .price{
                    width: 30%;
                    text-align: right;
                }
            }
            &-modifier{
                width: 100%;
                padding-left: 10%;
                box-sizing: border-box;
                font-size: 16px;
                color: #999999;
            }
            &-note{

                font-size: 16px;
            }
        }
        &-note{
            width: 100%;
            border: 2px solid #fafafa;
            font-size: 20px;
        }
        &--expense{
            width: 100%;
            border: 2px solid #fafafa;
            font-size: 16px;
            &--item{
                width: 100%;
                display: grid;
                grid-template-columns: 70% 30%;
                margin-top: 8px;
            }
            &--total{
                width: 100%;
                display: grid;
                grid-template-columns: 70% 30%;
                margin-top: 8px;
                font-size: 20px;
                font-weight: bold;
            }
        }
        &--payWrp{
            width: 100%;
            border: 2px solid #fafafa;
            font-size: 16px;

            &--item{
                width: 100%;
                display: grid;
                grid-template-columns: 40% 60%;
                margin-top: 8px;
            }
            .bar-code{
                margin-top: 12px;
            }
        }
        &--footer{
            width: 100%;
            border: 2px solid #fafafa;
            &-text{
                font-size: 16px;
            }
            &-image{
                width: 100%;
                display: flex;
                justify-content: center;
                margin: 12px;
                img{
                    width: 200px;
                }
            }
            &-instructions{
                width: 100%;
                font-size: 24px;
                font-weight: bold;
                text-align: center;
                line-height: normal;
            }
            &-printed{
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
