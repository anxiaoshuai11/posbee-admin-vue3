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
                        <el-select v-model="ruleForm.gratuityType">
                            <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value"></el-option>
                        </el-select>
                        <el-form-item style="margin: 0 10px" label="" prop="gratuityPercent">
                            <el-input :disabled="!ruleForm.gratuityEnable" style="width: 200px" v-model="ruleForm.gratuityPercent">
                                <template v-if="ruleForm.gratuityType == 1" slot="prepend">$</template>
                                <template v-else slot="append">%</template>
                            </el-input>
                        </el-form-item>
                        <div>{{ $t('gratuity') }}</div>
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
            <!-- 小费分配 -->
            <div class="default-card p-40 p-xs-28 mt-1">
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
            </div>
        </el-form>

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
    </div>
</template>
<script>
import { payment_transaction_name, payment_packfee, payment_tip, payment_tax, card_tip_setting, gratuity_setting, get_gratuity_setting, save_card_tip, save_gratuity } from '@/api/modules/pay';
import { validatorNum } from '@/utils/validators';
import { divide100, multiply100 } from '@/utils/calculate.js';
import { mapState, mapActions } from 'vuex';
import TaxPopup from './components/TaxPopup.vue';
import TipModal from './components/TipModal.vue';
import TaxTable from '@/views/pay/tax-others/components/TaxTable.vue';

export default {
    components: {
        TaxPopup,
        TipModal,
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
            tipEnable: true,
            ruleForm: {
                cardTipEnable: false,
                gratuityEnable: false,
                cardTipPercent: '',
                gratuityNumber: '',
                gratuityPercent: '',
                //报表展示名称
                gratuityAlias: '',
                gratuityType: 1
            },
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
            packFeeStatus: [' ', '-', this.$t('beforeDiscount'), this.$t('afterDiscount')],
            calculateType: 1,
            modeOptions: [
                { text: this.$t('beforeTax'), value: 1, i18n: 'calculateTipsBasedOnBill' },
                { text: this.$t('afterTax'), value: 2, i18n: 'calculateTipsBasedOnTotalAmount' }
            ],
            tipsDatas: {},
            options: [
                { label: this.$t('useCount'), value: 1 },
                { label: this.$t('usePercent'), value: 0 }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('pay', ['list']),
        ...mapState('taxList', ['actionPopup'])
    },
    watch: {
        list(newVal) {
            this.getSetting(newVal);
        }
    },
    mounted() {
        this.getList({ merchantId: this.merchantDetail.merchantId });
        this.$bus.$on('getList', () => {
            this.getList({ merchantId: this.merchantDetail.merchantId });
        });
        // 获取card Tip和gratuity设置
        get_gratuity_setting({ merchantId: this.merchantDetail.merchantId }).then((data) => {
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

                let { dineInOption, pickupOption, deliveryOption, calculateType, tipRatio } = tipVO;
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
                this.tipRatio = divide100(tipRatio).toString();
            }
        },
        // 税名称 - 保存
        taxNameSave() {
            let data = {
                merchantId: this.merchantDetail.merchantId,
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
        validTipRatio() {
            payment_tip({
                merchantId: this.merchantDetail.merchantId,
                tipRatio: multiply100(Number(this.tipRatio)) || 0
            }).then(() => {
                this.$message.success();
            });
        },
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
            validatorNum(this, key);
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
</style>
