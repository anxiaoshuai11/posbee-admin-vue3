<template>
    <vue-perfect-scrollbar
        :settings="{maxScrollbarLength: 150}"
        style="height: 72vh"
    >
        <b-row class="m-0">
            <b-col lg="12" md="10" sm="12">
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
                </b-row>
                <Merchant mode="kitchen"></Merchant>
                <Contact class="mt-20" mode="kitchen"></Contact>
                <Meal class="mt-20" mode="kitchen"></Meal>
                <Order class="mt-20" mode="kitchen"></Order>
                <Footer class="mt-20" mode="kitchen"></Footer>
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
    import {fontOption} from '@/dictionary/printer'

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
            return {
                font: this.fontOption[0],
            }
        },
        methods: {
            fontChangeFun(val) {
                this.$bus.$emit('updateTicketConfig', 'other', {
                    font: val.value
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
