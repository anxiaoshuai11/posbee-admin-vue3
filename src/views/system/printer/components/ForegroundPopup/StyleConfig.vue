<template>
    <vue-perfect-scrollbar
        :settings="{maxScrollbarLength: 150}"
        style="height: 84vh"
    >
        <b-row class="m-0">
            <b-col lg="12" md="12" sm="12">
                <b-row>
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
                <Merchant mode="foreground"></Merchant>
                <Contact class="mt-20" mode="foreground"></Contact>
                <Meal class="mt-20" mode="foreground"></Meal>
                <Order class="mt-20" mode="foreground"></Order>
                <Footer class="mt-20" mode="foreground"></Footer>
            </b-col>
        </b-row>
    </vue-perfect-scrollbar>
</template>

<script>
    import Merchant from '../StyleConfig/Merchant'
    import Contact from '../StyleConfig/Contact'
    import Meal from '../StyleConfig/Meal'
    import Order from '../StyleConfig/Order'
    import Footer from '../StyleConfig/Footer'
    import {fontOption, hideMealPriceOption} from '@/dictionary/printer'
    import {mapState} from 'vuex'

    export default {
        components: {
            Merchant,
            Contact,
            Meal,
            Order,
            Footer
        },
        data() {
            this.fontOption = fontOption
            this.hideMealPriceOption = hideMealPriceOption
            return {
                font: fontOption[0],
                price0: hideMealPriceOption[0],
            }
        },
        computed: {
            ...mapState('printer', ['schemeDetail']),
            ticketConfig() {
                const {extendJson} = this.schemeDetail
                if(extendJson) {
                    return JSON.parse(extendJson)
                }
            }
        },
        watch: {
            schemeDetail: {
                handler(newVal) {
                    if(!newVal.ticketConfig) {
                        return
                    }
                    this.font = fontOption.find(item => item.value === newVal.ticketConfig.other.font)
                    this.price0 = hideMealPriceOption.find(item => item.value === newVal.ticketConfig.other.showMealPrice0)
                },
                deep: true
            }
        },
        methods: {
            fontChangeFun(val) {
                this.$bus.$emit('updateTicketConfig', 'other', {
                    font: val.value
                })
            },
            mealPriceChangeFun(val) {
                this.$bus.$emit('updateTicketConfig', 'other', {
                    showMealPrice0: val.value
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
