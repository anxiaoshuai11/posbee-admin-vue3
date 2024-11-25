<template>
    <div>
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
                <div class="ticket-instructions mt-12">{{ $t('textAdjustmentTips') }}</div>
                <div class="mt-12">
                    <span class="mr-12">{{ $t('lineSpacing') }}</span>
                    <b-form-spinbutton id="sb-inline" v-model="lineSpacing" inline min="0" max="6" @input="lineSpacingChangeFun" />
                </div>
            </b-col>
        </b-row>
        <vue-perfect-scrollbar ref="styleScrollbar" :settings="{ maxScrollbarLength: 150 }" style="height: calc(100vh - 390px)">
            <b-row class="p-0 m-0">
                <b-col lg="12" md="12" sm="12" class="p-0 m-0">
                    <b-row class="p-0 m-0">
                        <b-col lg="6" md="6" sm="12">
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
</template>

<script>
import Merchant from '../KitchenStyleConfig/Merchant';
import Contact from '../KitchenStyleConfig/Contact';
import Meal from '../KitchenStyleConfig/Meal';
import Order from '../KitchenStyleConfig/Order';
import Footer from '../KitchenStyleConfig/Footer';
import { fontOption, hideMealPriceOption } from '@/dictionary/printer';
import { BFormSpinbutton } from 'bootstrap-vue';
import { mapState } from 'vuex';

export default {
    components: {
        Merchant,
        Contact,
        Meal,
        Order,
        Footer,
        BFormSpinbutton
    },
    data() {
        this.fontOption = fontOption;
        return {
            font: fontOption[0]
        };
    },
    computed: {
        ...mapState('printer', ['schemeDetail', 'ticketLanguage', 'language', 'sliderValue', 'lineSpacing']),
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

<style lang="scss" scoped></style>
