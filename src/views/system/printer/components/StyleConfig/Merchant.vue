<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('pageHeader')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                    <b-form-checkbox
                        v-model="isCheckAll"
                        :indeterminate="indeterminate"
                        @change="MerchantAllChange"
                    >{{$t('merchantInformation')}}
                    </b-form-checkbox>
                    <div class="d-flex flex-wrap mt-20 mb-40">
                        <b-form-checkbox
                            class="ml-40"
                            v-for="(item, index) in storeInfoOptions"
                            v-model="storeInfo"
                            :value="item.value"
                            :key="index"
                            @change="merchantInfoChangeFun"
                        >{{item.label}}
                        </b-form-checkbox>
                    </div>
                    <div class="d-flex flex-wrap">
                        <b-form-checkbox
                            class="mr-40 mb-20"
                            v-model="otherChecked"
                            v-for="(item, index) in merchantOther_1"
                            :value="item.value"
                            :key="index"
                        >{{item.label}}
                        </b-form-checkbox>
                    </div>
                    <div class="d-flex flex-wrap">
                        <b-form-checkbox
                            class="mr-40 mb-20"
                            v-model="otherChecked"
                            v-for="(item, index) in merchantOther_2"
                            :value="item.value"
                            :key="index"
                        >{{item.label}}
                        </b-form-checkbox>
                    </div>
                    <div class="d-flex align-items-center pt-20">
                        <span class="mr-20">{{$t('topBlank')}}</span>
                        <v-select
                            style="background-color: #ffffff"
                            class="w-160"
                            v-model="topBlank"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="blankOptions"
                            :clearable="false"
                            @input="topBlankFun"
                        />
                    </div>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
    import {mapState} from 'vuex'
    import CollapseHeader from './CollapseHeader'
    import {storeInfoOptions, merchantOther_1, merchantOther_2, blankOptions} from '@/dictionary/printer'
    export default {
        components: {
            CollapseHeader
        },
        data() {
            this.storeInfoOptions = storeInfoOptions
            this.merchantOther_1 = merchantOther_1
            this.merchantOther_2 = merchantOther_2
            this.blankOptions = blankOptions
            //全部
            this.merchantChecked = storeInfoOptions.map(item => item.value)
            this.merchantOtherChecked = [...merchantOther_1.map(item => item.value), ...merchantOther_2.map(item => item.value)]
            return {
                //门店信息
                storeInfo: [],
                //订单其他信息
                otherChecked: [],
                //顶部留白
                topBlank: this.blankOptions[0],
                contraction: true,
                defaultVisible: true
            }
        },
        computed: {
            ...mapState('printer', ['submitParams', 'schemeDetail']),
            isCheckAll: {
                get() {
                    const {storeInfo, storeInfoOptions} = this
                    return storeInfo.length === storeInfoOptions.length
                },
                set(val) {
                    if(val) {
                        this.storeInfo = this.merchantChecked
                    }
                }
            },
            indeterminate() {
                const {storeInfo, storeInfoOptions} = this
                return Boolean(storeInfo.length && storeInfo.length < storeInfoOptions.length)
            }
        },
        watch: {
            otherChecked(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.otherChecked = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
                this.$bus.$emit('updateTicketConfig', 'order', {
                    showPart: newVal.length !== 0
                })
                let obj = {}
                this.merchantOtherChecked.map(key => {
                    obj[key] = newVal.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'order', obj)
            },
            storeInfo(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.storeInfo = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
            },
            topBlank(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.topBlank = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
                this.$bus.$emit('updateTicketConfig', 'merchant', {
                    topBlank: newVal.value
                })
            },
            schemeDetail(newVal) {
                const {extendJson} = newVal
                //数据回填
                if(extendJson?.storeInfo) {
                    this.storeInfo = extendJson.storeInfo
                }else {
                    //没有数据时使用默认数据
                    if(newVal.type === 1) {
                        this.storeInfo = this.merchantChecked
                    }else if(newVal.type === 2) {
                        this.storeInfo = []
                    }
                }
                if(extendJson?.otherChecked) {
                    this.otherChecked = extendJson.otherChecked
                }else {
                    //没有数据时使用默认数据
                    if(newVal.type === 1) {
                        this.otherChecked = this.merchantOtherChecked
                    }else if(newVal.type === 2) {
                        this.otherChecked = ['orderSort', 'orderType','ticketNum', 'createTime']
                    }
                }
                if(extendJson?.topBlank) {
                    this.topBlank = extendJson.topBlank
                }
                //全部不勾选默认折叠
                if(!this.storeInfo.length && !this.otherChecked?.length) {
                    this.defaultVisible = false
                    this.contraction = false
                }
            },
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            },
            MerchantAllChange(val) {
                if(!val) {
                    this.storeInfo = []
                }
                let obj = {}
                this.merchantChecked.map(key => {
                    obj[key] = val
                })
                this.$bus.$emit('updateTicketConfig', 'merchant', {
                    showPart: val,
                    ...obj
                })
            },
            merchantInfoChangeFun(val) {
                this.$bus.$emit('updateTicketConfig', 'merchant', {
                    showPart: val.length !== 0,
                    logo: val.includes('logo'),
                    name: val.includes('name'),
                    address: val.includes('address'),
                    mobile: val.includes('mobile'),
                })
            },
            topBlankFun(val) {
                this.$bus.$emit('updateTicketConfig', 'merchant', {
                    topBlank: val.value
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
