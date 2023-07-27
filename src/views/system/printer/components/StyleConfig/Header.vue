<template>
    <AppCollapse>
        <AppCollapseItem isVisible @visible="visibleChange">
            <template slot="header">
                <AppCollapseHeader title="页眉" :contraction="contraction"></AppCollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                    <b-form-checkbox
                        v-model="isCheckAll"
                        :indeterminate="indeterminate"
                        @change="checkAllChange"
                    >门店信息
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
                        <span class="mr-20">顶部留白</span>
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
    /*页眉*/
    import AppCollapseHeader from './AppCollapseHeader'
    import {storeInfoOptions, merchantOther_1, merchantOther_2, blankOptions} from '@/dictionary/printer'
    export default {
        props: {
            mode: {
                type: String,
                default: 'foreground'
            }
        },
        components: {
            AppCollapseHeader
        },
        data() {
            this.storeInfoOptions = storeInfoOptions
            this.merchantOther_1 = merchantOther_1
            this.merchantOther_2 = merchantOther_2
            this.blankOptions = blankOptions
            return {
                //门店信息
                storeInfo: [],
                //订单其他信息
                otherChecked: [],
                //顶部留白
                topBlank: this.blankOptions[0],
                contraction: true
            }
        },
        computed: {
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
                this.$bus.$emit('updateTicketConfig', 'order', {
                    showPart: newVal.length !== 0
                })
                this.merchantOtherChecked.map(key => {
                    this.$bus.$emit('updateTicketConfig', 'order', {
                        [key]: newVal.includes(key)
                    })
                })
            }
        },
        created() {
            const {mode} = this
            if(mode === 'foreground') {
                //默认店铺信息全部选中
                this.storeInfo = this.merchantChecked = storeInfoOptions.map(item => item.value)
                this.otherChecked = this.merchantOtherChecked = [...merchantOther_1.map(item => item.value), ...merchantOther_2.map(item => item.value)]
            }else if(mode === 'kitchen') {
                this.storeInfo = this.merchantChecked = []
                this.otherChecked = this.merchantOtherChecked = [...merchantOther_1.map(item => item.value), ...merchantOther_2.map(item => item.value)]
            }else if(mode === 'tag') {

            }
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            },
            checkAllChange(val) {
                if(!val) {
                    this.storeInfo = []
                }
                this.$bus.$emit('updateTicketConfig', 'merchant', {
                    showPart: val
                })
            },
            merchantInfoChangeFun(val) {
                this.merchantChecked.map(key => {
                    this.$bus.$emit('updateTicketConfig', 'merchant', {
                        [key]: val.includes(key)
                    })
                })
                this.$bus.$emit('updateTicketConfig', 'merchant', {
                    showPart: val.length !== 0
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
