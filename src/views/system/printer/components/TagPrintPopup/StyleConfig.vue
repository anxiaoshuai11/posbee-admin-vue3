<template>
    <vue-perfect-scrollbar
        :settings="{maxScrollbarLength: 150}"
        style="height: 70vh;"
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
                <b-row class="mt-40">
                    <b-col class="d-flex flex-wrap">
                        <b-form-checkbox
                            class="w-116 mr-40 mb-20"
                            v-model="checkedArr"
                            v-for="(item, index) in checkOptions"
                            :value="item.value"
                            :key="index"
                        >{{item.label}}
                        </b-form-checkbox>
                    </b-col>
                </b-row>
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
            this.checkOptions = [
                {label: '联系人', value: 1},
                {label: '联系电话尾号', value: 2},
                {label: '门店名称', value: 3},
                {label: '门店电话', value: 4},
                {label: '门店地址', value: 5},
                {label: '单号', value: 6},
                {label: '就餐方式', value: 7},
                {label: '下单时间', value: 8},
                {label: '餐品名称', value: 9},
                {label: '餐品价格', value: 10},
                {label: '餐品备注', value: 11},
            ]
            return {
                font: this.fontOption[0],
                checkedArr: []
            }
        },
        mounted() {
            this.checkedArr = this.checkOptions.map(item => {
                return item.value
            })
        }
    }

</script>

<style lang="scss" scoped>

</style>
