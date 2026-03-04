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
        <div class="default-card p-40 p-xs-28 mt-1">
            <LineTitle :title="$t('taxExemptSetting')"></LineTitle>
            <div class="d-sm-flex align-items-center mt-24">
                <span class="mr-24">{{ $t('taxExemptionNumberRequired') }}</span>
                <b-form-checkbox v-model="taxExemptNumberEnable" @change="taxExemptNumberEnableFun" switch inline />
            </div>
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

        <b-popover target="displayName-popover" triggers="hover" placement="top">
            <!--信用卡手续费-->
            <span>{{ $t('displayNamePopover') }}</span>
        </b-popover>

        <!-- 密码验证 -->
        <PswAuthModal ref="PswAuthModal" @onSuccess="checkPswSuccessFun" @onError="checkPswErrorFun"></PswAuthModal>
        <!-- 编辑税 -->
        <!-- <TaxPopup ref="taxPopup" :taxType.sync="taxType" :verifyCode="verifyCode" ></TaxPopup> -->
        <TaxPopup ref="taxPopup"></TaxPopup>
    </div>
</template>
<script>
import { payment_setting_detail, payment_setting_save, payment_transaction_name } from '@/api/modules/pay';
import { mapState, mapActions } from 'vuex';
import TaxPopup from './components/TaxPopup.vue';
import TaxTable from '@/views/pay/taxOthers/components/TaxTable.vue';

export default {
    components: {
        TaxPopup,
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
            taxType: 1,
            // // 密码验证成功后返回的code
            // verifyCode: '',
            password: '',
            //税名称
            name: 'Other Fee',
            taxTable: [],
            //免税号是否必填
            taxExemptNumberEnable: false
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
        this.$bus.$on('getList', (callback) => {
            this.getList({ merchantId: this.merchantDetail.merchantId }).finally(callback);
        });
        payment_setting_detail({ merchantId: this.merchantDetail.merchantId }).then((res) => {
            this.taxExemptNumberEnable = res.taxExemptNumberEnable === 1;
        });
    },
    beforeDestroy() {
        this.$bus.$off('getList');
    },
    methods: {
        ...mapActions('pay', ['getList']),
        //获取页面数据
        getSetting(newVal) {
            const { taxVO, transactionFeeName } = newVal ? newVal : this.list;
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
        taxExemptNumberEnableFun() {
            let params = {
                merchantId: this.merchantDetail.merchantId,
                taxExemptNumberEnable: this.taxExemptNumberEnable ? 1 : 0
            };
            payment_setting_save(params).then(() => {
                this.$message.success();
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
.tip-ratio-tips {
    margin-top: 10px;
    padding: 10px;
    background: #ebedf0;
    color: #999999;
}
</style>
