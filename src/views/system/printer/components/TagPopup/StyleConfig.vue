<template>
    <vue-perfect-scrollbar
        :settings="{maxScrollbarLength: 150}"
        style="height: 77vh"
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
                <b-row class="mt-40">
                    <b-form-checkbox
                        class="mr-40 mb-20"
                        v-model="tagTicketCheck"
                        v-for="(item, index) in tagTicketOptions"
                        :value="item.value"
                        :key="index"
                        @change="checkChangeFun"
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
    import {fontOption, tagTicketOptions} from '@/dictionary/printer'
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
            this.tagTicketOptions = tagTicketOptions
            let defaultTag = tagTicketOptions.map(item => item.value)
            return {
                font: fontOption[0],
                tagTicketCheck: defaultTag
            }
        },
        computed: {
            ...mapState('printer', ['schemeDetail', 'submitParams']),
        },
        watch: {
            schemeDetail: {
                handler(newVal) {
                    const {ticketConfig, extendJson} = newVal
                    if(ticketConfig?.other) {
                        this.font = fontOption.find(item => item.value === ticketConfig.other.font)
                    }
                    if(extendJson?.tagTicketCheck) {
                        this.tagTicketCheck = extendJson.tagTicketCheck
                    }
                },
                deep: true
            },
            //将选中项存储在提交的submitParams
            tagTicketCheck(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.tagTicketCheck = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
            }
        },
        methods: {
            fontChangeFun(val) {
                this.$bus.$emit('updateTagTicketConfig', 'other', {
                    font: val.value
                })
            },
            checkChangeFun(val) {
                //通过遍历直接判断当前的字段是否在勾选的列表中
                tagTicketOptions.map(item => {
                    this.$bus.$emit('updateTagTicketConfig', item.type, {
                        [item.value]: val.includes(item.value)
                    })
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
