<template>
    <vue-perfect-scrollbar
        :settings="{maxScrollbarLength: 150}"
        style="height: 77vh"
    >
        <b-row class="m-0">
            <b-col lg="12" md="10" sm="12">
                <b-row>
                    <b-col lg="6" md="6" sm="12">
                        <b-form-group label="字体">
                            <v-select
                                v-model="font"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="fontOption"
                                placeholder="字体"
                                :clearable="false"
                                @input="fontChangeFun"
                            />
                        </b-form-group>
                    </b-col>
                    <b-col lg="6" md="6" sm="12">
                        <b-form-group label="餐品价格为0">
                            <v-select
                                v-model="price0"
                                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                                label="label"
                                :options="priceOption"
                                placeholder="餐品价格为0"
                                :clearable="false"
                                @input="mealPriceChangeFun"
                            />
                        </b-form-group>
                    </b-col>
                </b-row>
                <Header mode="foreground"></Header>
                <Contact class="mt-20" mode="foreground"></Contact>
                <Meal class="mt-20" mode="foreground"></Meal>
                <Order class="mt-20" mode="foreground"></Order>
                <Footer class="mt-20" mode="foreground"></Footer>
            </b-col>
        </b-row>
    </vue-perfect-scrollbar>
</template>

<script>
    import Header from '../StyleConfig/Header'
    import Contact from '../StyleConfig/Contact'
    import Meal from '../StyleConfig/Meal'
    import Order from '../StyleConfig/Order'
    import Footer from '../StyleConfig/Footer'
    import {fontOption, priceOption} from '@/dictionary/printer'
    import {mapState} from 'vuex'

    export default {
        components: {
            Header,
            Contact,
            Meal,
            Order,
            Footer
        },
        data() {
            this.fontOption = fontOption
            this.priceOption = priceOption
            return {
                font: this.fontOption[0],
                price0: this.priceOption[0],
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
                    let ticketConfig = JSON.parse(newVal.ticketConfig)
                    if(!ticketConfig) {
                        return
                    }
                    this.font = this.fontOption.find(item => item.value === ticketConfig.other.font)
                    this.price0 = this.priceOption.find(item => item.value === ticketConfig.other.showMealPrice0)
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
