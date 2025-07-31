<template>
    <div>
        <div class="w-100">
            <div class="subWrp d-flex align-items-center">
                <div class="cursor-pointer" @click="close">
                    <svg width="30" height="30" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M25 10L15 20L25 30" stroke="#333333" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </div>
                <div class="title">{{ $t('setTipRule') }}</div>
            </div>
        </div>
        <div class="bg-ffffff p-20 mt-10">
            <!-- step1 -->
            <div class="mb-32">
                <div class="mb-24 fs-18 fw-600">{{ $t('ruleStep1') }}</div>
                <div class="d-flex align-items-center pl-32">
                    <b-input-group style="width: 200px">
                        <b-form-input v-model="tipPoolData.tipRatio" type="text" @input="handleInput(tipPoolData, 'tipRatio')" />
                        <b-input-group-append is-text>%</b-input-group-append>
                    </b-input-group>
                    <v-select
                        class="ml-12"
                        v-model="tipPoolData.tipRatioType"
                        :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                        :clearable="false"
                        :options="checkboxOptions"
                        :reduce="(option) => option.id"
                        style="width: 260px"
                    />
                    <span class="ml-12">{{ $t('intoTipPool') }}</span>
                </div>
            </div>
            <!-- step2 -->
            <div class="mb-32">
                <div class="mb-24 fs-18 fw-600">{{ $t('ruleStep2') }}</div>
                <div class="pl-32">
                    <b-form-radio-group id="user-status-options" v-model="tipPoolData.tipPoolDistributionType" stacked>
                        <b-form-radio class="mb-12" v-for="option in radioOptions" :key="option.id" :value="option.id">
                            <span>{{ option.label }}</span>
                            <span class="ml-8 color999 fs-12" v-if="option.remark">{{ option.remark }}</span>
                        </b-form-radio>
                    </b-form-radio-group>
                </div>
            </div>
            <!-- step3 -->
            <div class="mb-32" v-if="tipPoolData.tipPoolDistributionType != 3">
                <div class="mb-24 fs-18 fw-600">{{ $t('ruleStep3') }}</div>
                <div class="pl-32">
                    <b-button variant="primary" @click="openSelectEmployee">{{ $t('selectEmployee') }}</b-button>
                    <!-- 按工时分配选择员工 -->
                    <vue-perfect-scrollbar v-if="tipPoolData.tipPoolDistributionType == 1" class="scroll mt-20">
                        <el-tag class="mr-1 mb-1" style="color: #4f4f4f" v-for="(item, index) in userList" :key="item.operatorId" closable effect="plain" @close="removeFun(index)">
                            {{ item.operatorName }}
                        </el-tag>
                    </vue-perfect-scrollbar>
                    <!-- 按比例分配选择员工 -->
                    <p-table v-if="tipPoolData.tipPoolDistributionType == 2" class="mt-20" :data="userList" border style="width: 100%">
                        <p-table-column prop="operatorName" :label="$t('employee')" width="180"></p-table-column>
                        <p-table-column prop="ratio" :label="$t('percentage')">
                            <template slot-scope="{ row }">
                                <b-input-group class="ml-12" style="width: 200px">
                                    <b-form-input v-model="row.ratio" type="text" @input="handleInput(row, 'ratio')" />
                                    <b-input-group-append is-text>%</b-input-group-append>
                                </b-input-group>
                            </template>
                        </p-table-column>
                        <p-table-column :label="$t('actions')">
                            <template slot-scope="{ row, $index }">
                                <SubmitButton :text="$t('remove')" @click="removeFun($index)" />
                            </template>
                        </p-table-column>
                    </p-table>
                    <div v-if="tipPoolData.tipPoolDistributionType == 2" class="mt-10" style="color: red">{{ $t('totalProportion') }}：{{ totalRatio }}%</div>
                </div>
            </div>
            <div class="footer">
                <!--关闭-->
                <b-button class="resetBtn ws-noWrp cancel-btn mr-20" variant="outline-primary" @click="close">{{ $t('closeBtn') }}</b-button>
                <SubmitButton :loading="submitLoading" :text="$t('save')" @click="confirm" />
            </div>
            <SelectEmployeeModal ref="selectEmployeeModal" :roleList="roleList" :initData="userList" @submit="updataUserList" />
        </div>
    </div>
</template>
<script>
import { get_role_list } from '@/api/modules/employee';
import { payment_tip } from '@/api/modules/pay';
import SelectEmployeeModal from './selectEmployeeModal.vue';
import { validatorNum } from '@/utils/validators';
import { multiply100, divide100 } from '@/utils/calculate.js';
import { mapState, mapActions } from 'vuex';
export default {
    components: {
        SelectEmployeeModal
    },
    data() {
        return {
            tipPoolData: {
                tipRatioType: 1, //小费比例类型 1:收到的小费/服务费 2:员工的销售额 3:员工的含税销售额
                tipRatio: 0, //小费分出比例
                tipPoolDistributionType: 1, //小费池分配类型 1:工时 2:固定比例 3:不二次分配
                tipPoolDistributionEmployees: []
            },
            checkboxOptions: [
                { id: 1, label: this.$t('tipsGratuity') },
                { id: 2, label: this.$t('netSales_2') },
                { id: 3, label: this.$t('grandTotal') }
            ],
            radioOptions: [
                { id: 1, label: this.$t('payForWork'), remark: this.$t('getTipFormula') },
                { id: 2, label: this.$t('fixedSharing') },
                { id: 3, label: this.$t('noTipSharing') }
            ],
            userList: [],
            roleList: [],
            submitLoading: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('pay', ['list']),
        totalRatio() {
            return this.userList.reduce((sum, item) => sum + Number(item.ratio || 0), 0);
        }
    },
    watch: {
        list(newVal) {
            this.getSetting(newVal);
        }
    },
    mounted() {
        this.getList({ merchantId: this.merchantDetail.merchantId });
        this.getRoleList();
    },
    methods: {
        ...mapActions('pay', ['getList']),
        //获取页面数据
        getSetting(newVal) {
            const { tipVO } = newVal ? newVal : this.list;

            if (tipVO) {
                let { tipPoolConfiguredEnable, tipPoolDistributionType, tipRatioType, tipRatio, tipPoolDistributionEmployees } = tipVO;
                if (tipPoolConfiguredEnable) {
                    this.tipPoolData = {
                        tipRatioType,
                        tipRatio: Number(divide100(tipRatio)),
                        tipPoolDistributionType,
                        tipPoolDistributionEmployees: JSON.parse(tipPoolDistributionEmployees)
                    };
                    this.userList = this.tipPoolData.tipPoolDistributionEmployees.map((item) => {
                        return {
                            ratio: 0,
                            ...item
                        };
                    });
                }
            }
        },
        //获取角色列表
        async getRoleList() {
            const params = {
                merchantId: this.merchantDetail.merchantId,
                showOwner: 1
            };
            const res = await get_role_list(params);
            this.roleList = res;
        },
        confirm() {
            //固定比例分配，检查比例总和是否为100
            if (this.tipPoolData.tipPoolDistributionType == 2 && this.userList.length) {
                // const totalRatio = this.userList.reduce((sum, item) => sum + Number(item.ratio || 0), 0);
                if (this.totalRatio != 100) {
                    this.$message.error(this.$t('sumMust100'));
                    return;
                }
            }
            const data = {
                merchantId: this.merchantDetail.merchantId,
                ...this.tipPoolData,
                tipRatio: multiply100(Number(this.tipPoolData.tipRatio)),
                tipPoolDistributionEmployees: JSON.stringify(this.userList)
            };
            this.submitLoading = true;
            payment_tip(data)
                .then((res) => {
                    this.$message.success();
                    // this.getList({ merchantId: this.merchantDetail.merchantId });
                    this.close();
                })
                .finally(() => {
                    this.submitLoading = false;
                });
        },
        openSelectEmployee() {
            this.$refs.selectEmployeeModal.visible = true;
        },
        updataUserList(list) {
            if (this.tipPoolData.tipPoolDistributionType == 2) {
                this.userList = list.map((newItem) => {
                    const obj = this.userList.find((oldItem) => oldItem.operatorId === newItem.operatorId);
                    return obj ? obj : newItem;
                });
            } else {
                this.userList = list;
            }
        },
        removeFun(index) {
            this.userList.splice(index, 1);
        },
        handleInput(row, key) {
            if (row[key] > 100) {
                setTimeout(() => {
                    row[key] = 100;
                }, 0);
                return;
            }
            validatorNum(row, key);
        },
        close() {
            this.$router.replace({
                name: 'pay-set',
                params: {
                    tabIndex: 3
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.subWrp {
    height: 40px;
}

.title {
    font-weight: bold;
    font-size: 24px;
    line-height: 24px;
    color: #333333;
}
@media screen and (max-width: 576px) {
    .title {
        font-size: 16px;
    }
}
.scroll {
    padding: 10px;
    height: 100px;
    border: 1px solid #e6e6e6;
}
.footer {
    padding: 11px 20px;
    display: flex;
    justify-content: flex-end;
}
</style>
