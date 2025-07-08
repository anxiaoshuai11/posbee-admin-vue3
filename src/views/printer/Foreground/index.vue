<template>
    <b-row class="d-flex pt-12">
        <b-col lg="5" md="12" sm="12" class="d-flex justify-content-center" @click="$refs.Ticket.clickContainerElement()">
            <Ticket ref="Ticket" :channelChoose="channelChoose" :orderMsgType.sync="orderMsgType"></Ticket>
        </b-col>
        <b-col lg="6" md="12" sm="12" class="bg-ffffff pt-12">
            <div class="d-flex justify-content-between">
                <div class="font-medium-4 font-weight-bolder">{{ $t('orderTicket') }}</div>
                <SubmitButton v-if="schemeDetail.id" class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" :text="$t('testPrintOrder')" />
            </div>
            <Tab :tabArr.sync="tabArr" removePaddingX :activeIndex.sync="activeIndex" class="mb-12"></Tab>
            <vue-perfect-scrollbar class="fore-style-scroll" v-show="activeIndex === 0" :settings="{ maxScrollbarLength: 150 }">
                <BaseSetting ref="BaseSetting" @channelChange="channelChange"></BaseSetting>
            </vue-perfect-scrollbar>
            <div v-show="activeIndex === 1">
                <b-row class="px-16">
                    <b-col lg="6" md="12" sm="12" class="p-0">
                        <v-select
                            v-model="language"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="name"
                            :options="ticketLanguage"
                            :placeholder="$t('selectLangPlease')"
                            :clearable="false"
                            @input="langChangeFun"
                        />
                        <div class="ticket--slider mt-20">
                            <div class="mb-12 font-weight-bolder">{{ $t('fontSizeAdjustment') }}</div>
                            <vue-slider :value="sliderValue" :min="1" @change="sliderChangeFun" :max="100" direction="ltr" />
                        </div>
                    </b-col>
                </b-row>
                <b-row class="px-16 pb-12">
                    <b-col lg="12" md="12" sm="12" class="p-0">
                        <div class="ticket-instructions mt-12">{{ $t('textAdjustmentTips') }}</div>
                        <div class="mt-12">
                            <span class="mr-12">{{ $t('lineSpacing') }}</span>
                            <b-form-spinbutton id="sb-inline" :value="lineSpacing" inline min="0" max="6" @input="lineSpacingChangeFun" />
                        </div>
                    </b-col>
                </b-row>
                <vue-perfect-scrollbar ref="styleScrollbar" :settings="{ maxScrollbarLength: 150 }" style="height: calc(100vh - 480px)">
                    <b-row class="m-0 p-0">
                        <b-col lg="12" md="12" sm="12" class="p-0 m-0">
                            <b-row class="p-0 m-0">
                                <b-col lg="6" md="6" sm="12" class="p-0">
                                    <b-form-group :label="$t('font')">
                                        <v-select
                                            v-model="font"
                                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                            label="label"
                                            :options="fontOption"
                                            :placeholder="$t('font')"
                                            :clearable="false"
                                            @input="fontChangeFun"
                                        />
                                    </b-form-group>
                                </b-col>
                                <b-col lg="6" md="6" sm="12">
                                    <b-form-group :label="$t('mealPriceOf0')">
                                        <v-select
                                            v-model="price0"
                                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                            label="label"
                                            :options="hideMealPriceOption"
                                            :placeholder="$t('mealPriceOf0')"
                                            :clearable="false"
                                            @input="mealPriceChangeFun"
                                        />
                                    </b-form-group>
                                </b-col>
                            </b-row>
                            <Merchant id="fore-merchant-option" mode="foreground" :orderMsgType="orderMsgType"></Merchant>
                            <Contact id="fore-contact-option" class="mt-20" mode="foreground"></Contact>
                            <Meal id="fore-meal-option" class="mt-20" mode="foreground"></Meal>
                            <Order id="fore-order-option" class="mt-20" mode="foreground"></Order>
                            <Footer id="fore-footer-option" class="mt-20" mode="foreground"></Footer>
                        </b-col>
                    </b-row>
                </vue-perfect-scrollbar>
            </div>
        </b-col>
    </b-row>
</template>

<script>
import BaseSetting from './BaseSetting';
import Ticket from './Ticket';
import { printing_update } from '@/api/modules/printer';
import { foregroundTest } from '@/mixins/printer/foregroundTest';
import Merchant from './Merchant';
import Contact from './Contact';
import Meal from './Meal';
import Order from './Order';
import Footer from './Footer';
import { fontOption, hideMealPriceOption } from '@/dictionary/printer';
import { BFormSpinbutton } from 'bootstrap-vue';
import { mapState } from 'vuex';

export default {
    components: {
        BaseSetting,
        Ticket,
        Merchant,
        Contact,
        Meal,
        Order,
        Footer,
        BFormSpinbutton
    },
    mixins: [foregroundTest],
    data() {
        this.fontOption = fontOption;
        this.hideMealPriceOption = hideMealPriceOption;
        return {
            // visible: false,
            activeIndex: 0,
            tabArr: [{ text: this.$t('baseConfigure') }, { text: this.$t('styleCongigure') }],
            channelChoose: [2, 1, 8],
            font: fontOption[0],
            price0: hideMealPriceOption[0],
            //Front Station/在线点餐/三方外卖
            orderMsgType: 1
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeDetail', 'schemeId', 'defaultActiveIndex', 'ticketLanguage', 'language', 'sliderValue', 'lineSpacing']),
        ticketConfig() {
            const { extendJson } = this.schemeDetail;
            if (extendJson) {
                return JSON.parse(extendJson);
            }
        }
    },
    watch: {
        schemeDetail: {
            handler(newVal) {
                if (!newVal.ticketConfig) {
                    return;
                }
                //将小票的类型重置成Front Station
                this.orderMsgType = 1;
                this.font = fontOption.find((item) => item.value === newVal.ticketConfig.other.font);
                this.price0 = hideMealPriceOption.find((item) => item.value === newVal.ticketConfig.other.showMealPrice0);
            },
            deep: true,
            immediate: true
        }
    },
    mounted() {
        this.$bus.$on('setScrollPosition', this.setScrollPosition);
    },
    beforeDestroy() {
        this.$bus.$off('setScrollPosition', this.setScrollPosition);
    },
    methods: {
        submitFun() {
            this.$refs['BaseSetting'].validate(() => {
                let params = JSON.parse(JSON.stringify(this.submitParams));
                //将配置项转为json进行存储
                params.dingStyleIds = JSON.stringify(params.dingStyleIds);
                params.languageIds = JSON.stringify(params.languageIds);
                params.extendJson = JSON.stringify(params.extendJson);
                params.ticketConfig = JSON.stringify(params.ticketConfig);
                // 关联id置空
                params.assPrintingDTO = null;
                printing_update(params).then((res) => {
                    this.$bus.$emit('productPrintingList');
                    this.visible = false;
                    this.$message.success();
                });
            });
        },
        channelChange(val) {
            this.channelChoose = val.map((item) => item.value);
        },
        setScrollPosition(type) {
            let top = 0;
            if (['merchant', 'order'].includes(type)) {
                top = document.getElementById(`fore-merchant-option`).offsetTop;
            } else if (['user'].includes(type)) {
                top = document.getElementById(`fore-contact-option`).offsetTop;
            } else if (['meal', 'note'].includes(type)) {
                top = document.getElementById(`fore-meal-option`).offsetTop;
            } else if (['expense', 'pay', 'trading', 'tipSuggestions'].includes(type)) {
                top = document.getElementById(`fore-order-option`).offsetTop;
            } else if (['footer'].includes(type)) {
                top = document.getElementById(`fore-footer-option`).offsetTop;
            }
            this.$refs['styleScrollbar'].$el.scrollTo({
                top: top
            });
        },
        fontChangeFun(val) {
            this.$bus.$emit('updateTicketConfig', 'other', {
                font: val.value
            });
        },
        mealPriceChangeFun(val) {
            this.$bus.$emit('updateTicketConfig', 'other', {
                showMealPrice0: val.value
            });
        },
        langChangeFun(val) {
            this.$store.commit('printer/SET_LANGUAGE', val);
            this.$bus.$emit('langSelectFun', val);
        },
        sliderChangeFun(val) {
            this.$store.commit('printer/SET_SLIDER_VALUE', val);
            this.$bus.$emit('sliderChangeFun', val);
        },
        lineSpacingChangeFun(val) {
            this.$store.commit('printer/SET_LINE_SPACING', val);
        }
    }
};
</script>

<style lang="scss" scoped>
.pr-10vw {
    padding-right: 10vw;
    box-sizing: border-box;
}
.config-options {
    background-color: #ffffff;
}
.fore-style-scroll {
    ::v-deep .ps__rail-x {
        display: none !important;
    }
    height: calc(100vh - 280px);
}
</style>
