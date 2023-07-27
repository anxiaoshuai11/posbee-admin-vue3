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
                </b-row>
                <b-row class="mt-40">
                    <b-form-checkbox
                        class="mr-40 mb-20"
                        v-model="tagChecked"
                        v-for="(item, index) in tagTiccketOptions"
                        :value="item.value"
                        :key="index"
                    >{{item.label}}
                    </b-form-checkbox>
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
    import {fontOption, tagTiccketOptions} from '@/dictionary/printer'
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
            this.tagTiccketOptions = tagTiccketOptions
            let defaultTag = tagTiccketOptions.map(item => item.value)
            return {
                font: fontOption[0],
                tagChecked: defaultTag
            }
        },
        computed: {
            ...mapState('printer', ['schemeDetail']),
        },
        watch: {
            schemeDetail: {
                handler(newVal) {
                    if(!newVal.ticketConfig?.other) {
                        return
                    }
                    this.font = fontOption.find(item => item.value === newVal.ticketConfig.other.font)
                },
                deep: true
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
