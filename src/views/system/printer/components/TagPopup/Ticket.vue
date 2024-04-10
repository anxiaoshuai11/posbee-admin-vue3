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
                style="height: 61vh"
        >
            <div class="canvas cursor-pointer">
                <div class="canvas--merchant" @click="selectPartFun('merchant')" :class="activeFun(merchant.type)">
                    <div class="canvas--merchant--titleWrp">
                        <div class="canvas--merchant--titleWrp-name" :style="setFontSize(merchant.size_1_0)">
                            <span v-show="merchant.merchantName">{{merchantDetail.merchantName}}</span>
                        </div>
                        <div class="canvas--merchant--titleWrp-user">
                            <span v-if="merchant.userName" :style="setFontSize(merchant.size_2_0)">Hi, Anna</span>
                            <span v-if="merchant.userMobileEnd" :style="setFontSize(merchant.size_2_0)">(8888)</span>
                        </div>
                    </div>
                    <div class="canvas--merchant--text" v-if="merchant.merchantMobile" :style="setFontSize(merchant.size_1_0)">{{merchantDetail.concatMobile}}</div>
                    <div class="canvas--merchant--text" v-if="merchant.merchantAddress" :style="setFontSize(merchant.size_1_0)">{{merchantDetail.address}}</div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1.00003L380 0.999997" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--order" @click="selectPartFun('order')" :class="activeFun(order.type)">
                    <div class="canvas--order-orderSort" v-if="order.orderSort" :style="setFontSize(order.size_1_0)">#1</div>
                    <div class="canvas--order-orderType" v-show="order.orderType">
                        <span v-for="(way, index) in orderTypeList" :key="index" :style="setFontSize(order[`size_1_${way.id}`])"> {{way.label}}</span>
                    </div>
                    <div class="canvas--order-canvasNum" :style="setFontSize(order.size_1_0)">1/3</div>
                    <div class="canvas--order-time" v-if="order.createTime" :style="setFontSize(order.size_1_0)">12/8/2022 7:58 AM</div>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="2" viewBox="0 0 380 2" fill="none">
                    <path d="M0 1.00003L380 0.999997" stroke="#999999" stroke-dasharray="4 4"/>
                </svg>
                <div class="canvas--mealWrp"  @click="selectPartFun('meal')" :class="activeFun(meal.type)">
                    <div class="canvas--mealWrp--meal">
                        <div class="mealName" v-show="meal.mealName">
                            <div v-for="(item, index) in mealNameList" :key="index" :style="setFontSize(meal[`size_1_${item.id}`])" >{{item.mealName}}</div>
                        </div>
                        <div class="mealPrice" v-if="meal.mealPrice" :style="setFontSize(meal.size_1_0)">$30.99</div>
                    </div>
                    <div class="canvas--mealWrp-other" v-if="meal.mealName" :style="setFontSize(meal.size_1_0)">
                        <span>Large + 1* </span>
                        <span v-for="(item, index) in coffeeJelly" :key="index" :style="setFontSize(meal[`size_1_${item.id}`])">{{item.specName}}</span>
                    </div>
                    <div v-if="meal.mealNote" :style="setFontSize(meal.size_1_0)">Note：no spice</div>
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
                curPart: null,
                ticketConfig: JSON.parse(JSON.stringify(tagTicket())),
                ticketLanguage: [],
                defaultLangId: null,
                oldSliderVal: 50,
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('printer', ['submitParams', 'schemeDetail', 'orderTypeLanguage']),
            merchant() {
                return this.ticketConfig.merchant
            },
            order() {
                return this.ticketConfig.order
            },
            meal() {
                return this.ticketConfig.meal
            },
            selectLanguageList() {
                //过滤掉全部语言
                return this.ticketLanguage.filter(item => item.id !== 0)
            },
            mealNameList() {
                return this.selectLanguageList.map(item => {
                    return {
                        ...item,
                        mealName: item.code === 'zh_hans' ? '热白巧克力摩卡' : 'Hot Chocolate Mocha'
                    }
                })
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
            coffeeJelly() {
                return this.selectLanguageList.map(item => {
                    return {
                        ...item,
                        specName: item.code === 'zh_hans' ? '咖啡冻' :  'coffee jelly'
                    }
                })
            }
        },
        watch: {
            schemeDetail: {
                handler(newVal) {
                    if(newVal.ticketConfig) {
                        this.ticketConfig = JSON.parse(JSON.stringify(newVal.ticketConfig))
                        this.setLangSizeFun()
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
            this.$bus.$off('updateTagTicketConfig')
            this.$bus.$off('updateTicketLanguage')
        },
        methods: {
            //获取打印的内容
            getTestPrinterInfoFun() {
                return {
                    ticketLanguage: this.selectLanguageList,
                    orderTypeList: this.orderTypeList,
                }
            },
            activeFun(type) {
                if (type === this.curPart?.type) {
                    return 'part-active'
                }
                return ''
            },
            selectPartFun(type) {
                this.curPart = this.ticketConfig[type]
                this.oldSliderVal = this.sliderValue =  this.curPart[`slider_${this.language?.id}`]

                this.setDefaultSizeFun(type, this.curPart)
            },
            setDefaultSizeFun(type, curPart) {
                if(type === 'other') {
                    return
                }
                const {language} = this
                curPart = curPart || this.curPart
                if(language?.code === 'all') {
                    this.ticketLanguage.map(item => {
                        if(curPart.size_1_0 && curPart[`size_1_${item.id}`]) {
                            this.ticketConfig[type][`default_size_1_${item.id}`] = curPart[`size_1_${item.id}`]
                        }
                        if(curPart.size_2_0 && curPart[`size_1_${item.id}`]) {
                            this.ticketConfig[type][`default_size_2_${item.id}`] = curPart[`size_2_${item.id}`]
                        }
                    })
                }else {
                    if(curPart.size_1_0 && curPart[`size_1_${language.id}`]) {
                        this.ticketConfig[type][`default_size_1_${language.id}`] = curPart[`size_1_${language.id}`]
                    }
                    if(curPart.size_2_0 && curPart[`size_2_${language.id}`]) {
                        this.ticketConfig[type][`default_size_2_${language.id}`] = curPart[`size_2_${language.id}`]
                    }
                }
            },
            setFontSize(val) {
                let size = Number(val).toFixed(2)
                return `font-size: ${size}px;`
            },
            sliderChangeFun(val) {
                let changeVal = ((Number(val) - Number(this.oldSliderVal)) / 100 + 1).toFixed(2)
                if (this.curPart) {
                    this.ticketConfig[this.curPart.type][`slider_${this.language?.id}`] = val
                    this.partSizeChange(val, changeVal)
                }else {
                    this.ticketConfig.other.slider_all = val
                    for (let type in this.ticketConfig) {
                        if(type !== 'other') {
                            this.partSizeChange(val, changeVal, this.ticketConfig[type])
                        }
                    }
                }
            },
            partSizeChange(val, changeVal, curPart) {
                const {language} = this
                curPart = curPart || this.curPart
                let langKeyList = ['meal', 'order']
                if (language?.code === 'all') {
                    if(curPart.size_1_0) {
                        this.ticketConfig[curPart.type].size_1_0 = curPart.default_size_1_0 * changeVal
                    }
                    if(curPart.size_2_0) {
                        this.ticketConfig[curPart.type].size_2_0 = curPart.default_size_2_0 * changeVal
                    }

                    if(!langKeyList.includes(curPart.type)) {
                        return
                    }
                    this.selectLanguageList.map(item => {
                        this.ticketConfig[curPart.type][`size_1_${item.id}`] = curPart[`default_size_1_${item.id}`] * changeVal
                    })
                } else {
                    if(!langKeyList.includes(curPart.type)) {
                        return
                    }
                    if(curPart.size_1_0) {
                        this.ticketConfig[curPart.type][`size_1_${language.id}`] = curPart[`default_size_1_${language.id}`] * changeVal
                    }
                    if(curPart.size_2_0) {
                        this.ticketConfig[curPart.type][`size_2_${language.id}`] = curPart[`default_size_2_${language.id}`] * changeVal
                    }
                }
            },
            updateTicketLanguage(val) {
                if(!val.length) {
                    return
                }
                let list = val.map(item => {
                    //将zh-hans转为zh_hans
                    item.code = item.code.replaceAll('-', '_')
                    return item
                })
                this.defaultLangId = val[0]?.id
                this.ticketLanguage = [{
                    id: 0,
                    code: 'all',
                    name: '全部语言'
                }, ...list]
                this.language = this.ticketLanguage[0]
                this.setLangSizeFun()
            },
            setLangSizeFun() {
                for (let key in this.ticketConfig) {
                    //往配置中插入对应语言的slider初始值
                    this.selectLanguageList.map(item => {
                        if(key !== 'other') {
                            this.ticketConfig[key][`slider_${item.id}`] = 50
                        }
                        //初始化语言对应的字号
                        if(['meal', 'order'].includes(key)) {
                            this.ticketConfig[key][`size_1_${item.id}`] = 14
                            this.ticketConfig[key][`default_size_1_${item.id}`] = 14
                        }
                    })
                }
            },
            langSelectFun(val) {
                if(this.curPart) {
                    this.selectPartFun(this.curPart.type)
                    this.sliderValue = this.curPart[`slider_${val.id}`]
                    this.setDefaultSizeFun(this.curPart.type, this.curPart)
                }else {
                    for (let type in this.ticketConfig) {
                        if(type !== 'other') {
                            this.setDefaultSizeFun(type, this.ticketConfig[type])
                        }
                    }
                }
            },
            clickContainerElement() {
                this.curPart = null
                this.oldSliderVal = this.sliderValue = this.ticketConfig.other.slider_all
                for (let type in this.ticketConfig) {
                    this.setDefaultSizeFun(type, this.ticketConfig[type])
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
