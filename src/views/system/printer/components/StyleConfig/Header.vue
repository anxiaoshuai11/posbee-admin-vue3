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
                            v-model="leaveBlank"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="blankOptions"
                            :clearable="false"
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
        components: {
            AppCollapseHeader
        },
        data() {
            this.storeInfoOptions = storeInfoOptions
            this.merchantOther_1 = merchantOther_1
            this.merchantOther_2 = merchantOther_1
            this.blankOptions = blankOptions
            //默认店铺信息全部选中
            this.merchantChecked = ['logo', 'name', 'address', 'mobile']
            this.merchantOther_1 = []
            return {
                //门店信息
                storeInfo: this.merchantChecked,
                //顶部留白
                leaveBlank: this.blankOptions[0],
                otherChecked: [5,6,7,8,9],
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
                        this.storeInfo = this.storeInfoOptions.map(item => item.value)
                    }
                }
            },
            indeterminate() {
                const {storeInfo, storeInfoOptions} = this
                return (storeInfo.length && storeInfo.length < storeInfoOptions.length)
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
                    if(val.includes(key)) {
                        this.$bus.$emit('updateTicketConfig', 'merchant', {
                            [key]: true
                        })
                    }else {
                        this.$bus.$emit('updateTicketConfig', 'merchant', {
                            [key]: false
                        })
                    }
                })
                this.$bus.$emit('updateTicketConfig', 'merchant', {
                    showPart: val.length !== 0
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
