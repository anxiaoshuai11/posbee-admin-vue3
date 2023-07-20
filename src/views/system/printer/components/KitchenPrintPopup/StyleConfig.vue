<template>
    <vue-perfect-scrollbar
        :settings="{maxScrollbarLength: 150}"
        style="height: 70vh"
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
                            />
                        </b-form-group>
                    </b-col>
                </b-row>
                <Header></Header>
                <Contact class="mt-20"></Contact>
                <Meal class="mt-20"></Meal>
                <Order class="mt-20"></Order>
                <Footer class="mt-20"></Footer>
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

    export default {
        components: {
            Header,
            Contact,
            Meal,
            Order,
            Footer
        },
        data() {
            this.fontOption = [
                {label: '字体1', value: 1},
                {label: '字体2', value: 2},
                {label: '字体3', value: 3},
            ]
            return {
                font: this.fontOption[0],
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
