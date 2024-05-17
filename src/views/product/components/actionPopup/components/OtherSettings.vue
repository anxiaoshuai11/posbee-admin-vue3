<template>
    <!--其他设置-->
    <div class="default-card p-40 mt-12" id="OtherSettings">
        <div class="color333 font-weight-bolder font-medium-4 mb-24">{{ $t('otherSettings') }}</div>
        <div class="d-flex" style="gap:20px">
            {{$t('mealDiscount')}}
            <div class="flex-column" style="gap: 16px">
                <b-form-radio class="mr-40" v-for="item in discountOptions" v-model="setForm.discountType" name="discount-radios" :value="item.value" :key="item.value">
                    {{ item.text }}
                </b-form-radio>
            </div>
        </div>
        <div class="line my-24"></div>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('posName')">
                    <b-form-input v-model="setForm.posName" maxlength="100" :placeholder="$t('displayPOSName')" />
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('posBtnColor')">
                    <el-color-picker v-model="setForm.posButtonColor" popper-class="colorPicker" :predefine="colorList"></el-color-picker>
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('kitchenName')">
                    <b-form-input v-model="setForm.kitchenName" maxlength="100" :placeholder="$t('kitchenDisplayName')" />
                </b-form-group>
            </b-col>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('kdsBtnColor')">
                    <el-color-picker v-model="setForm.kdsColor" popper-class="colorPicker" :predefine="colorList"></el-color-picker>
                </b-form-group>
            </b-col>
        </b-row>

        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('saleClass')">
                    <v-select class="w-200" v-model="salesClass" :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'" label="name" :options="salesclassOptions" :placeholder="$t('selectScale')" @input="salesChangeFun" :clearable="false" />
                </b-form-group>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('shortKeyForWaiter')">
                    <b-form-input class="w-160" type="text" v-model="setForm.shortcutKey" :placeholder="$t('enterPureDigit')" @input="shortcutKeyChangeFun" />
                </b-form-group>
            </b-col>
        </b-row>
        <ActionsModal ref="ActionsModal" @onSuccess="getSalesClass"></ActionsModal>
    </div>
</template>

<script>
import ActionsModal from '@/views/product/sales/components/ActionsModal'
import { printing_list } from '@/api/modules/printer'
import { letterNumberValidator } from '@/utils/validators'
import { mapState } from 'vuex'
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
            default: () => { }
        }
    },
    data() {
        //库存配置
        this.repertoryOptions = [
            { text: i18n.t('haveAndNolimit'), value: 1 },
            { text: i18n.t('haveAndLimit'), value: 2 },
            { text: i18n.t('outOfStock'), value: 3 }
        ]
        this.discountOptions = [
            { text: i18n.t('canDiscount'), value: 1 },
            { text: i18n.t('noDiscount'), value: 0 },
        ]
        this.options = [
            { text: i18n.t('yes'), value: 1 },
            { text: i18n.t('configuration'), value: 0 },
        ]
        //打印相关配置
        this.hideoptions = [
            { text: i18n.t('hidePriceYes'), value: 1 },
            { text: i18n.t('noHidePrice'), value: 0 }
        ]
        //后厨打印机，继承打印机设置
        this.printerExtendEnableOptions = [
            { text: i18n.t('yes'), value: 1 },
            { text: i18n.t('configuration'), value: 0 }
        ]
        return {
            kitchenCheckBox: [],
            //销售分类配置
            salesclassOptions: [],
            showPopover: false,
            salesClass: null,
            oldSalesClass: null,
            setForm: {
                posButtonColor: '#695AFF',
                kdsColor: '#695AFF',
                //条形码
                // barCode: '',
                //快捷键
                shortcutKey: '',
                //折扣类型 0:不支持打折 1:支持打折
                discountType: 1,
                //销售分类
                salesClassId: '',
                //继承父级隐藏口味加料库选项设置
                materialPriceHideExtendEnable: 0,
                //是否隐藏口味加料库选项的价格
                materialPriceHideEnable: 0,
                //POS名称
                posName: '',
                //厨房名称
                kitchenName: ''
            },
            extendList: []
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['actionPopup', 'colorList'])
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
            this.getSalesClass()
        },

    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data())
            //创建
            if (!this.initData.name) {
                this.getSalesClass()
            }
        },

        getSalesClass() {
            salesclass_list(this.merchantDetail.merchantId).then(res => {
                const { setForm } = this
                if (setForm.salesClassId) {
                    this.salesClass = res.find(item => item.id === setForm.salesClassId)
                } else if (!this.initData.name) {
                    //创建默认选中第一个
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

        salesChangeFun(val) {
            if (!val.id) {
                this.salesClass = this.oldSalesClass
                this.$refs.ActionsModal.visible = true
            }
        },
        shortcutKeyChangeFun(val) {
            this.$nextTick(() => {
                this.setForm.shortcutKey = val.replace(/[^a-zA-Z0-9]/g, '')
            })
        }
    }
}

</script>

<style lang="scss" scoped>
.w-160 {
    width: 230px;
}

.w-fit {
    width: fit-content;
}

::v-deep .custom-radio {
    margin-top: 20px;
}
</style>
