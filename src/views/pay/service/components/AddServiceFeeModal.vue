<template>
    <Modal :title="id ? $t('editServiceCharge') : $t('addServiceCharge')" v-model="visible" :confirm-text="$t('save')" :cancel-text="$t('closeBtn')" @confirm="submitFun" @cancel="visible = false">
        <validation-observer ref="addForm" v-loading="editLoad">
            <b-form class="mt-1">
                <b-row>
                    <!-- 服务费名称 -->
                    <b-col cols="12">
                        <validation-provider #default="{ errors }" :name="$t('serviceFeeName')" vid="serviceFeeName" rules="required">
                            <b-form-group class="form-group-required" :label="$t('serviceFeeName')" label-for="serviceFeeName" label-cols-md="3">
                                <b-form-input maxlength="50" id="serviceFeeName" v-model="form.serviceFeeName" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('serviceFeeName')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!-- 服务费类型 -->
                    <b-col cols="12">
                        <validation-provider #default="{ errors }" :name="$t('feeType')" vid="feeType" rules="required">
                            <b-form-group class="form-group-required" :label="$t('feeType')" label-for="feeType" label-cols-md="3">
                                <div class="d-flex" id="feeType">
                                    <b-form-radio v-model="form.feeType" :value="1">
                                        {{ $t('fixedPercent') }}
                                    </b-form-radio>
                                    <b-form-radio v-model="form.feeType" style="margin-left: 20px" :value="2">
                                        {{ $t('fixedAmount') }}
                                    </b-form-radio>
                                </div>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!-- 收费比例 -->
                    <b-col cols="12">
                        <!-- 固定比例 -->
                        <validation-provider #default="{ errors }" :name="$t('payFeePercent')" vid="payFeePercent" rules="required|threedigits|between:0.001,100" v-if="form.feeType == 1">
                            <b-form-group class="form-group-required feeRatio" :label="$t('payFeePercent')" label-for="payFeePercent" label-cols-md="3">
                                <b-input-group id="payFeePercent" style="width: 300px">
                                    <b-form-input v-model="form.feeRatio" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('payFeePercent')" />
                                    <b-input-group-append is-text>%</b-input-group-append>
                                </b-input-group>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                        <!-- 固定金额 -->
                        <validation-provider #default="{ errors }" :name="$t('reportAmount')" vid="reportAmount" rules="required|postivedigits|between:0,999999.99" v-if="form.feeType == 2">
                            <b-form-group class="form-group-required feeRatio" :label="$t('reportAmount')" label-for="reportAmount" label-cols-md="3">
                                <b-input-group id="reportAmount" style="width: 300px">
                                    <b-input-group-prepend is-text>$</b-input-group-prepend>
                                    <b-form-input style="width: 200px" v-model="form.feeAmount" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('reportAmount')" />
                                </b-input-group>
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!-- 最低顾客人数 -->
                    <b-col cols="12">
                        <validation-provider #default="{ errors }" :name="$t('minCustomNum')" vid="minCustomNum" rules="postiveinteger|between:0,1000">
                            <b-form-group class="ml-8" :label="$t('minCustomNum')" label-for="minCustomNum" label-cols-md="3" :description="$t('minCustomNumTips')">
                                <b-form-input id="minCustomNum" v-model="form.minCustomersNum" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('minCustomNum')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!-- 最低消费金额 -->
                    <b-col cols="12">
                        <validation-provider #default="{ errors }" :name="$t('minPayFeeAmount')" vid="minPayFeeAmount" rules="postivedigits|between:0,999999">
                            <b-form-group class="ml-8" :label="$t('minPayFeeAmount')" label-for="minPayFeeAmount" label-cols-md="3" :description="$t('minPayFeeAmountTips')">
                                <b-form-input id="minPayFeeAmount" v-model="form.minAmount" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('minPayFeeAmount')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <div class="line mb-12"></div>
                    <!-- 是否征税 -->
                    <b-col cols="12">
                        <b-form-group class="ml-8" :label="$t('isTax')" label-cols-md="3">
                            <template #label>
                                <div class="d-flex align-items-center" @click.stop.prevent>
                                    <span class="font-small-4">{{ $t('isTax') }}</span>
                                    <div id="isTax-tip" class="popover-icon ml-8"></div>
                                </div>
                            </template>
                            <b-form-checkbox id="isTax" v-model="form.isTax" name="isTax" switch inline :value="1" :unchecked-value="0" />
                            <span style="color: #999">{{ $t('isTaxTips') }}</span>
                        </b-form-group>
                    </b-col>
                    <b-popover target="isTax-tip" triggers="hover" placement="top" custom-class="service-fee-popover">
                        <div>{{ $t('opfTaxRecommendation') }}</div>
                    </b-popover>
                    <!-- 选择税率 -->
                    <b-col cols="12" v-show="form.isTax">
                        <b-form-group class="ml-8" :label="$t('chooseTax')" label-for="chooseTax" label-cols-md="3">
                            <p-select id="chooseTax" class="w-full" v-model="form.taxInfo" multiple :placeholder="$t('selectPlease')">
                                <p-option v-for="item in taxOptions" :key="item.taxId" :label="item.taxName" :value="String(item.taxId)"></p-option>
                            </p-select>
                        </b-form-group>
                    </b-col>
                    <!-- 是否分配给员工？ -->
                    <b-col cols="12">
                        <b-form-group class="ml-8" :label="$t('giveEmployeeOrNot')" label-for="giveEmployeeOrNot" label-cols-md="3">
                            <div class="d-flex" id="giveEmployeeOrNot">
                                <b-form-radio v-model="form.isDistribution" :value="1">
                                    {{ $t('giveEmployeeYes') }}
                                </b-form-radio>
                                <b-form-radio v-model="form.isDistribution" style="margin-left: 20px" :value="0">
                                    {{ $t('giveEmployeeNot') }}
                                </b-form-radio>
                            </div>
                        </b-form-group>
                    </b-col>
                    <!-- 线 -->
                    <div class="line mb-12"></div>
                    <!-- 计算规则 -->
                    <b-col cols="12" v-show="form.feeType == 1">
                        <b-form-group class="ml-8" :label="$t('calculateRule')" label-for="calculateRule" label-cols-md="3">
                            <div class="d-flex" id="calculateRule">
                                <b-form-radio v-model="form.calculationRule" :value="1">
                                    {{ $t('discountBeforeCalc') }}
                                </b-form-radio>
                                <b-form-radio v-model="form.calculationRule" style="margin-left: 20px" :value="2">
                                    {{ $t('discountAfterCalc') }}
                                </b-form-radio>
                            </div>
                        </b-form-group>
                    </b-col>
                    <!-- 订单渠道 -->
                    <b-col cols="12">
                        <b-form-group class="ml-8" :label="$t('orderChannel')" label-for="orderChannel" label-cols-md="3">
                            <b-form-checkbox-group id="orderChannel" v-model="form.orderChannel" @change="selectedOrderChannel">
                                <b-form-checkbox value="2">Pos</b-form-checkbox>
                                <b-form-checkbox value="1">Online</b-form-checkbox>
                                <b-form-checkbox value="3">Kiosk</b-form-checkbox>
                            </b-form-checkbox-group>
                        </b-form-group>
                    </b-col>
                    <!-- 就餐方式 -->
                    <b-col cols="12" v-show="orderTypeList.length">
                        <b-form-group class="ml-8" :label="$t('orderType')" label-for="orderType" label-cols-md="3">
                            <b-form-checkbox-group id="orderType" v-model="form.orderType">
                                <b-form-checkbox v-for="item in orderTypeList" :value="item.id" :key="item.id">{{ item.label }}</b-form-checkbox>
                            </b-form-checkbox-group>
                        </b-form-group>
                    </b-col>
                </b-row>
            </b-form>
        </validation-observer>
    </Modal>
</template>
<script>
import { mapState } from 'vuex';
import { payment_tax_get, add_service_set, get_service_set, edit_service_set } from '@/api/modules/pay';
import { multiplyNums, divideNums } from '@/utils/calculate';
import i18n from '@/libs/i18n';
export default {
    props: {
        id: {
            type: Number,
            default: null
        },
        orderTypeOptions: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            visible: false,
            taxOptions: [],
            editLoad: false,
            orderTypeList: [],
            form: {
                serviceFeeName: '',
                feeType: 1,
                feeRatio: '',
                minCustomersNum: '',
                minAmount: '',
                isTax: 0,
                taxInfo: [],
                isDistribution: 0,
                calculationRule: 1,
                orderChannel: ['1', '2', '3'],
                orderType: ['1', '12', '3', '4']
            }
        };
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.getTax();
                this.orderTypeList = [
                    {
                        id: '1',
                        label: this.orderTypeOptions.dineIn || this.$t('dine')
                    },
                    {
                        id: '12',
                        label: this.orderTypeOptions.walkIn || this.$t('walkIn')
                    },
                    {
                        id: '3',
                        label: this.orderTypeOptions.pickup || this.$t('pickup')
                    },
                    {
                        id: '4',
                        label: this.orderTypeOptions.curbside || this.$t('carPickUp')
                    },
                    {
                        id: '2',
                        label: this.orderTypeOptions.delivery || this.$t('delivery')
                    }
                ];
                if (this.id) {
                    // 编辑
                    this.editLoad = true;
                    get_service_set({ id: this.id })
                        .then((data) => {
                            this.form = {
                                ...data,
                                minCustomersNum: !data.minCustomersNum ? '' : data.minCustomersNum,
                                minAmount: data.minAmount ? divideNums(Number(data.minAmount), 100) : '',
                                feeRatio: data.feeType == 1 ? divideNums(Number(data.feeRatio), 1000) : '',
                                feeAmount: data.feeType == 2 ? divideNums(Number(data.feeAmount), 100) : '',
                                calculationRule: data.calculationRule ? data.calculationRule : 1
                            };
                            // 刷新channel
                            this.selectedOrderChannel(data.orderChannel, true);
                        })
                        .finally(() => {
                            this.editLoad = false;
                        });
                } else {
                    // 新增
                    this.form = {
                        serviceFeeName: '',
                        feeType: 1,
                        feeRatio: '',
                        minCustomersNum: '',
                        minAmount: '',
                        isTax: 0,
                        taxInfo: [],
                        isDistribution: 0,
                        calculationRule: 1,
                        orderChannel: ['1', '2', '3'],
                        orderType: ['1', '12', '3', '4']
                    };
                }
            }
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        getTax() {
            let params = {
                merchantId: this.merchantDetail.merchantId,
                isAll: true
            };
            payment_tax_get(params).then((res) => {
                this.taxOptions = res.taxListMap[2].filter((it) => it.taxEnable && !it.isTaxExempt);
            });
        },
        getOrderTypeList(id) {
            return {
                // online
                1: [
                    {
                        id: '3',
                        label: this.orderTypeOptions.pickup || this.$t('pickup')
                    },
                    {
                        id: '4',
                        label: this.orderTypeOptions.curbside || this.$t('carPickUp')
                    },
                    {
                        id: '2',
                        label: this.orderTypeOptions.delivery || this.$t('delivery')
                    }
                ],
                2: [
                    // pos
                    {
                        id: '1',
                        label: this.orderTypeOptions.dineIn || this.$t('dine')
                    },
                    {
                        id: '12',
                        label: this.orderTypeOptions.walkIn || this.$t('walkIn')
                    },
                    {
                        id: '3',
                        label: this.orderTypeOptions.pickup || this.$t('pickup')
                    },
                    {
                        id: '2',
                        label: this.orderTypeOptions.delivery || this.$t('delivery')
                    }
                ],
                3: [
                    // kiosk
                    {
                        id: '1',
                        label: this.orderTypeOptions.dineIn || this.$t('dine')
                    },
                    {
                        id: '12',
                        label: this.orderTypeOptions.walkIn || this.$t('walkIn')
                    }
                ]
            }[id];
        },
        selectedOrderChannel(val, edit) {
            let list = [];
            val.map((id) => {
                list = [...list, ...this.getOrderTypeList(id)];
            });
            // 去重
            this.orderTypeList = Array.from(new Map(list.map((item) => [item.id, item])).values());
            // 指定排序顺序
            const order = ['1', '12', '3', '4', '2'];
            this.orderTypeList = this.orderTypeList.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
            // 默认选择除外卖之外的值
            if (!edit) {
                this.form.orderType = this.orderTypeList.filter((item) => item.id != '2').map((item) => item.id);
            }
        },
        submitFun({ hideModal, showSubmitLoading }) {
            if (this.editLoad) {
                return;
            }
            this.$refs.addForm.validate().then(async (success) => {
                if (success) {
                    showSubmitLoading(true);
                    const params = {
                        merchantId: this.merchantDetail.merchantId,
                        ...this.form,
                        feeRatio: this.form.feeType == 1 ? multiplyNums(Number(this.form.feeRatio), 1000) : '',
                        feeAmount: this.form.feeType == 2 ? multiplyNums(Number(this.form.feeAmount), 100) : '',
                        calculationRule: this.form.feeType == 1 ? this.form.calculationRule : 1,
                        minAmount: !this.form.minAmount ? 0 : multiplyNums(Number(this.form.minAmount), 100),
                        minCustomersNum: !this.form.minCustomersNum ? 0 : this.form.minCustomersNum,
                        serviceId: this.id,
                        taxInfo: this.form.isTax ? this.form.taxInfo : []
                    };
                    const Joggle = this.id ? edit_service_set(params) : add_service_set(params);
                    Joggle.then((res) => {
                        this.$message.success();
                        this.visible = false;
                        this.$emit('confirmData');
                    }).finally(() => {
                        showSubmitLoading(false);
                    });
                }
            });
        }
    }
};
</script>
<style lang="scss" scoped>
::v-deep .form-row {
    align-items: center;
}
.service-fee-popover {
    border-radius: 4px;
    overflow: hidden;
    border: 0 !important;
}
</style>
