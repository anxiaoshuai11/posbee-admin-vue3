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
                        >{{item.label}}
                        </b-form-checkbox>
                    </div>
                    <div class="d-flex flex-wrap">
                        <b-form-checkbox
                            class="mr-40 mb-20"
                            v-model="otherChecked"
                            v-for="(item, index) in otherOneOptions"
                            :value="item.value"
                            :key="index"
                        >{{item.label}}
                        </b-form-checkbox>
                    </div>
                    <div class="d-flex flex-wrap">
                        <b-form-checkbox
                            class="mr-40 mb-20"
                            v-model="otherChecked"
                            v-for="(item, index) in otherTwoOptions"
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
    export default {
        components: {
            AppCollapseHeader
        },
        data() {
            this.storeInfoOptions = [
                {label: '门店LOGO', value: 1},
                {label: '门店名称', value: 2},
                {label: '门店地址', value: 3},
                {label: '门店电话', value: 4},
            ]
            this.otherOneOptions = [
                {label: '单号', value: 5},
                {label: '就餐方式', value: 6},
                {label: '取餐码', value: 7},
            ]
            this.otherTwoOptions = [
                {label: '点餐渠道', value: 8},
                {label: '下单时间', value: 9},
            ]
            this.blankOptions = [
                {label: '不留白', value: 0},
                {label: '1行', value: 1},
                {label: '2行', value: 2},
                {label: '3行', value: 3},
                {label: '4行', value: 4},
                {label: '5行', value: 5},
                {label: '6行', value: 6},
                {label: '7行', value: 7},
                {label: '8行', value: 8},
                {label: '9行', value: 9},
                {label: '10行', value: 10},
            ]
            return {
                //门店信息
                storeInfo: [1, 2, 3, 4],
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
            }
        }
    }

</script>

<style lang="scss" scoped>
    .contraction{
        transform: rotate(-90deg);
    }
</style>
