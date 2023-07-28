<template>
    <!--高级配置-->
    <div class="default-card mt-12">
        <div class="color333 font-weight-bolder font-medium-4 p-40">{{$t('advanceSetting')}}</div>
        <div class="line"></div>
        <div class="p-40">
            <LineTitle :title="$t('inventory')" class="mb-20" id="mealInventory"></LineTitle>
            <b-form-radio
                    class="mb-20"
                    v-for="item in repertoryOptions"
                    v-model="setForm.repertoryType"
                    name="inherit-num-radios"
                    :value="item.value"
            >
                <div>{{item.text}}</div>
                <validation-provider
                    v-if="item.value === 2 && setForm.repertoryType === 2"
                    #default="{ errors }"
                    :name="$t('quantityInStock')"
                    rules="required"
                >
                    <b-form-input
                        class="w-160 mt-20"
                        type="number"
                        v-model="setForm.repertoryNum"
                        @keydown="numKeyDownFun"
                        :placeholder="$t('quantityInStock')"
                    />
                    <small class="text-danger">{{errors[0]}}</small>
                </validation-provider>
            </b-form-radio>

            <!--<LineTitle title="条形码" class="mt-40 mb-20 mealAddPos" id="mealBarCode"></LineTitle>-->
            <!--<b-form-input class="w-160" type="number" v-model="setForm.barCode" placeholder="0123456789"/>-->

            <LineTitle :title="$t('shortKeyForWaiter')" class="mt-40 mb-20 mealAddPos" id="mealShortcutKey"></LineTitle>
            <b-form-input class="w-160" type="number" v-model="setForm.shortcutKey" :placeholder="$t('enterPureDigit')"/>

            <LineTitle :title="$t('discount')" class="mt-40 mb-20" id="mealDiscount"></LineTitle>
            <div class="d-flex">
                <b-form-radio
                    class="mr-40"
                    v-for="item in discountOptions"
                    v-model="setForm.discountType"
                    name="discount-radios"
                    :value="item.value"
                    :key="item.value"
                >
                    {{item.text}}
                </b-form-radio>
            </div>

            <LineTitle :title="$t('saleClass')" class="mt-40 mb-20 mealAddPos" id="mealSales"></LineTitle>
            <div>{{$t('inheritParent')}}</div>
            <b-form-radio
                class="mt-20"
                v-for="(item, index) in options"
                v-model="setForm.salesClassExtendEnable"
                name="sales-radios"
                :value="item.value"
                :key="index + 'mealS'"
            >
                <div class="d-flex">
                    <span>{{item.text}}</span>
                    <div v-show="item.value === 1" id="meal-sale-tip" class="popover-icon ml-8"></div>
                </div>
            </b-form-radio>
            <v-select
                class="mt-24 w-200"
                v-show="setForm.salesClassExtendEnable === 0"
                v-model="salesClass"
                :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                label="name"
                :options="salesclassOptions"
                :placeholder="$t('selectScale')"
                @input="salesChangeFun"
                :clearable="false"
            />

            <LineTitle :title="$t('printerRelated')" class="mt-40 mb-20 mealAddPos" id="mealPrintSetting"></LineTitle>
            <div class="font-medium-1">{{ $t('inheritParentModifierSet') }}</div>
            <b-form-radio
                class="mt-20"
                v-for="item in options"
                v-model="setForm.materialPriceHideExtendEnable"
                name="print-radios"
                :value="item.value"
                :key="item.value + 'mealP'"
            >
                <div class="d-flex">
                    <span>{{item.text}}</span>
                    <div v-show="item.value === 1" id="meal-print-tip" class="popover-icon ml-8"></div>
                </div>
            </b-form-radio>
            <b-row class="mt-20" v-show="setForm.materialPriceHideExtendEnable === 0">
                <b-col lg="6" md="6" sm="12" class="bgFAFAFF py-20 px-28">
                    <div>{{ $t('hideMoidiferPrice') }}</div>
                    <b-form-radio
                        class="mt-20"
                        v-for="item in hideoptions"
                        v-model="setForm.materialPriceHideEnable"
                        name="print-indep-radios"
                        :value="item.value"
                        :key="item.value"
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
            >
                <div class="d-flex">
                    <span>{{item.text}}</span>
                    <div v-show="item.value === 1" id="meal-kitchen-print-tip" class="popover-icon ml-8"></div>
                </div>
            </b-form-radio>
            <b-row class="mt-20" v-show="setForm.printerExtendEnable === 0">
                <b-col lg="6" md="6" sm="12" class="bgFAFAFF py-20 px-28">
                    <!-- 选择选项后，点餐订单从此分组下选择商品，则将会在以下的打印机票据中打印出对应餐品。 -->
                    <div>{{ $t('printerSetTips') }}</div>
                    <b-form-checkbox
                        class="mt-20"
                        v-for="item in kitchenCheckBox"
                        v-model="setForm.printerNums"
                        :value="item.id"
                        @change="kitchenCheckChange"
                    >{{item.name}}
                    </b-form-checkbox>
                </b-col>
            </b-row>
        </div>

        <b-popover
            target="meal-sale-tip"
            triggers="hover"
            placement="top"
        >
        <!-- 该餐品关联了{{extendList.length}}个分组及对应的配置： -->
            <div>{{ langReplace($t('mealLinkWith'), String(extendList.length)) }}</div>
            <template v-if="extendList.length">
                <div class="mt-12" v-for="(item, index) in extendList" :key="index">
                    <span>{{item.path.join('/')}} <span v-if="item.salesClassId">（{{item.salesClassName}}）</span>；</span>
                </div>
            </template>
        </b-popover>
        <b-popover
            target="meal-print-tip"
            triggers="hover"
            placement="top"
        >
        <!-- 该餐品关联了{{extendList.length}}个分组及对应的配置： -->
            <div>{{ langReplace($t('mealLinkWith'), String(extendList.length)) }}</div>
            <template v-if="extendList.length">
                <div class="mt-12" v-for="(item, index) in extendList" :key="index">
                    <span>{{item.path.join('/')}}（{{item.materialPriceHideEnable ? $t('hidePriceYes') : $t('noHidePrice')}}）；</span>
                </div>
            </template>
        </b-popover>
        <b-popover
            target="meal-kitchen-print-tip"
            triggers="hover"
            placement="top"
        >
            <div>{{ langReplace($t('mealLinkWith'), String(extendList.length)) }}</div>
            <template v-if="extendList.length">
                <div class="mt-12" v-for="(item, index) in extendList" :key="index">
                    <span>{{item.path.join('/')}}（{{item.printerNumsText}}）；</span>
                </div>
            </template>
        </b-popover>
        <ActionsModal ref="ActionsModal" @onSuccess="getSalesClass"></ActionsModal>
    </div>
</template>

<script>
    import ActionsModal from '../../../sales/components/ActionsModal'
    import {printing_list} from '@/api/modules/printer'
    import {positiveInteger} from '@/utils/validators'
    import {mapState} from 'vuex'
    import {
        salesclass_list,
        meal_barcode_create
    } from '@/api/modules/product'
import { langReplace } from '@/utils/tools'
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
            //库存配置
            this.repertoryOptions = [
                {text: i18n.t('haveAndNolimit'), value: 1},
                {text: i18n.t('haveAndLimit'), value: 2},
                {text: i18n.t('outOfStock'), value: 3}
            ]
            this.discountOptions = [
                {text: i18n.t('canDiscount'), value: 1},
                {text: i18n.t('noDiscount'), value: 0},
            ]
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
                kitchenCheckBox: [],
                //销售分类配置
                salesclassOptions: [],
                showPopover: false,
                salesClass: null,
                oldSalesClass: null,
                setForm: {
                    //库存类型 1:有货，不限库存 2:有货，限库存 3:缺货
                    repertoryType: 1,
                    //库存数量
                    repertoryNum: undefined,
                    //条形码
                    // barCode: '',
                    shortcutKey: undefined,
                    //折扣类型 0:不支持打折 1:支持打折
                    discountType: 1,
                    //销售分类
                    salesClassExtendEnable: 1,
                    //销售分类id
                    salesClassId: '',
                    //继承父级隐藏口味加料库选项设置
                    materialPriceHideExtendEnable: 1,
                    //是否隐藏口味加料库选项的价格
                    materialPriceHideEnable: 1,
                    //继承选择打印机设置
                    printerExtendEnable: 1,
                    //打印机编号集,数组
                    printerNums: []
                }
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('mealList', ['actionPopup']),
            extendList() {
                const {initData} = this
                return (initData.extendList || []).map(item => {
                    if(typeof item.printerNums === 'string') {
                        item.printerNums = JSON.parse(item.printerNums)
                    }
                    //打印机的id和名字进行匹配
                    if(item.printerNums?.length) {
                        let list = []
                        item.printerNums.map(num => {
                            let obj = this.kitchenCheckBox?.find(option => option.id === num)?.name || ''
                            if(obj){
                                list.push(obj)
                            }
                        })
                        item.printerNumsText = list.join('、')
                    }
                    return item
                })
            }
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
                    if(key === 'salesClassId') {
                        continue
                    }
                    this.setForm[key] = newVal[key]
                }
                //自定义配置
                if (newVal.salesClassExtendEnable === 0) {
                    this.salesClass = this.salesclassOptions.find(item => item.id === newVal.salesClassId)
                }
                this.getSalesClass()
            },
            actionPopup(newVal) {
                if (newVal.visible && !newVal.id) {
                    meal_barcode_create(this.merchantDetail.merchantId).then(res => {
                        this.barCode = res
                    })
                }
            }
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
                this.productPrintingList()
                //创建
                if(!this.initData.name) {
                    this.getSalesClass()
                }
            },
            getSalesClass() {
                salesclass_list(this.merchantDetail.merchantId).then(res => {
                    const {setForm} = this
                    if (setForm.salesClassId) {
                        this.salesClass = res.find(item => item.id === setForm.salesClassId)
                    } else if(!this.initData.name) {
                        //创建默认选中第一个
                        this.salesClass = res ? res[0] : null
                    }
                    res.push({
                        id: '',
                        description: '',
                        name: `${ '+ ' + i18n.t('addNewSalesCategory')}`
                    })
                    this.salesclassOptions = res
                })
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
            kitchenCheckChange(val) {
                if (val[val.length - 1] === 0) {
                    this.setForm.printerNums = [0]
                } else {
                    this.setForm.printerNums = val.filter(item => item !== 0)
                }
            },
            numKeyDownFun(event) {
                positiveInteger(event)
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
