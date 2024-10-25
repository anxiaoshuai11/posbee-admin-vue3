<template>
    <div>
        <!--信用卡手续费-->
        <div class="default-card p-40 p-xs-28">
            <LineTitle :title="$t('displayNamePopover')"></LineTitle>
            <validation-observer #default="{ invalid }" ref="nameObserver">
                <div class="d-sm-flex align-items-center mb-20 mt-40 flex-wrap">
                    <div class="d-flex align-items-center">
                        <div class="color333">{{ $t('displayName') }}</div>
                        <div id="displayName-popover" class="popover-icon ml-8"></div>
                    </div>
                    <div class="d-flex align-items-center mt-xs-12 ml-16 ml-xs-0">
                        <validation-provider #default="{ errors }" :name="$t('taxName')" rules="required|max:50">
                            <b-input-group class="input-group-merge mr-16">
                                <b-form-input type="text" v-model="name" placeholder="Other Fee" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </div>
                </div>
                <b-button class="w-94 mt-xs-12" :disabled="invalid" variant="primary" @click="taxNameSave">
                    {{ $t('save') }}
                </b-button>
            </validation-observer>
        </div>
        <!-- 税 -->
        <div class="default-card p-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('tax')"></LineTitle>
                        </div>
                        <div>
                            <img src="@/assets/image/common/set-primary.svg" alt="" />
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem" @click="taxEditBtn">
                                {{ $t('editTax') }}
                            </b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <TaxTable :tax-table="taxTable" :action-popup="actionPopup"></TaxTable>
        </div>
        <!-- 小费 -->
        <div class="default-card p-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle title="Tip Suggestion"></LineTitle>
                            <b-form-checkbox class="ml-2" v-model="tipEnable" name="check-button" switch inline @change="(val) => waitSwitchChange('tip', val)"></b-form-checkbox>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row v-if="!tipEnable">
                <b-col lg="12" md="12" sm="12">
                    <div class="ml-1 mt-1">{{ $t('tipPopover') }}</div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <b-table class="w-100 mt-2" fixed bordered :items="tipTable" responsive="lg" :fields="tipTableColumns">
                        <template #cell(tipOP)="{ item }">
                            <span v-for="(it, index) in item.tipOP" :key="index">
                                <span v-show="!isNaN(it.value)">
                                    <span v-show="it.type == 2">$</span>
                                    <span>{{ it.value }}</span>
                                    <span v-show="it.type == 1">%</span>
                                    、
                                </span>
                                <span v-show="it.value == 'noTip' && it.open">{{ $t('noTip') }}、</span>
                            </span>
                            <span>{{ $t('diy') }}</span>
                        </template>
                        <template #cell(actions)="{ item }">
                            <b-button variant="flat-primary" class="p-0" @click="toTipModal(item)">
                                {{ $t('edit') }}
                            </b-button>
                        </template>
                    </b-table>
                    <div class="mt-12 tipTable">
                        <div class="d-flex mt-28 flex-calculate">
                            <div class="mr-2 title font-weight-bolder font-medium-2">{{ $t('tipCalu') }}</div>
                            <b-form-radio v-for="item in modeOptions" v-model="calculateType" class="mr-20" :value="item.value" :key="item.value">
                                {{ item.text }}
                                <span class="color999">{{ $t(item.i18n) }}</span>
                            </b-form-radio>
                            <b-button style="width: 80px" variant="primary" @click="saveCalculateType">{{ $t('save') }}</b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
        </div>
        <!-- Card tip审核设置 -->
        <el-form :model="ruleForm" :rules="rules" ref="ruleForm">
            <div class="default-card p-40 p-xs-28 mt-1">
                <b-row>
                    <b-col lg="12" md="12" sm="12">
                        <div class="d-flex algin-items-center justify-content-between">
                            <div class="d-flex">
                                <LineTitle :title="$t('cardtipSetting')"></LineTitle>
                                <b-form-checkbox class="ml-2" v-model="ruleForm.cardTipEnable" name="check-button" switch inline @change="(val) => waitSwitchChange('card tip', val)"></b-form-checkbox>
                            </div>
                        </div>
                    </b-col>
                </b-row>
                <div class="setting-box">
                    <div class="setting-box-content">
                        <div>{{ $t('posCardInputBefore') }}</div>
                        <el-form-item style="margin: 0 10px" label="" prop="cardTipPercent">
                            <el-input :disabled="!ruleForm.cardTipEnable" style="width: 200px" v-model="ruleForm.cardTipPercent"></el-input>
                        </el-form-item>
                        <div>{{ $t('posCardInputAfter') }}</div>
                        <b-button :disabled="!ruleForm.cardTipEnable" variant="primary" @click="validCardTip">{{ $t('saveChanges') }}</b-button>
                    </div>
                </div>
            </div>
            <!-- Gratuity设置 -->
            <div class="default-card p-40 p-xs-28 mt-1">
                <b-row>
                    <b-col lg="12" md="12" sm="12">
                        <div class="d-flex algin-items-center justify-content-between">
                            <div class="d-flex">
                                <LineTitle :title="$t('gratuitySetting')"></LineTitle>
                                <b-form-checkbox
                                    class="ml-2"
                                    v-model="ruleForm.gratuityEnable"
                                    name="check-button"
                                    switch
                                    inline
                                    @change="(val) => waitSwitchChange('gratuity', val)"
                                ></b-form-checkbox>
                            </div>
                        </div>
                    </b-col>
                </b-row>
                <div class="setting-box">
                    <div class="setting-box-content">
                        <div>{{ $t('gratuityInputBefore') }}</div>
                        <el-form-item style="margin: 0 10px" label="" prop="gratuityNumber">
                            <el-input :disabled="!ruleForm.gratuityEnable" style="width: 200px" v-model="ruleForm.gratuityNumber"></el-input>
                        </el-form-item>
                        <div>{{ $t('gratuityInputAfter') }}</div>
                        <el-form-item style="margin: 0 10px" label="" prop="gratuityPercent">
                            <el-input :disabled="!ruleForm.gratuityEnable" style="width: 200px" v-model="ruleForm.gratuityPercent"></el-input>
                        </el-form-item>
                        <div>% {{ $t('gratuity') }}</div>
                    </div>
                    <div class="d-flex align-items-center my-28">
                        <div class="d-flex align-items-center">
                            <div>{{ $t('reportDisplayName') }}</div>
                            <div id="gratuityAlias-popover" class="popover-icon ml-8"></div>
                        </div>
                        <el-form-item style="margin: 0 10px" label="" prop="gratuityAlias">
                            <el-input :disabled="!ruleForm.gratuityEnable" style="width: 200px" v-model="ruleForm.gratuityAlias"></el-input>
                        </el-form-item>
                    </div>
                    <b-button class="ml-0" :disabled="!ruleForm.gratuityEnable" variant="primary" @click="validGratuity">{{ $t('save') }}</b-button>
                </div>
            </div>
        </el-form>
        <!-- 打包费 -->
        <div class="default-card p-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('package')"></LineTitle>
                            <b-form-checkbox class="ml-2" v-model="packFeeEnable" name="check-button" switch inline @change="(val) => waitSwitchChange('pack', val)"></b-form-checkbox>
                        </div>
                        <div>
                            <img src="@/assets/image/common/set-primary.svg" alt="" />
                            <b-button variant="flat-primary" class="p-0" style="margin-left: 0.5rem" @click="toEditPacking">
                                {{ $t('editPackage') }}
                            </b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <b-row v-if="!packFeeEnable">
                <b-col lg="6" md="12" sm="12">
                    <div class="ml-1 mt-1">{{ $t('packPopover') }}</div>
                </b-col>
            </b-row>
            <b-row>
                <b-col lg="6" md="12" sm="12">
                    <b-table class="w-100 mt-2" outlined :items="packTable" responsive="lg" :fields="packTableColumns">
                        <template #cell(type)="{ item }">
                            {{ item.type === 1 ? $t('fixedPrice') : $t('pricePercent') }}
                        </template>
                        <template #cell(packfee)="{ item }">
                            {{ item.packfee }}
                        </template>
                        <template #cell(packFeeType)="{ item }">
                            {{ packFeeStatus[item.packFeeType] }}
                        </template>
                    </b-table>
                </b-col>
            </b-row>
        </div>
        <b-popover target="gratuityAlias-popover" triggers="hover" placement="top">
            <!--展示名称仅用于报表统计-->
            <span>{{ $t('gratuityAliasPopover') }}</span>
        </b-popover>

        <b-popover target="displayName-popover" triggers="hover" placement="top">
            <!--信用卡手续费-->
            <span>{{ $t('displayNamePopover') }}</span>
        </b-popover>

        <!-- 密码验证 -->
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkPswSuccessFun" @onError="checkPswErrorFun"></PswAuthModal>
        <!-- 编辑税 -->
        <!-- <TaxPopup ref="taxPopup" :taxType.sync="taxType" :verifyCode="verifyCode" ></TaxPopup> -->
        <TaxPopup ref="taxPopup"></TaxPopup>
        <!-- 编辑小费 -->
        <TipModal ref="tipModal" :tipsDatas="tipsDatas" @confirm="tipModalConfirm"></TipModal>
        <!-- 编辑打包费 -->
        <PackingModal ref="packFee" @confirm="savePackfeeBtn" :formData.sync="packageData"></PackingModal>
    </div>
</template>
<script>
import { payment_transaction_name, payment_packfee, payment_tip, payment_tax, card_tip_setting, gratuity_setting, get_gratuity_setting, save_card_tip, save_gratuity } from '@/api/modules/pay';
import { mapState, mapActions } from 'vuex';
import md5 from 'js-md5';
import TaxPopup from './components/TaxPopup.vue';
import TipModal from './components/TipModal.vue';
import PackingModal from './components/PackingModal.vue';
import TaxTable from '@/views/pay/tax-others/components/TaxTable.vue';

export default {
    components: {
        TaxPopup,
        TipModal,
        PackingModal,
        TaxTable
    },
    data() {
        const overNumber = (rule, value, callback) => {
            if (value > 1000) {
                return callback(new Error(this.$t('overNumError')));
            }
            return callback();
        };
        const gratuityAliasCheck = (rule, value, callback) => {
            if (String(value)?.length > 30) {
                return callback(new Error('最多30个字符'));
            }
            return callback();
        };
        this.tipTableColumns = [
            { key: 'eatWay', label: this.$t('eatWay') },
            { key: 'tipOP', label: this.$t('tipOP') },
            { key: 'actions', label: this.$t('actions') }
        ];
        this.packTableColumns = [
            { key: 'type', label: this.$t('packageType') },
            { key: 'packfee', label: this.$t('package') },
            { key: 'packFeeType', label: this.$t('caluWay') }
        ];
        return {
            packageData: null,
            taxType: 1,
            // // 密码验证成功后返回的code
            // verifyCode: '',
            password: '',
            //税名称
            name: 'Other Fee',
            taxTable: [],
            tipTable: [],
            packTable: [{ id: 1, type: '', packfee: '', packFeeType: '' }],
            packFeeEnable: true,
            tipEnable: true,
            ruleForm: {
                cardTipEnable: false,
                gratuityEnable: false,
                cardTipPercent: '',
                gratuityNumber: '',
                gratuityPercent: '',
                //报表展示名称
                gratuityAlias: ''
            },
            rules: {
                cardTipPercent: [
                    { required: true, message: this.$t('required'), trigger: 'blur' },
                    { pattern: /^[0-9]*[1-9][0-9]*$/, message: this.$t('positiveInteger'), trigger: 'blur' },
                    { validator: overNumber, trigger: 'blur' }
                ],
                gratuityNumber: [
                    { required: true, message: this.$t('required'), trigger: 'blur' },
                    { pattern: /^[0-9]*[1-9][0-9]*$/, message: this.$t('positiveInteger'), trigger: 'blur' },
                    { validator: overNumber, trigger: 'blur' }
                ],
                gratuityPercent: [
                    { required: true, message: this.$t('required'), trigger: 'blur' },
                    { pattern: /^[0-9]*[1-9][0-9]*$/, message: this.$t('positiveInteger'), trigger: 'blur' },
                    { validator: overNumber, trigger: 'blur' }
                ],
                gratuityAlias: [{ validator: gratuityAliasCheck, trigger: ['blur', 'change'] }]
            },
            packFeeStatus: [' ', '-', this.$t('beforeDiscount'), this.$t('afterDiscount')],
            calculateType: 1,
            modeOptions: [
                { text: this.$t('beforeTax'), value: 1, i18n: 'calculateTipsBasedOnBill' },
                { text: this.$t('afterTax'), value: 2, i18n: 'calculateTipsBasedOnTotalAmount' }
            ],
            tipsDatas: {}
        };
    },
    computed: {
        ...mapState('user', ['userInfo', 'merchantDetail']),
        ...mapState('pay', ['list']),
        ...mapState('taxList', ['actionPopup'])
    },
    watch: {
        list(newVal) {
            this.getSetting(newVal);
        }
    },
    mounted() {
        this.getList({ merchantId: this.userInfo.merchantId });
        this.$bus.$on('getList', (params) => {
            this.getList({ merchantId: this.userInfo.merchantId });
        });
        // 获取card Tip和gratuity设置
        get_gratuity_setting({ merchantId: this.userInfo.merchantId }).then((data) => {
            this.ruleForm = { ...data, cardTipEnable: Boolean(data.cardTipEnable), gratuityEnable: Boolean(data.gratuityEnable) };
        });
    },
    beforeDestroy() {
        this.$bus.$off('getList');
    },
    methods: {
        ...mapActions('pay', ['getList']),
        toTipModal(item) {
            this.tipsDatas = { ...item };
            this.$refs.tipModal.visible = true;
        },
        transformOptions(options) {
            const parsedOptions = JSON.parse(options);
            const result = {};
            for (const key in parsedOptions) {
                // 1_0_2  1为值（类型为金额传分，百分比为整数），0 为排序， 2为类型 （ 1为百分比，2为金额）
                const _first_value = key.split('_')[0];
                const _second_index = key.split('_')[1];
                const _third_type = key.split('_')[2];
                const index = parseInt(_second_index);
                result[index] = {
                    // 固定金额存分 所以要除以100
                    value: _third_type == 2 ? Number(_first_value) / 100 : _first_value,
                    // 为兼容之前没有这个字段默认为1 noTip 跟 diyTip 为 null
                    type: _third_type ? _third_type : isNaN(_first_value) ? null : '1'
                };
                if (_first_value.includes('noTip')) {
                    result[index].open = parsedOptions[`noTip_${index}`];
                }
            }
            return result;
        },
        //获取页面数据
        getSetting(newVal) {
            const { packFeeVO, taxVO, tipVO, transactionFeeName } = newVal ? newVal : this.list;
            this.name = transactionFeeName;

            this.taxTable = taxVO?.taxListMap[taxVO.taxType]
                .map((it) => {
                    it.taxName = it.isDiy ? it.taxName : this.$t(it.nameKey);
                    return it;
                })
                // 不显示关闭的税
                .filter((item) => item.taxEnable !== 0);
            this.taxType = taxVO.taxType;
            this.$store.commit('taxList/SET_ACTION_POPUP', {
                taxType: taxVO.taxType
            });

            if (tipVO) {
                this.tipEnable = tipVO.tipEnable === 1;
                let { dineInOption, pickupOption, deliveryOption, calculateType } = tipVO;
                this.tipTable = [
                    {
                        key: 'dineInTip',
                        eatWay: this.$t('dine'),
                        tipOP: this.transformOptions(dineInOption)
                    },
                    {
                        key: 'deliveryTip',
                        eatWay: this.$t('delivery'),
                        tipOP: this.transformOptions(deliveryOption)
                    },
                    {
                        key: 'pickupTip',
                        eatWay: this.$t('pickupAndCar'),
                        tipOP: this.transformOptions(pickupOption)
                    }
                ];
                this.calculateType = calculateType;
            }

            this.packageData = packFeeVO;
            this.packFeeEnable = packFeeVO.packFeeEnable === 1;
            this.packTable[0].type = packFeeVO.packFeeType;
            this.packTable[0].packFeeType = packFeeVO.packFeeType;
            this.packTable[0].packfee = packFeeVO.packFeeType === 1 ? '$' + this.except100(packFeeVO.packFeeCents) : this.formatBy100(packFeeVO.packFeePercent) + '%';
        },
        // 税名称 - 保存
        taxNameSave() {
            let data = {
                merchantId: this.userInfo.merchantId,
                name: this.name
            };
            payment_transaction_name(data).then((res) => {
                this.$message.success();
            });
        },
        taxEditBtn() {
            this.$refs.PswAuthModal.visible = true;
        },
        //编辑税 - 密码验证
        async checkPswSuccessFun(res) {
            await this.$refs.taxPopup.getTax();
            if (this.merchantDetail.state === 'OH') {
                this.$store.commit('taxList/SET_ACTION_POPUP', {
                    taxType: '2'
                });
                this.taxType = '2';
            }
            this.$store.commit('taxList/SET_ACTION_POPUP', {
                visible: true,
                verifyCode: res,
                taxType: this.taxType
            });
        },
        checkPswErrorFun(error) {
            this.$refs.PswAuthModal.visible = false;
        },
        posSettingFun(enable, data, val) {
            if (enable == 'cardTipEnable') {
                card_tip_setting(data)
                    .then((res) => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.ruleForm[enable] = !val;
                    });
            } else if (enable == 'gratuityEnable') {
                gratuity_setting(data)
                    .then((res) => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.ruleForm[enable] = !val;
                    });
            }
        },
        waitSwitchChange(type, val) {
            let data = {
                merchantId: this.userInfo.merchantId
            };
            switch (type) {
                case 'tip':
                    data.tipEnable = val ? 1 : 0;
                    payment_tip(data)
                        .then((res) => {
                            this.$message.success();
                        })
                        .catch((err) => {
                            this.tipEnable = !val;
                        });
                    break;
                case 'card tip':
                    data.isEnable = val ? 1 : 0;
                    if (!val) {
                        this.$confirm(this.$t('posSettingCloseTips'), this.$t('tips'), {
                            confirmButtonText: this.$t('sure'),
                            cancelButtonText: this.$t('cancel'),
                            type: 'warning'
                        })
                            .then(() => {
                                this.posSettingFun('cardTipEnable', data, val);
                            })
                            .catch(() => {
                                this.ruleForm.cardTipEnable = !val;
                            });
                    } else {
                        this.posSettingFun('cardTipEnable', data, val);
                    }
                    break;
                case 'gratuity':
                    data.isEnable = val ? 1 : 0;
                    if (!val) {
                        this.$confirm(this.$t('posSettingCloseTips'), this.$t('tips'), {
                            confirmButtonText: this.$t('sure'),
                            cancelButtonText: this.$t('cancel'),
                            type: 'warning'
                        })
                            .then(() => {
                                this.posSettingFun('gratuityEnable', data, val);
                            })
                            .catch(() => {
                                this.ruleForm.gratuityEnable = !val;
                            });
                    } else {
                        this.posSettingFun('gratuityEnable', data, val);
                    }
                    break;
                case 'pack':
                    data.packFeeEnable = val ? 1 : 0;
                    payment_packfee(data)
                        .then((res) => {
                            this.$message.success();
                        })
                        .catch((err) => {
                            this.packFeeEnable = !val;
                        });
                    break;
                default:
            }
        },
        //小费
        tipModalConfirm({ hideModal, showSubmitLoading }, data) {
            showSubmitLoading(true);
            payment_tip(data)
                .then((res) => {
                    this.$message.success();
                })
                .finally(() => {
                    this.getList({ merchantId: this.userInfo.merchantId });
                    showSubmitLoading(false);
                    hideModal();
                });
        },
        //打包费modal
        toEditPacking() {
            this.$refs.packFee.visible = true;
        },
        savePackfeeBtn({ hideModal, showSubmitLoading }, val) {
            let obj = {
                type: val.type,
                merchantId: this.userInfo.merchantId,
                packFeeEnable: this.packFeeEnable ? 1 : 0
            };
            let data;
            if (val.type === 1) {
                data = {
                    ...obj,
                    packFeeCents: val.packFeeCents
                };
            } else {
                data = {
                    ...obj,
                    packFeePercent: val.packFeePercent
                };
            }

            showSubmitLoading(true);
            payment_packfee(data).then((res) => {
                this.$message.success();
                hideModal();
                showSubmitLoading(false);
                this.getList({ merchantId: this.userInfo.merchantId });
            });
        },
        validCardTip() {
            this.$refs['ruleForm'].validateField('cardTipPercent', (valid) => {
                if (!valid) {
                    save_card_tip({
                        merchantId: this.userInfo.merchantId,
                        percent: this.ruleForm.cardTipPercent
                    }).then((res) => {
                        this.$message.success();
                    });
                }
            });
        },
        validGratuity() {
            let isPass = 0;
            this.$refs['ruleForm'].validateField(['gratuityNumber', 'gratuityPercent', 'gratuityAlias'], (valid) => {
                if (valid) {
                    isPass = 1;
                }
            });
            if (isPass == 0) {
                save_gratuity({
                    merchantId: this.userInfo.merchantId,
                    number: this.ruleForm.gratuityNumber,
                    percent: this.ruleForm.gratuityPercent,
                    gratuityAlias: this.ruleForm.gratuityAlias
                }).then(() => {
                    this.$message.success();
                });
            }
        },
        saveCalculateType() {
            payment_tip({
                merchantId: this.userInfo.merchantId,
                calculateType: this.calculateType
            })
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.calculateType = this.calculateType == 1 ? 2 : 1;
                });
        }
    }
};
</script>

<style lang="scss" scoped>
::v-deep label {
    font-size: 1.2rem;
    font-weight: 700;
}

.text-center {
    text-align: center;
}
.flex-calculate {
    flex-direction: column;
    gap: 20px;
    border-top: 1px dashed #f1f1f1;
    padding-top: 20px;
    .title {
        font-size: 15px !important;
    }
}
.setting-box {
    margin-top: 30px;
    &-content {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 5px;
    }
    button {
        margin-left: 50px;
    }
}
</style>
