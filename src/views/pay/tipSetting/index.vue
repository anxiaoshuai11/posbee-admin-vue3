<template>
    <div>
        <!-- 小费 -->
        <div class="default-card p-40 p-xs-28">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex">
                            <LineTitle :title="$t('tipSuggestion')"></LineTitle>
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
                                <span class="font-weight-normal mr-12">{{ item.text }}</span>
                                <span class="font-weight-normal color999">({{ $t(item.i18n) }})</span>
                            </b-form-radio>
                        </div>
                        <SubmitButton class="mt-24" :loading.sync="calculateLoading" variant="primary" @click="saveCalculateType">{{ $t('save') }}</SubmitButton>
                    </div>
                </b-col>
            </b-row>
        </div>
        <!-- Card tip审核设置 -->
        <validation-observer ref="cardTipForm">
            <div class="default-card p-40 p-xs-28 mt-1">
                <b-row>
                    <b-col lg="12" md="12" sm="12">
                        <div class="d-flex algin-items-center justify-content-between mt-24">
                            <div class="d-flex">
                                <LineTitle :title="$t('cardtipSetting')"></LineTitle>
                                <b-form-checkbox class="ml-2" v-model="ruleForm.cardTipEnable" name="check-button" switch inline @change="(val) => waitSwitchChange('card tip', val)"></b-form-checkbox>
                            </div>
                        </div>
                        <div class="setting-box-content mt-24">
                            <div>{{ $t('posCardInputBefore') }}</div>
                            <validation-provider class="position-relative" #default="{ errors }" vid="cardTipPercent" :name="$t('ratio')" rules="required|positiveInteger|overNumber">
                                <b-form-input :disabled="!ruleForm.cardTipEnable" class="w-200" v-model="ruleForm.cardTipPercent"></b-form-input>
                                <small class="text-danger d-block position-absolute">{{ errors[0] }}</small>
                            </validation-provider>
                            <div>{{ $t('posCardInputAfter') }}</div>
                        </div>
                        <SubmitButton class="mt-24" :disabled="!ruleForm.cardTipEnable" :loading.sync="cardTipLoading" variant="primary" @click="saveCardTipFun">{{ $t('saveChanges') }}</SubmitButton>
                    </b-col>
                </b-row>
            </div>
        </validation-observer>
        <!-- Gratuity设置/服务费（小费）设置-->
        <validation-observer ref="gratuityForm">
            <div class="default-card p-40 p-xs-28 mt-1">
                <b-row>
                    <b-col lg="12" md="12" sm="12" class="d-flex align-items-center">
                        <LineTitle :title="$t('gratuitySetting')"></LineTitle>
                        <b-form-checkbox class="ml-2" v-model="ruleForm.gratuityEnable" switch inline @change="gratuityWaitSwitchChange"></b-form-checkbox>
                    </b-col>
                </b-row>
                <!-- 自动收取 -->
                <b-row v-show="ruleForm.gratuityEnable" class="mt-24">
                    <b-col lg="12" md="12" sm="12" class="d-flex align-items-center">
                        <div class="w-184">{{ $t('autoSurcharge') }}</div>
                        <div class="setting-box-content">
                            <div>{{ $t('dineInGuestCountGte_1') }} ≥</div>
                            <validation-provider class="position-relative" #default="{ errors }" :name="$t('numPeople')" vid="gratuityNumber" rules="required|positiveInteger|overNumber">
                                <b-form-input class="w-200" v-model="ruleForm.gratuityNumber"></b-form-input>
                                <small class="text-danger d-block position-absolute">{{ errors[0] }}</small>
                            </validation-provider>
                            <span>{{ $t('dineInGuestCountGte_2') }}</span>
                            <p-select v-model="ruleForm.gratuityType" @change="gratuityTypeChangeFun">
                                <p-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"></p-option>
                            </p-select>
                            <validation-provider class="position-relative" #default="{ errors }" :name="$t('gratuitys')" vid="gratuityPercent" rules="required|positiveDigits|overNumber">
                                <b-input-group class="w-200">
                                    <b-input-group-prepend v-if="ruleForm.gratuityType === 1" is-text>$</b-input-group-prepend>
                                    <b-form-input v-model="ruleForm.gratuityPercent" type="text" />
                                    <b-input-group-append v-if="ruleForm.gratuityType !== 1" is-text>%</b-input-group-append>
                                </b-input-group>
                                <small class="text-danger d-block position-absolute">{{ errors[0] }}</small>
                            </validation-provider>
                            <div>{{ $t('gratuitys') }}</div>
                        </div>
                    </b-col>
                </b-row>
                <!-- 计算规则-->
                <b-row class="mt-24" v-show="ruleForm.gratuityEnable && ruleForm.gratuityType !== 1">
                    <b-col lg="12" md="12" sm="12" class="d-flex">
                        <div class="w-184">{{ $t('calculateRule') }}</div>
                        <div class="d-flex flex-column">
                            <b-form-radio v-for="item in modeOptions" v-model="ruleForm.calculationRules" class="mr-20 mb-12" :value="item.value" :key="item.value" @change="calculationRulesFun">
                                <span class="font-weight-normal mr-12">{{ item.text }}</span>
                                <span class="font-weight-normal color999">({{ $t(item.i18n) }})</span>
                            </b-form-radio>
                        </div>
                    </b-col>
                </b-row>
                <!--是否征税 -->
                <b-row class="mt-24" v-show="ruleForm.gratuityEnable">
                    <b-col lg="12" md="12" sm="12" class="d-flex align-items-center">
                        <div class="w-184">{{ $t('isTax') }}</div>
                        <div class="d-flex">
                            <b-form-radio :disabled="isTaxDisabled" class="mr-20" v-model="ruleForm.isTax" :value="1">
                                <span class="font-weight-normal">{{ $t('taxApplicable') }}</span>
                            </b-form-radio>
                            <b-form-radio :disabled="isTaxDisabled" :value="2" v-model="ruleForm.isTax">
                                <span class="font-weight-normal">{{ $t('taxNotApplicable') }}</span>
                            </b-form-radio>
                        </div>
                    </b-col>
                </b-row>
                <b-row class="mt-24">
                    <b-col lg="12" md="12" sm="12">
                        <div class="d-flex align-items-center" v-if="ruleForm.gratuityEnable">
                            <div class="w-184 d-flex align-items-center">
                                <div>{{ $t('reportDisplayName') }}</div>
                                <div id="gratuityAlias-popover" class="popover-icon ml-8"></div>
                            </div>
                            <b-popover target="gratuityAlias-popover" triggers="hover" placement="top">
                                <!--展示名称仅用于报表统计-->
                                <span>{{ $t('gratuityAliasPopover') }}</span>
                            </b-popover>
                            <b-form-input class="w-200" maxlength="30" v-model="ruleForm.gratuityAlias"></b-form-input>
                        </div>
                        <SubmitButton :disabled="!ruleForm.gratuityEnable" :loading.sync="gratuityLoading" class="ml-0 mt-28" variant="primary" @click="saveGratuityFun">{{ $t('save') }}</SubmitButton>
                    </b-col>
                </b-row>
            </div>
        </validation-observer>

        <!-- 小费分配 -->
        <!-- <div class="default-card p-40 p-xs-28 mt-1">
            <LineTitle :title="$t('tipAllocation')"></LineTitle>
            <div class="d-flex align-items-center mt-20">
                <span class="mr-12">{{ $t('distributedTip') }}</span>
                <b-input-group style="width: 200px">
                    <b-form-input v-model="tipRatio" type="text" @input="handleInput(tipRatio, 'tipRatio')" />
                    <b-input-group-append is-text>%</b-input-group-append>
                </b-input-group>
            </div>
            <div class="tip-ratio-tips mb-28">
                {{ $t('tipRatioTips') }}
            </div>
            <b-button class="ml-0" variant="primary" @click="validTipRatio">{{ $t('save') }}</b-button>
        </div> -->

        <!-- 刷卡费率扣除 -->
        <div class="default-card p-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                            <LineTitle :title="$t('cardProcessingFee')"></LineTitle>
                            <b-form-checkbox class="ml-2" v-model="tipCardFeeEnable" name="check-button" switch inline @change="cardFeeSwitchChange"></b-form-checkbox>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <div class="d-flex align-items-center mt-20 mb-8">
                <span class="mr-12">{{ $t('cardSwipeRate') }}</span>
                <b-input-group style="width: 200px">
                    <b-form-input v-model="tipCardFeeRate" type="text" @input="handleInput(tipCardFeeRate, 'tipCardFeeRate')" />
                    <b-input-group-append is-text>%</b-input-group-append>
                </b-input-group>
                <SubmitButton class="ml-12" :loading.sync="cardFeeLoading" variant="primary" @click="cardFeeSave">{{ $t('save') }}</SubmitButton>
            </div>
            <small class="color666">{{ $t('cardProcessingFeeTips') }}</small>
        </div>
        <div class="default-card p-40 p-xs-28 mt-1">
            <b-row class="mb-20">
                <b-col lg="12" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <LineTitle :title="$t('tipPoolingManagement')"></LineTitle>
                        <div>
                            <b-button variant="primary" @click="$router.push({ name: 'change-tip-pool' })">+ {{ $t('createTipPool') }}</b-button>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <TipList></TipList>
        </div>
        <!-- 编辑小费 -->
        <TipModal ref="tipModal" :tipsDatas="tipsDatas" @confirm="tipModalConfirm"></TipModal>
    </div>
</template>
<script>
import { payment_tip, card_tip_setting, gratuity_setting, get_gratuity_setting, save_card_tip, save_gratuity } from '@/api/modules/pay';
import { validatorNum } from '@/utils/validators';
import { divide100 } from '@/utils/calculate.js';
import { mapState, mapActions } from 'vuex';
import TipModal from './components/TipModal.vue';
import TipList from './components/TipList.vue';
import { extend } from 'vee-validate';

export default {
    components: {
        TipModal,
        TipList
    },
    props: {
        orderTypeOptions: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        this.tipTableColumns = [
            { key: 'eatWay', label: this.$t('eatWay') },
            { key: 'tipOP', label: this.$t('tipOP') },
            { key: 'actions', label: this.$t('actions') }
        ];

        return {
            tipTable: [],
            tipEnable: true,
            tipPoolList: [],
            ruleForm: {
                cardTipEnable: false,
                gratuityEnable: false,
                cardTipPercent: '',
                gratuityNumber: '',
                gratuityPercent: '',
                //报表展示名称
                gratuityAlias: '',
                gratuityType: 1,
                //Gratuity计算规则 1-按税前金额计算 2-按税后金额计算
                calculationRules: 1,
                //是否需要征税
                isTax: 1
            },
            tipRatio: 0,
            calculateType: 1,
            modeOptions: [
                { text: this.$t('beforeTax'), value: 1, i18n: 'calculateTipsBasedOnBill' },
                { text: this.$t('afterTax'), value: 2, i18n: 'calculateTipsBasedOnTotalAmount' }
            ],
            tipsDatas: {},
            options: [
                { label: this.$t('useCount'), value: 1 },
                { label: this.$t('usePercent'), value: 0 }
            ],
            tipCardFeeEnable: false, //刷卡费扣除开关
            tipCardFeeRate: 0, //刷卡费扣除百分比
            tipPoolEnable: false, //小费池是否启用
            tipPoolConfiguredEnable: 0, //小费池是否配置过
            tipPoolDistributionType: null, //小费池分配类型 1:工时 2:固定比例 3:不二次分配
            tipRatioType: 1,
            tipPoolSetting: {
                tipRatioType: 1, //小费比例类型 1:收到的小费/服务费 2:员工的销售额 3:员工的含税销售额
                tipRatio: 0, //小费分出比例
                tipPoolDistributionType: 1, //小费池分配类型 1:工时 2:固定比例 3:不二次分配
                tipPoolDistributionEmployees: []
            }, //小费池下发数据
            employeeTipsList: [],
            //提交按钮的loading
            calculateLoading: false,
            cardTipLoading: false,
            gratuityLoading: false,
            cardFeeLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('pay', ['list']),
        isTaxDisabled() {
            return this.ruleForm.calculationRules === 2 && this.ruleForm.gratuityType === 0;
        }
    },
    watch: {
        list(newVal) {
            //orderTypeOptions接口返回并且list有值
            if (Object.keys(this.orderTypeOptions).length > 0 && newVal?.merchantId) {
                this.getSetting(newVal);
            }
        },
        orderTypeOptions: {
            handler(newVal) {
                //orderTypeOptions接口返回并且list有值
                if (Object.keys(newVal).length > 0 && this.list?.merchantId) {
                    this.getSetting(this.list);
                }
                // this.tipTable.forEach((item) => {
                //     item.eatWay = newVal[item.key] || item.eatWay;
                // });
            },
            deep: true
        }
    },
    created() {
        this.setDefineRule();
    },

    mounted() {
        this.getList({ merchantId: this.merchantDetail.merchantId });
        this.$bus.$on('getList', () => {
            this.getList({ merchantId: this.merchantDetail.merchantId });
        });
        // 获取card Tip和gratuity设置
        get_gratuity_setting({ merchantId: this.merchantDetail.merchantId }).then((data) => {
            //如果是等于1或者3，开关则开启
            data.gratuityEnable = [1, 3].includes(data.gratuityEnable);
            this.ruleForm = { ...data, cardTipEnable: Boolean(data.cardTipEnable) };
        });
    },
    beforeDestroy() {
        this.$bus.$off('getList');
    },
    methods: {
        ...mapActions('pay', ['getList']),
        setDefineRule() {
            // 定义正整数验证规则
            extend('positiveInteger', {
                validate: (value) => {
                    return /^[0-9]*[1-9][0-9]*$/.test(value);
                },
                message: () => {
                    return this.$t('positiveInteger');
                }
            });

            // 定义正数（可以有小数点）验证规则
            extend('positiveDigits', {
                validate: (value) => {
                    return /^\d+(\.\d{1,2})?$/.test(value);
                },
                message: () => {
                    return this.$t('validatorPostiveDigits');
                }
            });

            // 定义超过1000的验证规则
            extend('overNumber', {
                validate: (value) => {
                    return !(value > 1000);
                },
                message: () => {
                    return this.$t('overNumError');
                }
            });
        },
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
            const { tipVO } = newVal ? newVal : this.list;

            if (tipVO) {
                this.tipEnable = tipVO.tipEnable === 1;
                this.tipCardFeeEnable = tipVO.tipCardFeeEnable === 1;
                this.tipPoolEnable = tipVO.tipPoolEnable === 1;
                let {
                    dineInOption,
                    pickupOption,
                    deliveryOption,
                    calculateType,
                    tipCardFeeRate,
                    tipPoolConfiguredEnable,
                    tipPoolDistributionType,
                    tipRatioType,
                    tipRatio,
                    tipPoolDistributionEmployees
                } = tipVO;

                this.tipTable = [
                    {
                        key: 'dineInTip',
                        eatWay: this.orderTypeOptions.dineIn || this.$t('dine'),
                        tipOP: this.transformOptions(dineInOption)
                    },
                    {
                        key: 'deliveryTip',
                        eatWay: this.orderTypeOptions.delivery || this.$t('delivery'),
                        tipOP: this.transformOptions(deliveryOption)
                    },
                    {
                        key: 'pickupTip',
                        eatWay: (this.orderTypeOptions.pickup || this.$t('pickup')) + '/' + (this.orderTypeOptions.curbside || this.$t('carPickUp')),
                        tipOP: this.transformOptions(pickupOption)
                    }
                ];
                this.calculateType = calculateType;
                this.tipRatio = divide100(Number(tipRatio));
                this.tipCardFeeRate = tipCardFeeRate;
                this.tipPoolConfiguredEnable = tipPoolConfiguredEnable;
                this.tipPoolDistributionType = tipPoolDistributionType;
                this.tipRatioType = tipRatioType;
                this.employeeTipsList = JSON.parse(tipPoolDistributionEmployees);
                if (this.tipPoolConfiguredEnable) {
                    this.tipPoolSetting = {
                        tipRatioType,
                        tipRatio: divide100(Number(tipRatio)),
                        tipPoolDistributionType,
                        tipPoolDistributionEmployees: this.employeeTipsList
                    };
                } else {
                    this.tipPoolSetting = {
                        tipRatioType: 1, //小费比例类型 1:收到的小费/服务费 2:员工的销售额 3:员工的含税销售额
                        tipRatio: 0, //小费分出比例
                        tipPoolDistributionType: 1, //小费池分配类型 1:工时 2:固定比例 3:不二次分配
                        tipPoolDistributionEmployees: []
                    };
                }
            }
        },
        waitSwitchChange(type, val) {
            let data = {
                merchantId: this.merchantDetail.merchantId
            };
            if (type === 'tip') {
                data.tipEnable = val ? 1 : 0;
                payment_tip(data)
                    .then(() => {
                        this.$message.success();
                    })
                    .catch(() => {
                        this.tipEnable = !val;
                    });
            } else if (type === 'card tip') {
                data.isEnable = val ? 1 : 0;
                if (!val) {
                    this.$bus.$emit('confirmModal', {
                        visible: true,
                        content: this.$t('posSettingCloseTips'),
                        confirmCallback: ({ hideModal, showSubmitLoading }) => {
                            showSubmitLoading(true);
                            card_tip_setting(data)
                                .then(() => {
                                    showSubmitLoading(false);
                                    hideModal(false);
                                    this.$message.success();
                                })
                                .catch(() => {
                                    hideModal(false);
                                    showSubmitLoading(false);
                                    this.ruleForm['cardTipEnable'] = !val;
                                });
                        },
                        cancelCallback: () => {
                            this.ruleForm.cardTipEnable = !val;
                        }
                    });
                } else {
                    card_tip_setting(data)
                        .then(() => {
                            this.$message.success();
                        })
                        .catch(() => {
                            this.ruleForm['cardTipEnable'] = !val;
                        });
                }
            }
        },
        //服务费（小费）设置的开关
        gratuityWaitSwitchChange(val) {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                isEnable: val ? 1 : 0
            };
            gratuity_setting(params)
                .then(() => {
                    this.$message.success();
                })
                .catch(() => {
                    this.ruleForm.gratuityEnable = !val;
                });
        },
        //刷卡费率 开关
        cardFeeSwitchChange(val) {
            let params = {
                merchantId: this.merchantDetail.merchantId,
                tipCardFeeEnable: this.tipCardFeeEnable ? 1 : 0
            };
            if (!val) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: this.$t('posSettingCloseTips'),
                    confirmCallback: ({ hideModal, showSubmitLoading }) => {
                        showSubmitLoading(true);
                        payment_tip(params)
                            .then((res) => {
                                showSubmitLoading(false);
                                hideModal(false);
                                this.$message.success();
                            })
                            .catch((err) => {
                                hideModal(false);
                                showSubmitLoading(false);
                                this.tipCardFeeEnable = !val;
                            });
                    },
                    cancelCallback: () => {
                        this.tipCardFeeEnable = !val;
                    }
                });
            } else {
                payment_tip(params)
                    .then((res) => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.tipCardFeeEnable = !val;
                    });
            }
        },
        //刷卡费率  保存
        cardFeeSave({ showSubmitLoading }) {
            showSubmitLoading(true);
            payment_tip({ merchantId: this.merchantDetail.merchantId, tipCardFeeRate: this.tipCardFeeRate })
                .then((res) => {
                    this.$message.success();
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //小费
        tipModalConfirm({ hideModal, showSubmitLoading }, data) {
            showSubmitLoading(true);
            payment_tip(data)
                .then((res) => {
                    this.$message.success();
                })
                .finally(() => {
                    this.getList({ merchantId: this.merchantDetail.merchantId });
                    showSubmitLoading(false);
                    hideModal();
                });
        },
        saveCardTipFun({ showSubmitLoading }) {
            this.$refs.cardTipForm.validate().then((isValid) => {
                if (!isValid) {
                    return;
                }
                showSubmitLoading(true);
                save_card_tip({
                    merchantId: this.merchantDetail.merchantId,
                    percent: this.ruleForm.cardTipPercent
                })
                    .then(() => {
                        this.$message.success();
                    })
                    .finally(() => {
                        showSubmitLoading(false);
                    });
            });
        },
        saveGratuityFun({ showSubmitLoading }) {
            this.$refs.gratuityForm.validate().then((isValid) => {
                if (!isValid) {
                    return;
                }
                showSubmitLoading(true);
                let params = {
                    merchantId: this.merchantDetail.merchantId,
                    number: this.ruleForm.gratuityNumber,
                    percent: this.ruleForm.gratuityPercent,
                    gratuityAlias: this.ruleForm.gratuityAlias,
                    gratuityType: this.ruleForm.gratuityType,
                    calculationRules: this.ruleForm.calculationRules,
                    isTax: this.ruleForm.isTax
                };
                save_gratuity(params)
                    .then(() => {
                        this.$message.success();
                    })
                    .finally(() => {
                        showSubmitLoading(false);
                    });
            });
        },
        // 小费分配
        // validTipRatio() {
        //     payment_tip({
        //         merchantId: this.merchantDetail.merchantId,
        //         tipRatio: multiply100(Number(this.tipRatio)) || 0
        //     }).then(() => {
        //         this.$message.success();
        //     });
        // },
        // 保存小费计算类型
        saveCalculateType({ showSubmitLoading }) {
            showSubmitLoading(true);
            payment_tip({
                merchantId: this.merchantDetail.merchantId,
                calculateType: this.calculateType
            })
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.calculateType = this.calculateType == 1 ? 2 : 1;
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        handleInput(value, key) {
            if (value > 100) {
                setTimeout(() => {
                    this[key] = 100;
                }, 0);
                return;
            }
            validatorNum(this, key, 3);
        },
        calculationRulesFun(val) {
            //当选择【按税后金额计算】时，默认不征税， 征收消费税的按钮置灰；
            if (val === 2) {
                this.ruleForm.isTax = 2;
            }
        },
        gratuityTypeChangeFun(val) {
            //当选择按固定金额时, 小费计算规则默认按税后金额计算,征税不禁用
            if (val === 1) {
                this.ruleForm.calculationRules = 1;
            }
            this.calculationRulesFun(this.ruleForm.calculationRules);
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
}
.setting-box-content {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 5px;
}
.tip-ratio-tips {
    margin-top: 10px;
    padding: 10px;
    background: #ebedf0;
    color: #999999;
}
.not-set-box {
    padding: 20px;
    height: 280px;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #e6e6e6;
    border-radius: 4px;
    .tip-sharing {
        width: 625px;
        height: 270px;
    }
    .percentage {
        font-size: 18px;
        font-weight: 500;
        color: #ff8933;
    }
    .work-hour-left {
        flex: 1;
    }
    .work-hour-img {
        margin-left: 50px;
        width: 48%;
        height: 240px;
        background: #fafafa;
        border-radius: 4px;
    }
}
</style>
