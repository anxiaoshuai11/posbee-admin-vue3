<template>
    <div class="default-card p-40 mt-12">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">{{$t('printerRelated')}}</div>
        <div class="mt-40">{{ $t('printerModifer') }}</div>
        <b-form-checkbox
            class="mt-20"
            v-model="printerNums"
            v-for="(item, index) in kitchenCheckBox"
            :key="index"
            :value="item.id"
            @change="kitchenCheckChange"
        >{{item.name}}
        </b-form-checkbox>
    </div>
</template>

<script>
    import {mapState} from 'vuex'
    import {printing_list} from '@/api/modules/printer'

    export default {
        props: {
            initData: {
                type: Object,
                default: () => {
                }
            }
        },
        data() {
            return {
                printerNums: [],
                kitchenCheckBox: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            initData(newVal) {
                if (newVal?.printerNums) {
                    this.printerNums = JSON.parse(newVal.printerNums)
                }
            }
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
                this.productPrintingList()
            },
            kitchenCheckChange(val) {
                let kids = this.kitchenCheckBox.map(item => item.id)
                if (val[val.length - 1] === 0) {
                    this.printerNums = this.printerNums.filter(item => !kids.includes(item)).concat([0])
                } else {
                    this.printerNums = val.filter(item => item !== 0)
                }
            },
            //获取商家打印方案列表
            productPrintingList() {
                printing_list({
                    dingStyleId: 0,
                    merchantId: this.merchantDetail.merchantId,
                    name: '',
                    //方案类型 1:前台打印机 2:后厨打印机 3:标签打印机
                    type: 2
                }).then(res => {
                    res.push({
                        dingStyleIds: '',
                        id: 0,
                        name: `${this.$t('noNeedPrinter')}`,
                        //1:网口 2:USB 3:蓝牙
                        printerType: 1
                    })
                    this.kitchenCheckBox = res
                })
            },
        }
    }

</script>

<style>

</style>
