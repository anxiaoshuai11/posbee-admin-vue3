<template>
    <!--高级配置-->
    <div class="default-card mt-12 p-40">
        <div class="color333 font-weight-bolder font-medium-4 pb-20">{{$t('advanceSetting')}}</div>
        <div class="line"></div>
        <div class="">
            <LineTitle :title="$t('saleClass')" class="px-40 mt-40 mb-20 groupAddPos" id="groupSales"></LineTitle>
            <div>{{ $t('inheritParent') }}</div>
            <b-form-radio
                class="mt-20"
                v-for="(item, index) in options"
                v-model="setForm.salesClassExtendEnable"
                name="sales-radios"
                :value="item.value"
                :key="index + 'mealS'"
                @change="handleSalesChange"
            >
                <span>{{item.text}}</span>
            </b-form-radio>
            <v-select
                class="mt-24 w-280"
                v-model="salesClass"
                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                label="name"
                :options="salesclassOptions"
                :placeholder="$t('selectScale')"
                @input="salesChangeFun"
                :clearable="false"
                :disabled="setForm.salesClassExtendEnable === 1"
            />

            <LineTitle :title="$t('printerRelated')" class="px-40 mt-40 mb-20 groupAddPos" id="groupPrint"></LineTitle>
            <div class="font-medium-1">{{$t('inheritParentModifierSet')}}</div>
            <b-form-radio
                class="mt-20"
                v-for="item in options"
                v-model="setForm.materialPriceHideExtendEnable"
                name="print-radios"
                :value="item.value"
                :key="item.value + 'mealP'"
                @change="handleRelatedChange"
            >
                <span>{{item.text}}</span>
            </b-form-radio>
            <b-row class="mt-20">
                <b-col lg="6" md="6" sm="12" class="bgFAFAFF py-20 px-28">
                    <div>{{$t('hideMoidiferPrice')}}</div>
                    <b-form-radio
                        class="mt-20"
                        v-for="item in hideoptions"
                        v-model="setForm.materialPriceHideEnable"
                        name="print-indep-radios"
                        :value="item.value"
                        :key="item.value"
                        :disabled="setForm.materialPriceHideExtendEnable === 1"
                    >
                        {{item.text}}
                    </b-form-radio>
                </b-col>
            </b-row>

            <div class="mt-40 font-medium-1">{{ $t('inheritPrinter') }}</div>
            <b-form-radio
                class="mt-20"
                v-for="item in printerExtendEnableOptions"
                v-model="setForm.printerExtendEnable"
                name="kitchen-print-radios"
                :value="item.value"
                :key="item.value"
                @change="printerChange"
            >
                <span>{{item.text}}</span>
            </b-form-radio>
            <b-row class="mt-20">
                <b-col lg="6" md="6" sm="12" class="bgFAFAFF py-20 px-28">
                    <!-- 选择选项后，点餐订单从此分组下选择商品，则将会在以下的打印机票据中打印出对应餐品。 -->
                    <div>{{ $t('printerSetTips') }}</div>
                    <b-form-checkbox
                        class="mt-20"
                        v-for="item in kitchenCheckBox"
                        v-model="setForm.printerNums"
                        :value="item.id"
                        :disabled="setForm.printerExtendEnable === 1"
                        @change="kitchenCheckChange"
                    >{{item.name}}
                    </b-form-checkbox>
                </b-col>
            </b-row>
        </div>
        <ActionsModal ref="ActionsModal" @onSuccess="getSalesClass"></ActionsModal>
    </div>
</template>

<script>
    import ActionsModal from '../../../sales/components/ActionsModal'
    import {printing_list} from '@/api/modules/printer'
    import {salesclass_list} from '@/api/modules/product'
    import {mapState} from 'vuex'
    import i18n from '@/libs/i18n'

    export default {
        components: {
            ActionsModal
        },
        props: {
            initData: {
                type: Object,
                default: () => {}
            }
        },
        data() {
            this.options = [
                {text: i18n.t('yes'), value: 1},
                {text: i18n.t('configuration'), value: 0},
            ]
            //打印相关配置
            this.hideoptions = [
                {text: i18n.t('hidePriceYes'), value: 1},
                {text: i18n.t('noHidePrice'), value: 0}
            ]
            //后厨打印机，继承打印机设置
            this.printerExtendEnableOptions = [
                {text: i18n.t('yes'), value: 1},
                {text: i18n.t('configuration'), value: 0}
            ]
            return {
                //后台打印机选项
                kitchenCheckBox: [],
                salesclassOptions: [],
                salesClass: null,
                oldSalesClass: null,
                setForm: {
                    //独立配置
                    salesClassId: '',
                    //销售分类继承
                    salesClassExtendEnable: 1,
                    //继承父级隐藏口味加料库选项设置
                    materialPriceHideExtendEnable: 1,
                    //是否隐藏口味加料库选项的价格
                    materialPriceHideEnable: 1,
                    //继承选择打印机设置
                    printerExtendEnable: 1,
                    //打印机编号集,数组
                    printerNums: []
                },
                curKitchenCheck:[]
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            salesClass(newVal) {
                if (newVal?.id) {
                    this.oldSalesClass = newVal
                    this.setForm.salesClassId = newVal ? newVal.id : ''
                }
            },
            initData(newVal) {
                for (let key in this.setForm) {
                    this.setForm[key] = newVal[key]
                }
                this.curKitchenCheck = newVal.printerNums // 保留一份原来的
                this.getSalesClass()
            }
        },
        methods: {
            getSalesClass() {
                salesclass_list(this.merchantDetail.merchantId).then(res => {
                    const {setForm} = this
                    if (setForm.salesClassId) {
                        this.salesClass = res.find(item => item.id === setForm.salesClassId)
                    } else if(!this.initData.name) {
                        //如果不是编辑，则默认选中第一个
                        this.salesClass = res ? res[0] : null
                    }
                    res.push({
                        id: '',
                        description: '',
                        name: `${'+ ' + i18n.t('addNewSalesCategory')}`
                    })
                    this.salesclassOptions = res
                })
            },
            resetData() {
                Object.assign(this.$data, this.$options.data())
                this.productPrintingList()
                //创建
                if(!this.initData.name) {
                    this.getSalesClass()
                }
            },
            kitchenCheckChange(val) {
                if (val[val.length - 1] === 0) {
                    this.setForm.printerNums = [0]
                } else {
                    this.setForm.printerNums = val.filter(item => item !== 0)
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
                        name: `${i18n.t('noNeedPrinter')}`,
                        //1:网口 2:USB 3:蓝牙
                        printerType: 1
                    })
                    this.kitchenCheckBox = res
                })
            },
            salesChangeFun(val) {
                if (!val.id) {
                    this.salesClass = this.oldSalesClass
                    this.$refs.ActionsModal.visible = true
                }
            },
            handleSalesChange(val){
                if(val === 1){
                    this.salesClass = this.salesclassOptions[0]
                }
            },
            handleRelatedChange(val){
                if(val === 1){
                    this.setForm.materialPriceHideEnable = 1
                }
            },
            printerChange(val){
                if(val){
                    // 切换的时候还原原来的选择
                    this.$set(this.setForm, 'printerNums', this.curKitchenCheck)
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .w-160 {
        width: 160px;
    }

    .w-fit {
        width: fit-content;
    }

    ::v-deep .custom-radio {
        margin-top: 20px;
    }
</style>
