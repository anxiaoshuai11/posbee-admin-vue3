<template>
    <div class="ticket">
        <v-select
                v-model="language"
                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                label="label"
                :options="languageOption"
                placeholder="字体"
                :clearable="false"
        />
        <div class="ticket--slider mt-32">
            <vue-slider v-model="sliderValue" :min="20" :max="70" direction="ltr"/>
        </div>
        <div class="ticket-instructions">* 点击小票中的模块，可以对该模块进行整体文字大小调整</div>
        <vue-perfect-scrollbar
                :settings="{maxScrollbarLength: 150}"
                class="mt-28"
                style="height: 61vh"
        >
            <div class="canvas">
                <div class="canvas--merchant">
                    <svg xmlns="http://www.w3.org/2000/svg" width="110" height="101" viewBox="0 0 110 101" fill="none">
                        <path d="M65.4982 99.3135L77.6548 78.4518H96.1577C97.4279 78.4518 98.6026 77.7736 99.2385 76.673L109.523 58.8542C110.159 57.7536 110.159 56.3973 109.523 55.2966L99.2385 37.4779C98.6026 36.3772 97.4295 35.6991 96.1577 35.6991H86.5268C86.3148 35.6602 86.0964 35.6375 85.8731 35.6375H77.6112L69.3799 21.378L77.6128 7.11683H85.7744C87.6902 7.11683 89.3374 5.64393 89.4281 3.73079C89.5235 1.68816 87.8957 0 85.8747 0H75.5594C74.2892 0 73.1145 0.678179 72.4786 1.7788L63.1859 17.8787H46.7834L37.4907 1.7788C36.8548 0.678179 35.6817 0 34.4098 0H24.2256C22.3098 0 20.6626 1.47289 20.572 3.38604C20.4765 5.42866 22.1043 7.11683 24.1253 7.11683H32.3565L40.5634 21.3343L32.3079 35.6375H24.1269C23.9036 35.6375 23.6852 35.6586 23.4732 35.6991H13.8423C12.5721 35.6991 11.3974 36.3772 10.7615 37.4779L0.476931 55.2966C-0.158977 56.3973 -0.158977 57.7536 0.476931 58.8542L10.7615 76.673C11.3974 77.7736 12.5705 78.4518 13.8423 78.4518H32.3452L44.2268 99.2763C44.9598 100.947 47.2073 101.251 48.1846 100.83C49.8496 100.111 50.2849 98.0818 54.8964 98.0818C59.4611 98.0818 59.8009 99.8185 61.372 100.548C62.3461 101.003 64.8784 100.401 65.4982 99.3135ZM63.126 24.9971L71.3572 39.2583L63.126 53.5194H46.7478L38.4987 39.2291L46.7122 24.9987H63.126V24.9971ZM42.9064 67.2902L46.7478 60.6347H63.2522L67.634 68.2273C63.6293 66.837 59.3462 66.0827 54.8948 66.0827C50.5406 66.0827 46.3465 66.8062 42.4178 68.1383L42.9064 67.2902ZM39.3515 76.3768C44.0148 73.8988 49.2995 72.5004 54.8948 72.5004C60.5549 72.5004 65.8962 73.9328 70.6 76.4626L67.6486 81.6355C63.8153 79.6156 59.4805 78.4761 54.8948 78.4761C50.3723 78.4761 46.0973 79.5832 42.3045 81.5514L39.3515 76.3768ZM54.8948 84.8921C58.3333 84.8921 61.5905 85.7095 64.4949 87.1629L61.2944 92.7745C59.3381 91.8681 57.1731 91.3615 54.8948 91.3615C52.6813 91.3615 50.5745 91.839 48.6619 92.6968L45.4581 87.0804C48.3222 85.6787 51.5195 84.8921 54.8948 84.8921ZM7.66448 57.0754L15.8957 42.8143H32.2723L40.5456 57.1483L36.4729 64.2052L32.3581 71.335H15.8941L7.66448 57.0754ZM94.1059 71.3366H77.6435L69.4123 57.077L77.6435 42.8159H94.1043L102.336 57.077L94.1059 71.3366Z"
                              fill="#333333"/>
                    </svg>
                    <div class="canvas--merchant-name">POSBEE</div>
                    <div class="canvas--merchant-text">9999 Buford Hwy NE, Chamblee, GA 30342</div>
                    <div class="canvas--merchant-text">206-451-2559</div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--order">
                    <div>#1</div>
                    <div>DE001</div>
                    <div class="text-right">Delivery</div>
                </div>
                <div class="canvas--channel">
                    <div>Online</div>
                    <div>
                        <div>12/8/2022</div>
                        <div>7:58:11 AM</div>
                    </div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--userInfo">
                    <div class="canvas--userInfo-text">Chance Smith</div>
                    <div class="canvas--userInfo-text">987-654-3210</div>
                    <div class="canvas--userInfo-text">987 Blessing Dr, Atlanta, GA 98760</div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--mealInfo" v-for="(meal, index) in mealList" :key="index">
                    <div class="canvas--mealInfo--meal">
                        <div>{{meal.quantity}}</div>
                        <div>{{meal.mealName}}</div>
                        <div class="text-right">${{meal.totalAmount/100}}</div>
                    </div>
                    <div class="canvas--mealInfo-modifier">+ No Veg</div>
                    <div class="canvas--mealInfo-modifier">+1* soy milk $0.50</div>
                    <div class="canvas--mealInfo-modifier">+2* coffee jelly $1.00</div>
                    <div class="canvas--mealInfo-note">Note：no spice</div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas-note">Note：no utensil needed, thank you.</div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1L380 0.999967" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>

    export default {
        data() {
            this.mealList = [
                {
                    mealName: 'Hot Chocolate Mocha',
                    quantity: 2,
                    totalAmount: 1450,
                    specificationId: 'Large',
                    note: 'no spice'
                }
            ]
            return {
                language: '全部语言',
                sliderValue: 44,
                languageOption: []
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
        padding: 30px;
        box-sizing: border-box;
        background-color: #fafafa;
        font-family: DIN-Regular;
        &--merchant {
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;

            &-name {
                font-size: 28px;
                font-weight: bold;
                margin: 8px 0;
                font-family: DIN-Bold;
            }

            &-text {
                color: #999999;
                font-size: 16px;
                margin-bottom: 8px;
                font-weight: 500;
            }
        }

        &--order {
            width: 100%;
            font-size: 28px;
            font-weight: bold;
            color: #333333;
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

        &--userInfo {
            &-text {
                text-align: center;
                margin-top: 8px;
                color: #333333;
                font-size: 20px;
            }
        }

        &--mealInfo {
            &--meal {
                font-size: 20px;
                display: grid;
                grid-template-columns: 10% 60% 30%;
            }
            &-modifier{
                width: 100%;
                padding-left: 10%;
                box-sizing: border-box;
                font-size: 16px;
                color: #999999;
            }
            &-note{
                color: #333333;
                font-size: 16px;
            }
        }
        &-note{
            font-size: 20px;
        }
    }
</style>
