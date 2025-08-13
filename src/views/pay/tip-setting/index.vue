<template>
    <div>
        <!-- 小费 -->
        <div class="default-card p-40 p-xs-28 mt-1">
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
                        <LineTitle :title="$t('gratuitySetting')"></LineTitle>
                    </b-col>
                </b-row>
                <div class="d-flex align-items-center my-28">
                    <div>{{ $t('ourStoreUses') }}：</div>
                    <v-select
                        v-model="ruleForm.gratuityEnable"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        :clearable="false"
                        :options="gratuityList"
                        :reduce="(option) => option.value"
                        @input="changeGratuity"
                        style="width: 260px"
                    />
                </div>
                <div class="setting-box">
                    <div class="setting-box-content" v-show="ruleForm.gratuityEnable != 0">
                        <div>{{ $t('gratuityInputBefore') }}</div>
                        <el-form-item style="margin: 0 10px" label="" prop="gratuityNumber">
                            <el-input style="width: 200px" v-model="ruleForm.gratuityNumber"></el-input>
                        </el-form-item>
                        <div>{{ $t('gratuityInputAfter') }}</div>
                        <el-select v-model="ruleForm.gratuityType">
                            <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"></el-option>
                        </el-select>
                        <el-form-item style="margin: 0 10px" label="" prop="gratuityPercent">
                            <el-input style="width: 200px" v-model="ruleForm.gratuityPercent">
                                <template v-if="ruleForm.gratuityType == 1" slot="prepend">$</template>
                                <template v-else slot="append">%</template>
                            </el-input>
                        </el-form-item>
                        <div v-show="ruleForm.gratuityEnable == 1">{{ $t('gratuitys') }}</div>
                        <div v-show="ruleForm.gratuityEnable == 3">Surcharge</div>
                    </div>
                    <div class="d-flex align-items-center mt-28" v-if="ruleForm.gratuityEnable == 1">
                        <div class="d-flex align-items-center">
                            <div>{{ $t('reportDisplayName') }}</div>
                            <div id="gratuityAlias-popover" class="popover-icon ml-8"></div>
                        </div>
                        <b-popover target="gratuityAlias-popover" triggers="hover" placement="top">
                            <!--展示名称仅用于报表统计-->
                            <span>{{ $t('gratuityAliasPopover') }}</span>
                        </b-popover>
                        <el-form-item style="margin: 0 10px" label="" prop="gratuityAlias">
                            <el-input style="width: 200px" v-model="ruleForm.gratuityAlias"></el-input>
                        </el-form-item>
                    </div>
                    <b-button :disabled="ruleForm.gratuityEnable == 0" class="ml-0 mt-28" variant="primary" @click="validGratuity">{{ $t('save') }}</b-button>
                </div>
            </div>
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
        </el-form>
        <!-- 刷卡费率扣除 -->
        <div class="default-card p-40 p-xs-28 mt-1">
            <b-row>
                <b-col lg="12" md="12" sm="12">
                    <div class="d-flex algin-items-center justify-content-between">
                        <div class="d-flex align-items-center">
                            <LineTitle :title="$t('cardProcessingFee')"></LineTitle>
                            <div id="cardProcessingFee-popover" class="popover-icon ml-8"></div>
                            <b-popover target="cardProcessingFee-popover" triggers="click" placement="top">
                                <!--刷卡收到的小费，需要扣除掉一定的刷卡费率-->
                                <span>{{ $t('cardProcessingFeeTips') }}</span>
                            </b-popover>
                            <b-form-checkbox class="ml-2" v-model="tipCardFeeEnable" name="check-button" switch inline @change="cardFeeSwitchChange"></b-form-checkbox>
                        </div>
                    </div>
                </b-col>
            </b-row>
            <div class="d-flex align-items-center mt-20 mb-20">
                <span class="mr-12">{{ $t('cardSwipeRate') }}</span>
                <b-input-group style="width: 200px">
                    <b-form-input v-model="tipCardFeeRate" type="text" @input="handleInput(tipCardFeeRate, 'tipCardFeeRate')" />
                    <b-input-group-append is-text>%</b-input-group-append>
                </b-input-group>
            </div>
            <b-button variant="primary" @click="cardFeeSave">{{ $t('save') }}</b-button>
        </div>
        <!-- 小费共享管理 -->
        <div class="default-card p-40 p-xs-28 mt-1 w-100">
            <div class="d-flex algin-items-center justify-content-between">
                <div class="d-flex align-items-center">
                    <LineTitle :title="$t('tipPoolingManagement')"></LineTitle>

                    <el-popover trigger="click" placement="right">
                        <img class="tip-sharing" src="@/assets/image/svg/tip-sharing.svg" />

                        <div class="popover-icon ml-8" style="margin-top: 2px" slot="reference"></div>
                    </el-popover>
                </div>
            </div>
            <div class="d-flex mt-20">
                <div class="color333 font-weight-bolder font-medium-1 fs-14">{{ $t('enableTipPooling') }}</div>
                <b-form-checkbox class="ml-2" v-model="tipPoolEnable" name="check-button" switch inline @change="tipPoolSwitchChange"></b-form-checkbox>
            </div>
            <div class="not-set-box mt-20 fs-14">
                <!-- 未设置 -->
                <div v-if="!tipPoolConfiguredEnable">
                    <span class="color695AFF" style="cursor: pointer" @click="setTipPool">{{ $t('setItNow') }}</span>
                </div>
                <!-- 按工时分配 -->
                <div v-else-if="tipPoolConfiguredEnable && tipPoolDistributionType == 1" class="d-flex justify-content-between w-100">
                    <div class="work-hour-left">
                        <div class="d-flex justify-content-between">
                            <div>
                                <span class="percentage">{{ tipRatio }}%</span>
                                <span class="ml-8">{{ langReplace($t('intoPool'), setTipType(tipPoolSetting.tipRatioType)) }}</span>
                            </div>
                            <span class="color695AFF" style="cursor: pointer" @click="setTipPool">{{ $t('edit') }}</span>
                        </div>
                        <div class="mt-20 fw-600 color333">{{ $t('basedWorkingHours') }}</div>
                        <div class="mt-10">{{ $t('allocationFormula') }}</div>
                    </div>
                    <img class="work-hour-img" src="@/assets/image/svg/allocation-example.svg" alt="" />
                </div>
                <!-- 按固定比例分配 -->
                <div v-else-if="tipPoolConfiguredEnable && tipPoolDistributionType == 2" class="w-100">
                    <div class="d-flex justify-content-between">
                        <div>
                            <span class="percentage">{{ tipRatio }}%</span>
                            <span class="ml-8">{{ langReplace($t('intoPool'), setTipType(tipPoolSetting.tipRatioType)) }}</span>
                        </div>
                        <span class="color695AFF" style="cursor: pointer" @click="setTipPool">{{ $t('edit') }}</span>
                    </div>
                    <div class="d-flex justify-content-center">
                        <Echarts :data="employeeTipsList" />
                    </div>
                </div>
                <!-- 不进行二次分配 -->
                <div v-else-if="tipPoolConfiguredEnable && tipPoolDistributionType == 3" class="w-100 h-100">
                    <div class="d-flex justify-content-between">
                        <div>
                            <span class="percentage">{{ tipRatio }}%</span>
                            <span class="ml-8">{{ langReplace($t('intoPool'), setTipType(tipPoolSetting.tipRatioType)) }}</span>
                        </div>
                        <span class="color695AFF" style="cursor: pointer" @click="setTipPool">{{ $t('edit') }}</span>
                    </div>
                    <div class="mt-20">
                        {{ $t('justTipOut') }}
                    </div>
                </div>
            </div>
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
import Echarts from './components/echarts.vue';

export default {
    components: {
        TipModal,
        Echarts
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

        return {
            packageData: null,
            // // 密码验证成功后返回的code
            // verifyCode: '',
            password: '',
            tipTable: [],
            tipEnable: true,
            ruleForm: {
                cardTipEnable: false,
                gratuityEnable: 0,
                cardTipPercent: '',
                gratuityNumber: '',
                gratuityPercent: '',
                //报表展示名称
                gratuityAlias: '',
                gratuityType: 1
            },
            oldGratuityEnable: 0,
            gratuityList: [
                { label: 'Gratuity', value: 1 },
                { label: 'Gratutiy (taxable)', value: 3 },
                { label: 'None', value: 0 }
            ],
            tipRatio: 0,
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
                    { pattern: /^\d+(\.\d{1,2})?$/, message: this.$t('validatorPostiveDigits'), trigger: 'blur' },
                    { validator: overNumber, trigger: 'blur' }
                ],
                gratuityAlias: [{ validator: gratuityAliasCheck, trigger: ['blur', 'change'] }]
            },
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
            employeeTipsList: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('pay', ['list'])
    },
    watch: {
        list(newVal) {
            this.getSetting(newVal);
        },
        'ruleForm.gratuityEnable'(newVal, oldVal) {
            this.oldGratuityEnable = oldVal;
        }
    },
    mounted() {
        this.getList({ merchantId: this.merchantDetail.merchantId });
        this.$bus.$on('getList', () => {
            this.getList({ merchantId: this.merchantDetail.merchantId });
        });
        // 获取card Tip和gratuity设置
        get_gratuity_setting({ merchantId: this.merchantDetail.merchantId }).then((data) => {
            this.ruleForm = { ...data, cardTipEnable: Boolean(data.cardTipEnable) };
        });
    },
    beforeDestroy() {
        this.$bus.$off('getList');
    },
    methods: {
        ...mapActions('pay', ['getList']),
        //打开设置小费池
        setTipPool() {
            // this.$refs.setTipPoolModal.visible = true;
            this.$router.push({ path: '/tip-pool' });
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
        posSettingFun(enable, data, val) {
            if (enable == 'cardTipEnable') {
                card_tip_setting(data)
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
                merchantId: this.merchantDetail.merchantId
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
                default:
            }
        },
        //刷卡费率 开关
        cardFeeSwitchChange(val) {
            if (!val) {
                this.$confirm(this.$t('posSettingCloseTips'), this.$t('tips'), {
                    confirmButtonText: this.$t('sure'),
                    cancelButtonText: this.$t('cancel'),
                    type: 'warning'
                })
                    .then(() => {
                        payment_tip({ merchantId: this.merchantDetail.merchantId, tipCardFeeEnable: this.tipCardFeeEnable ? 1 : 0 })
                            .then((res) => {
                                this.$message.success();
                            })
                            .catch((err) => {
                                this.tipCardFeeEnable = !val;
                            });
                    })
                    .catch(() => {
                        this.tipCardFeeEnable = !val;
                    });
            } else {
                payment_tip({ merchantId: this.merchantDetail.merchantId, tipCardFeeEnable: this.tipCardFeeEnable ? 1 : 0 })
                    .then((res) => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.tipCardFeeEnable = !val;
                    });
            }
        },
        //刷卡费率  保存
        cardFeeSave() {
            payment_tip({ merchantId: this.merchantDetail.merchantId, tipCardFeeRate: this.tipCardFeeRate }).then((res) => {
                this.$message.success();
            });
        },
        //启用小费池 开关
        tipPoolSwitchChange(val) {
            if (!val) {
                this.$confirm(this.$t('posSettingCloseTips'), this.$t('tips'), {
                    confirmButtonText: this.$t('sure'),
                    cancelButtonText: this.$t('cancel'),
                    type: 'warning'
                })
                    .then(() => {
                        payment_tip({ merchantId: this.merchantDetail.merchantId, tipPoolEnable: this.tipPoolEnable ? 1 : 0 })
                            .then((res) => {
                                this.$message.success();
                            })
                            .catch((err) => {
                                this.tipPoolEnable = !val;
                            });
                    })
                    .catch(() => {
                        this.tipPoolEnable = !val;
                    });
            } else {
                payment_tip({ merchantId: this.merchantDetail.merchantId, tipPoolEnable: this.tipPoolEnable ? 1 : 0 })
                    .then((res) => {
                        this.$message.success();
                    })
                    .catch((err) => {
                        this.tipPoolEnable = !val;
                    });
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
                    this.getList({ merchantId: this.merchantDetail.merchantId });
                    showSubmitLoading(false);
                    hideModal();
                });
        },

        validCardTip() {
            this.$refs['ruleForm'].validateField('cardTipPercent', (valid) => {
                if (!valid) {
                    save_card_tip({
                        merchantId: this.merchantDetail.merchantId,
                        percent: this.ruleForm.cardTipPercent
                    }).then((res) => {
                        this.$message.success();
                    });
                }
            });
        },
        async changeGratuity() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                isEnable: this.ruleForm.gratuityEnable
            };
            await gratuity_setting(params)
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.ruleForm.gratuityEnable = this.oldGratuityEnable;
                });
            // if (this.ruleForm.gratuityEnable == 3) {
            //     this.ruleForm.gratuityAlias = ''
            // }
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
                    merchantId: this.merchantDetail.merchantId,
                    number: this.ruleForm.gratuityNumber,
                    percent: this.ruleForm.gratuityPercent,
                    gratuityAlias: this.ruleForm.gratuityAlias,
                    gratuityType: this.ruleForm.gratuityType
                }).then(() => {
                    this.$message.success();
                });
            }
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
        saveCalculateType() {
            payment_tip({
                merchantId: this.merchantDetail.merchantId,
                calculateType: this.calculateType
            })
                .then((res) => {
                    this.$message.success();
                })
                .catch((err) => {
                    this.calculateType = this.calculateType == 1 ? 2 : 1;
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
        //小费类型
        setTipType(tipRatioType) {
            switch (tipRatioType) {
                case 1:
                    return this.$t('tipsGratuity');
                    break;
                case 2:
                    return this.$t('netSales_2');
                    break;
                case 3:
                    return this.$t('grandTotal');
                    break;
            }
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
