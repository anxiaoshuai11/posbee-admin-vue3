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
                    <Merchant id="fore-merchant-option" mode="foreground"></Merchant>
                    <Contact id="fore-contact-option" class="mt-20" mode="foreground"></Contact>
                    <Meal id="fore-meal-option" class="mt-20" mode="foreground"></Meal>
                    <Order id="fore-order-option" class="mt-20" mode="foreground"></Order>
                    <Footer id="fore-footer-option" class="mt-20" mode="foreground"></Footer>
                </b-col>
            </b-row>
        </vue-perfect-scrollbar>
    </div>
</template>

<script>
import Merchant from '../ForegroundStyleConfig/Merchant';
import Contact from '../ForegroundStyleConfig/Contact';
import Meal from '../ForegroundStyleConfig/Meal';
import Order from '../ForegroundStyleConfig/Order';
import Footer from '../ForegroundStyleConfig/Footer';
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
        this.hideMealPriceOption = hideMealPriceOption;
        return {
            font: fontOption[0],
            price0: hideMealPriceOption[0]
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
                this.price0 = hideMealPriceOption.find((item) => item.value === newVal.ticketConfig.other.showMealPrice0);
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

<style lang="scss" scoped></style>
