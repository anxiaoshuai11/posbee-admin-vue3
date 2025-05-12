<template>
    <b-row class="d-flex pt-12">
        <b-col lg="5" md="12" sm="12" class="d-flex justify-content-center" @click="$refs.Ticket.clickContainerElement()">
            <Ticket ref="Ticket"></Ticket>
        </b-col>
        <b-col lg="6" md="12" sm="12" class="bg-ffffff pt-12">
            <div class="d-flex justify-content-between">
                <div class="font-medium-4 font-weight-bolder">{{ $t('kitchenTicket') }}</div>
                <div>
                    <!-- <b-button class="cancel-btn mr-20" variant="outline-primary" @click="$emit('rangeModalBtn')">{{ $t('printRange') }}</b-button> -->
                    <SubmitButton v-if="schemeDetail.id" class="cancel-btn" variant="outline-primary" :loading="testLoading" @click="orderTestPrintFun" :text="$t('testPrintOrder')" />
                </div>
            </div>
            <Tab :tabArr.sync="tabArr" removePaddingX :activeIndex.sync="activeIndex" class="mb-12"></Tab>
            <BaseSetting v-show="activeIndex === 0" ref="BaseSetting"></BaseSetting>
            <div v-show="activeIndex === 1">
                <b-row class="mb-20 px-16">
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
                            <vue-slider v-model="sliderValue" :min="1" @change="sliderChangeFun" :max="100" direction="ltr" />
                        </div>
                    </b-col>
                </b-row>
                <b-row class="px-16 pb-12">
                    <b-col lg="12" md="12" sm="12" class="p-0">
                        <div class="ticket-instructions mt-12">{{ $t('textAdjustmentTips') }}</div>
                        <div class="mt-12">
                            <span class="mr-12">{{ $t('lineSpacing') }}</span>
                            <b-form-spinbutton id="sb-inline" v-model="lineSpacing" inline min="0" max="6" @input="lineSpacingChangeFun" />
                        </div>
                    </b-col>
                </b-row>
                <vue-perfect-scrollbar ref="styleScrollbar" :settings="{ maxScrollbarLength: 150 }" style="height: calc(100vh - 490px)">
                    <b-row class="p-0 m-0">
                        <b-col lg="12" md="12" sm="12" class="p-0 m-0">
                            <b-row class="p-0 m-0">
                                <b-col lg="6" md="6" sm="12" class="p-0 m-0">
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
                            </b-row>
                            <Merchant id="kit-merchant-option" mode="foreground"></Merchant>
                            <Contact id="kit-contact-option" class="mt-20" mode="foreground"></Contact>
                            <Meal id="kit-meal-option" class="mt-20" mode="foreground"></Meal>
                            <Order id="kit-order-option" class="mt-20" mode="foreground"></Order>
                            <Footer id="kit-footer-option" class="mt-20" mode="foreground"></Footer>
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
import { kitchenTest } from '@/mixins/printer/kitchenTest';
import { mapState } from 'vuex';
import Merchant from './Merchant';
import Contact from './Contact';
import Meal from './Meal';
import Order from './Order';
import Footer from './Footer';
import { fontOption, hideMealPriceOption } from '@/dictionary/printer';
import { BFormSpinbutton } from 'bootstrap-vue';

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
    mixins: [kitchenTest],
    data() {
        this.fontOption = fontOption;
        return {
            // visible: false,
            activeIndex: 0,
            tabArr: [
                { text: this.$t('baseConfigure') },
                { text: this.$t('styleCongigure') }
                // { text: this.$t('dosingSelection')}
            ],
            isCreate: false,
            font: fontOption[0]
        };
    },
    computed: {
        ...mapState('printer', ['submitParams', 'schemeId', 'schemeDetail', 'defaultActiveIndex', 'ticketLanguage', 'language', 'sliderValue', 'lineSpacing']),
        sliderTitle() {
            return this.schemeDetail?.name || '';
        },
        confirmButtonText() {
            return this.isCreate ? this.$t('saveAndSetPrintRange') : this.$t('save');
        },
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
                this.font = fontOption.find((item) => item.value === newVal.ticketConfig.other.font);
            },
            deep: true
        }
    },
    mounted() {
        this.$bus.$on('setScrollPosition', this.setScrollPosition);
    },
    beforeDestroy() {
        this.$bus.$off('setScrollPosition', this.setScrollPosition);
    },
    methods: {
        setScrollPosition(type) {
            let top = 0;
            if (['merchant', 'order'].includes(type)) {
                top = document.getElementById(`kit-merchant-option`).offsetTop;
            } else if (['user'].includes(type)) {
                top = document.getElementById(`kit-contact-option`).offsetTop;
            } else if (['meal', 'note', 'totalItems'].includes(type)) {
                top = document.getElementById(`kit-meal-option`).offsetTop;
            } else if (['expense', 'pay', 'trading', 'tipSuggestions'].includes(type)) {
                top = document.getElementById(`kit-order-option`).offsetTop;
            } else if (['footer', 'printName'].includes(type)) {
                top = document.getElementById(`kit-footer-option`).offsetTop;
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
</style>
