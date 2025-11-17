<template>
    <!--其他设置-->
    <div class="default-card p-40 mt-12" id="OtherSettings">
        <div class="color333 font-weight-bolder font-medium-4 mb-24">{{ $t('otherSettings') }}</div>
        <div class="d-flex" style="gap: 20px">
            {{ $t('promotionSettings') }}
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
                <b-form-group :label="$t('tag')">
                    <el-select
                        class="w-100"
                        style="height: fit-content"
                        ref="tagSelect"
                        v-model="setForm.labelList"
                        v-limitLength="20"
                        multiple
                        filterable
                        default-first-option
                        :filter-method="tagFilterMethod"
                        @focus="tagSelectFocusFun"
                        :tag="true"
                        :placeholder="$t('tag')"
                    >
                        <el-option v-for="item in tagOptions" :key="item.id" :label="item.name" :value="item.id"></el-option>
                        <div class="add—tag-btn" v-show="newTag" @click="addNewTagFun">+ {{ $t('add') }} {{ newTag }} {{ $t('tag') }}</div>
                        <template slot="empty">
                            <div class="add—tag-btn" @click="addNewTagFun">+ {{ $t('add') }} {{ newTag }} {{ $t('tag') }}</div>
                        </template>
                    </el-select>
                </b-form-group>
            </b-col>
            <b-col lg="2" md="2" sm="12">
                <el-popover placement="top-start" trigger="click">
                    <el-image style="width: 335px; height: 540px" :src="require('@/assets/images/pages/sketch-map.png')"></el-image>
                    <div class="sketch-map" slot="reference">{{ $t('sketchMap') }}</div>
                </el-popover>
            </b-col>
        </b-row>
        <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('saleClass')">
                    <v-select
                        class="w-200"
                        v-model="salesClass"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        label="name"
                        :options="salesclassOptions"
                        @input="salesChangeFun"
                        :clearable="false"
                    />
                </b-form-group>
            </b-col>
        </b-row>
        <!-- <b-row>
            <b-col lg="6" md="6" sm="12">
                <b-form-group :label="$t('allergen')">
                    <el-select class="mb-16 w-full" v-model="setForm.demoVal" multiple :placeholder="$t('selectPlease')">
                        <el-option
                        v-for="item in channelArr"
                        :key="item.id"
                        :label="item.name"
                        :value="item.id">
                        </el-option>
                    </el-select>
                </b-form-group>
            </b-col>
        </b-row> -->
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
import ActionsModal from '@/views/product/sales/components/ActionsModal';
import { printing_list } from '@/api/modules/printer';
import { letterNumberValidator } from '@/utils/validators';
import { mapState } from 'vuex';
import { get_meal_label_list, meal_label_create, salesclass_list, meal_barcode_create } from '@/api/modules/product';
import { langReplace } from '@/utils/tools';
import i18n from '@/libs/i18n';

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
            { text: i18n.t('haveAndNolimit'), value: 1 },
            { text: i18n.t('haveAndLimit'), value: 2 },
            { text: i18n.t('outOfStock'), value: 3 }
        ];
        this.discountOptions = [
            { text: i18n.t('supportCoupon'), value: 1 },
            { text: i18n.t('noSupportCoupon'), value: 0 }
        ];
        this.options = [
            { text: i18n.t('yes'), value: 1 },
            { text: i18n.t('configuration'), value: 0 }
        ];
        //打印相关配置
        this.hideoptions = [
            { text: i18n.t('hidePriceYes'), value: 1 },
            { text: i18n.t('noHidePrice'), value: 0 }
        ];
        //后厨打印机，继承打印机设置
        this.printerExtendEnableOptions = [
            { text: i18n.t('yes'), value: 1 },
            { text: i18n.t('configuration'), value: 0 }
        ];
        return {
            kitchenCheckBox: [],
            //销售分类配置
            salesclassOptions: [],
            showPopover: false,
            salesClass: null,
            oldSalesClass: null,
            channelArr: [
                { id: 1, name: '过敏原1' },
                { id: 2, name: '过敏原2' }
            ],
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
                kitchenName: '',
                //标签名称
                labelList: []
            },
            extendList: [],
            tagOptions: [],
            defaultTagOptions: [],
            newTag: null
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['actionPopup', 'colorList'])
    },
    watch: {
        salesClass(newVal) {
            if (newVal?.id != 'create') {
                this.oldSalesClass = newVal;
                this.setForm.salesClassId = newVal.id;
            }
        },
        initData: {
            handler(newVal) {
                //编辑进入，等待详情数据
                if (this.actionPopup.id) {
                    if (Object.keys(newVal).length !== 0) {
                        for (let key in this.setForm) {
                            this.setForm[key] = newVal[key];
                        }
                        this.getSalesClass();
                    }
                } else {
                    this.getSalesClass();
                }
            },
            immediate: true
        },
        actionPopup: {
            handler(newVal) {
                if (newVal.visible) {
                    this.getMealLabelListAjax();
                }
            },
            deep: true,
            immediate: true
        }
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data());
        },
        //获取餐品标签列表
        async getMealLabelListAjax() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                name: '',
                type: 1
            };
            const res = await get_meal_label_list(params);
            if (res) {
                this.defaultTagOptions = res;
                this.tagOptions = this.defaultTagOptions;
            }
        },
        //添加餐品标签
        async addMealLabelAjax() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                name: this.newTag,
                type: 1
            };
            const res = await meal_label_create(params);
            if (res) {
                await this.getMealLabelListAjax();
                this.setForm.labelList.push(res);
                this.newTag = null;
                this.$refs.tagSelect?.blur();
            }
        },
        tagFilterMethod(val) {
            let list = this.defaultTagOptions.filter((item) => item.name.toLowerCase().indexOf(val.toLowerCase()) > -1);
            this.tagOptions = list;
            const isExist = this.defaultTagOptions.find((item) => item.name === val);
            this.newTag = isExist ? null : val;
        },
        addNewTagFun() {
            //添加新的标签
            this.debounceFun(() => {
                this.addMealLabelAjax();
            }, 600)();
        },
        tagSelectFocusFun() {
            this.tagOptions = this.defaultTagOptions;
        },

        getSalesClass() {
            salesclass_list(this.merchantDetail.merchantId).then((res) => {
                let list = res;
                list.unshift({ id: '', description: '', name: i18n.t('doNotSet') });
                list.push({
                    id: 'create',
                    description: '',
                    name: `${'+ ' + i18n.t('addNewSalesCategory')}`
                });
                this.salesclassOptions = list;
                const { setForm } = this;
                if (setForm.salesClassId) {
                    this.salesClass = res.find((item) => item.id === setForm.salesClassId);
                } else {
                    //创建和未设置销售分类，默认选中不设置
                    this.salesClass = { id: '', description: '', name: i18n.t('doNotSet') };
                }
            });
        },
        salesChangeFun(val) {
            if (val.id === 'create') {
                this.salesClass = this.oldSalesClass;
                this.$refs.ActionsModal.visible = true;
            }
        },
        shortcutKeyChangeFun(val) {
            this.$nextTick(() => {
                this.setForm.shortcutKey = val.replace(/[^a-zA-Z0-9]/g, '');
            });
        }
    }
};
</script>

<style lang="scss">
.w-160 {
    width: 230px;
}

.w-fit {
    width: fit-content;
}

.add—tag-btn {
    height: 40px;
    padding: 0 20px;
    color: #7367f0;
    cursor: pointer;
    display: flex;
    align-items: center;
}
.sketch-map {
    height: 80px;
    line-height: 95px;
    color: #333333;
    font-size: 14px;
    cursor: pointer;
}
.el-tag__close.el-icon-close {
    color: #cccccc;
    background-color: transparent !important;
    border: 1px solid #cccccc !important;
    &:hover {
        color: #ffffff;
        background-color: #cccccc !important;
    }
}

::v-deep .custom-radio {
    margin-top: 20px;
}
</style>
