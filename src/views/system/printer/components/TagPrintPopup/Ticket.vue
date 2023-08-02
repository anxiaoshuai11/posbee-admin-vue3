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
            <div class="canvas cursor-pointer">
                <div class="canvas--merchant" @click="selectPartFun('merchant')" :class="activeFun(merchant.type)">
                    <div class="canvas--merchant--titleWrp">
                        <div class="canvas--merchant--titleWrp-name" v-if="merchant.merchantName" :style="setFontSize(merchant.merchantNameSize)">仓山大丰收鱼庄</div>
                        <div class="canvas--merchant--titleWrp-user">
                            <span v-if="merchant.userName" :style="setFontSize(merchant.userNameSize)">Hi, Anna</span>
                            <span v-if="merchant.userMobileEnd" :style="setFontSize(merchant.userMobileEndSize)">(8888)</span>
                        </div>
                    </div>
                    <div class="canvas--merchant--text" v-if="merchant.merchantMobile" :style="setFontSize(merchant.merchantMobileSize)">206-451-2559</div>
                    <div class="canvas--merchant--text" v-if="merchant.merchantAddress" :style="setFontSize(merchant.merchantAddressSize)">9999 Buford Hwy NE, Chamblee, GA 30342</div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1.00003L380 0.999997" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--order" @click="selectPartFun('order')" :class="activeFun(order.type)">
                    <div class="canvas--order-orderSort" v-if="order.orderSort" :style="setFontSize(order.orderSortSize)">#1</div>
                    <div class="canvas--order-orderType" v-if="order.orderType" :style="setFontSize(order.orderTypeSize)">Delivery</div>
                    <div class="canvas--order-canvasNum" :style="setFontSize(order.createTimeSize)">1/3</div>
                    <div class="canvas--order-time" v-if="order.createTime" :style="setFontSize(order.createTimeSize)">12/8/2022 7:58 AM</div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1.00003L380 0.999997" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--mealWrp"  @click="selectPartFun('meal')" :class="activeFun(meal.type)">
                    <div class="canvas--mealWrp--meal">
                        <div class="mealName">
                            <div v-if="meal.mealName && english" :style="setFontSize(meal.en_mealNameSize)">Hot Chocolate Mocha</div>
                            <div v-if="meal.mealName && zhHans" :style="setFontSize(meal.zh_hans_mealNameSize)">热白巧克力摩卡</div>
                        </div>
                        <div class="mealPrice" v-if="meal.mealPrice" :style="setFontSize(meal.mealPriceSize)">$30.99</div>
                    </div>
                    <div class="canvas--mealWrp-other" v-if="meal.mealName" :style="setFontSize(meal.mealNoteSize)">Large + No Veg + 1*coffee jelly</div>
                    <div v-if="meal.mealNote" :style="setFontSize(meal.mealNoteSize)">Note：no spice</div>
                </div>
            </div>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
    import {formatAMPM} from '@/utils/time'
    import {mapState} from 'vuex'
    import {tagTicket} from '@/dictionary/template/tagTicket'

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
                //小票的配置
                ticketConfig: tagTicket,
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
            meal() {
                return this.ticketConfig.meal
            },
            //英文
            english() {
                return this.ticketLanguage.some(item => item.tCode === 'en')
            },
            //简体中文
            zhHans() {
                return this.ticketLanguage.some(item => item.tCode === 'zh_hans')
            }
        },
        watch: {
            schemeDetail: {
                handler(newVal) {
                    if(newVal.ticketConfig) {
                        this.ticketConfig = JSON.parse(JSON.stringify(newVal.ticketConfig))
                    }
                    this.$store.commit('printer/SUBMIT_PARAMS', {
                        ticketConfig: this.ticketConfig
                    })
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
            this.$bus.$on('updateTagTicketConfig', (type, config) => {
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
            activeFun(type) {
                if (type === this.curPart?.type) {
                    return 'part-active'
                }
                return ''
            },
            selectPartFun(type) {
                this.curPart = this.ticketConfig[type]
                if (type === 'meal') {
                    const {language} = this
                    this.sliderValue = language?.code === 'all' ? this.curPart.all_slider : this.curPart[`${language.code}_slider`]
                    //将当前字体的大小根据语言赋值给不同字段默认值
                    if(language?.code === 'all') {
                        this.ticketConfig[type].zh_hans_default_mealNameSize = this.curPart.zh_hans_mealNameSize
                        this.ticketConfig[type].en_default_mealNameSize = this.curPart.en_mealNameSize
                    }else if(language?.code === 'zh_hans') {
                        this.ticketConfig[type].zh_hans_default_mealNameSize = this.curPart.zh_hans_mealNameSize
                    }else {
                        //除了中文以外其他默认使用英文
                        this.ticketConfig[type].en_default_mealNameSize = this.curPart.en_mealNameSize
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
                let changeVal = Number(((Number(val - 50) / 100) + 1).toFixed(2))
                //如门店信息、客户信息、单号、时间、餐品数量、金额、备注内容等，没有指定语言且商家无法配置多语言的，这些字段统一只有语言选择全部的时候才能进行放大缩小
                if (language?.code === 'all') {
                    this.ticketConfig[curPart.type].all_slider = val
                    if(curPart.type === 'merchant') {
                        this.ticketConfig[curPart.type].merchantNameSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].userMobileEndSize = curPart.defaultSize_2 * changeVal
                        this.ticketConfig[curPart.type].userNameSize = curPart.defaultSize_2 * changeVal
                        this.ticketConfig[curPart.type].merchantMobileSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].merchantAddressSize = curPart.defaultSize_1 * changeVal
                    }else if(curPart.type === 'order') {
                        this.ticketConfig[curPart.type].orderSortSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].orderTypeSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].createTimeSize = curPart.defaultSize_1 * changeVal
                    }else if(curPart.type === 'meal') {
                        this.ticketConfig[curPart.type].en_mealNameSize = curPart.en_default_mealNameSize * changeVal
                        this.ticketConfig[curPart.type].zh_hans_mealNameSize = curPart.zh_hans_default_mealNameSize * changeVal
                        this.ticketConfig[curPart.type].mealPriceSize = curPart.defaultSize_1 * changeVal
                        this.ticketConfig[curPart.type].mealNoteSize = curPart.defaultSize_1 * changeVal
                    }
                } else if (language?.code === 'zh_hans') {
                    if(curPart.type === 'meal') {
                        this.ticketConfig[curPart.type].zh_hans_slider = val
                        this.ticketConfig[curPart.type].zh_hans_mealNameSize = curPart.zh_hans_default_mealNameSize * changeVal
                    }
                } else if (language.code === 'en') {
                    if(curPart.type === 'meal') {
                        this.ticketConfig[curPart.type].en_slider = val
                        this.ticketConfig[curPart.type].en_mealNameSize = curPart.en_default_mealNameSize * changeVal
                    }
                }
            },
            updateTicketLanguage(val) {
                this.defaultLang = val[0]?.code
                let list = val.map(item => {
                    item.code = item.code.replaceAll('-', '_')
                    item.tCode = item.code
                    //除了中文和英文，其他都默认显示英文
                    if (['en', 'zh_hans'].includes(item.code)) {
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
                        this.ticketConfig[key][`${item.code}_slider`] = 50
                        // this.ticketConfig[key].zh_hans_slider = 50
                        // this.ticketConfig[key].en_slider = 50
                    })
                }
            },
            langSelectFun(val) {
                if (!this.curPart) {
                    return
                }
                //切换语言时初始化配置（重置多语言的_defalut相关字段的值）
                this.selectPartFun(this.curPart.type)
                if (val.code === 'all') {
                    this.sliderValue = this.curPart.all_slider
                } else if (val.code === 'zh_hans') {
                    this.sliderValue = this.curPart.zh_hans_slider
                } else if (val.code === 'en') {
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
        padding: 30px;
        box-sizing: border-box;
        background-color: #fafafa;
        font-family: DIN-Regular;
        color: #333333;

        &--merchant {
            width: 100%;
            font-size: 14px;
            border: 2px solid #fafafa;

            &--titleWrp {
                display: flex;
                align-items: center;

                &-name {
                    width: 60%;
                    font-weight: bold;
                }

                &-user {
                    width: 40%;
                    font-weight: bold;
                    font-size: 16px;
                    text-align: right;
                }
            }

            &--text {
                margin-top: 6px;
            }
        }


        &--order {
            width: 100%;
            display: flex;
            align-items: center;
            border: 2px solid #fafafa;
            &-orderSort {
                width: 15%;
                font-weight: bold;
            }

            &-orderType {
                width: 30%;
            }

            &-canvasNum {
                width: 25%;
                text-align: center;
            }

            &-time {
                width: 40%;
                text-align: right;
            }
        }

        &--mealWrp {
            width: 100%;
            border: 2px solid #fafafa;
            &--meal {
                display: flex;
                align-items: center;

                .mealName {
                    width: 80%;
                }

                .mealPrice {
                    width: 20%;
                    text-align: right;
                }
            }
            &-other{
                color: #999999;
            }
        }
    }

    .part-active {
        border: 2px solid #695AFF;
        background-color: #ffffff;
    }
</style>
