<template>
    <div>
        <Modal v-model="visible" :title="$t('restSet')" :cancel-text="$t('cancel')" size="lg" @confirm="confirm" @cancel="visible = false">
            <validation-observer ref="form" tag="form">
                <b-table
                    style="padding-bottom: 80px"
                    ref="dragTable"
                    :items="showList"
                    responsive
                    :borderless="true"
                    :fields="tableColumns"
                    show-empty
                    primary-key="index"
                    :td-class="`b-table-custom-td`"
                    :empty-text="$t('tableNoData')"
                >
                    <template v-slot:head(breakName)="data">
                        <span class="star">{{ data.label }}</span>
                    </template>
                    <template v-slot:head(breakDuration)="data">
                        <span class="star">{{ data.label }}</span>
                    </template>
                    <template #cell(breakName)="{ item, index }">
                        <validation-provider #default="{ errors }" :name="$t('restName')" :vid="$t('restName') + index" rules="required|max:20">
                            <b-form-input style="width: 250px" v-trim maxlength="50" v-model="item.breakName" :placeholder="$t('restName')" />
                            <div v-show="errors[0]" class="danger-box">
                                <span class="danger-text">{{ errors[0] }}</span>
                            </div>
                        </validation-provider>
                    </template>
                    <template #cell(breakDuration)="{ item, index }">
                        <validation-provider #default="{ errors }" :name="$t('restTimeLongerMin')" :vid="$t('restTimeLongerMin') + index" rules="required|integerNumber|max:6">
                            <b-form-input style="width: 120px" v-trim maxlength="50" v-model="item.breakDuration" :placeholder="$t('restTimeLongerMin')" />
                            <div v-show="errors[0]" class="danger-box">
                                <span class="danger-text">{{ errors[0] }}</span>
                            </div>
                        </validation-provider>
                    </template>
                    <template #cell(isPaid)="{ item }">
                        <v-select v-model="item.isPaid" :options="salaryList" :reduce="(val) => val.id" :clearable="false" />
                    </template>
                    <template #cell(isEndEarly)="{ item }">
                        <b-form-checkbox v-model="item.isEndEarly" class="mr-0 mt-50" name="is-rtl" :value="1" :unchecked-value="0" switch inline />
                    </template>
                    <template #cell(isEnable)="{ item }">
                        <b-form-checkbox v-model="item.isEnable" class="mr-0 mt-50" name="is-rtl" :value="1" :unchecked-value="0" switch inline />
                    </template>
                    <template #cell(operation)="{ item }">
                        <div>
                            <b-button
                                variant="flat-primary"
                                class="p-0 mr-1"
                                @click="
                                    deleteVisible = true;
                                    currentItem.id = item.id;
                                    currentItem.falseId = item.falseId;
                                "
                            >
                                {{ $t('delete') }}
                            </b-button>
                        </div>
                    </template>
                </b-table>
            </validation-observer>
            <b-button v-show="showList.length < 9" variant="outline-primary" @click="addReset">+ {{ $t('add') }}</b-button>
        </Modal>
        <!-- 确认框 -->
        <Modal v-model="deleteVisible" :title="$t('confirmTitle')" :confirmText="$t('sure')" size="sm" @cancel="deleteVisible = false" @confirm="detailBtn">{{ $t('confirmRemoveIt') }}</Modal>
    </div>
</template>
<script>
import i18n from '@/libs/i18n';
import { get_break_setting } from '@/api/modules/employee.js';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            visible: false,
            deleteVisible: false,
            currentItem: {},
            restList: [],
            showList: [],
            tableColumns: [
                { key: 'breakName', label: i18n.t('restName'), thClass: 'custom-table-th', tdClass: 'custom-table-td' },
                { key: 'breakDuration', label: i18n.t('restTimeLongerMin'), thClass: 'custom-table-th', tdClass: 'custom-table-td' },
                { key: 'isPaid', label: i18n.t('moneyOrNot'), thClass: 'custom-table-th', tdClass: 'custom-table-td' },
                { key: 'isEndEarly', label: i18n.t('isAllowBeforeEnd'), thClass: 'custom-table-th', tdClass: 'custom-table-td' },
                { key: 'isEnable', label: i18n.t('openOrNot'), thClass: 'custom-table-th', tdClass: 'custom-table-td' },
                { key: 'operation', label: i18n.t('actions'), thClass: 'custom-table-th', tdClass: 'custom-table-td' }
            ],
            salaryList: [
                { label: i18n.t('hasMoney'), id: 1 },
                { label: i18n.t('unMoney'), id: 0 }
            ]
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        this.$extend('integerNumber', {
            validate: (val) => {
                const reg = /^[+]{0,1}(\d+)$/;
                return reg.test(val);
            },
            // 休息开始时间不能早于上班打卡时间
            message: this.$t('validatorPostiveInteger')
        });
    },
    methods: {
        confirm({ showSubmitLoading }) {
            this.$refs.form.validate().then((success) => {
                if (!success) return;
                //提交
                showSubmitLoading(true);
                this.$emit('confirm', this.restList, showSubmitLoading);
            });
        },
        addReset() {
            this.restList = [
                ...this.restList,
                {
                    breakName: '',
                    breakDuration: '',
                    isEnable: 0,
                    isEndEarly: 1,
                    isPaid: 0,
                    merchantId: this.merchantDetail.merchantId,
                    falseId: `rest-${this.restList.length}`
                }
            ];
        },
        detailBtn() {
            // 服务端已有的删除 需要标记
            if (this.currentItem.id) {
                const findIndex = this.restList.findIndex((it) => it.id == this.currentItem.id);
                this.$set(this.restList[findIndex], 'isDel', 1);
            }
            // 前端的数据
            if (this.currentItem.falseId) {
                const findIndex = this.restList.findIndex((it) => it.falseId == this.currentItem.falseId);
                // 前端的删除
                this.restList.splice(findIndex, 1);
            }
            this.deleteVisible = false;
        }
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    get_break_setting({ merchantId: this.merchantDetail.merchantId }).then((data) => {
                        if (data.length > 0) {
                            this.restList = data;
                        } else {
                            this.restList = [];
                        }
                    });
                }
            }
        },
        restList: {
            handler(newVal) {
                this.showList = newVal.filter((rest) => !rest.isDel);
            },
            deep: true
        }
    }
};
</script>
<style lang="scss" scoped>
/*必填项前加红色星号*/
.star {
    padding-left: 12px;
}
.star:before {
    color: red;
    content: '*';
    position: absolute;
    margin-left: -12px;
}
.danger-text {
    color: red;
    font-size: 12px;
}
</style>
