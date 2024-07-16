<template>
    <Modal v-model="visible" :title="stringJoint($t('editTip'), `(${tipsDatas.eatWay})`)" @confirm="confirm" @cancel="visible = false">
        <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="70px" class="tips-ruleForm">
            <div v-for="(item, index) in ruleForm.options" :key="index">
                <el-form-item :label="stringJoint($t('tip'), `${index + 1}`)" :prop="`options[${index}].value`" :rules="rules.num">
                    <el-input v-model="item.value"><template slot="append">%</template></el-input>
                </el-form-item>
            </div>
            <el-form-item :label="$t('noTip')">
                <el-switch v-model="noTipEnable"></el-switch>
            </el-form-item>
        </el-form>
    </Modal>
</template>
<script>
import { mapState, mapActions } from 'vuex';
export default {
    props: {
        tipsDatas: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            visible: false,
            noTipEnable: false,
            ruleForm: {
                options: []
            },
            rules: {
                num: [
                    { required: true, message: this.$t('required'), trigger: 'blur' },
                    { pattern: /^[0-9]*[1-9][0-9]*$/, message: this.$t('validatorPositive'), trigger: 'blur' }
                ]
            }
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
        ...mapState('pay', ['list'])
    },
    watch: {
        'tipsDatas.enable': {
            handler(newVal) {
                this.noTipEnable = Boolean(newVal);
            },
            deep: true
        },
        'tipsDatas.tipOb': {
            handler(newVal) {
                this.ruleForm.options = [];
                for (const key in newVal) {
                    this.ruleForm.options.push({ value: newVal[key] });
                }
            },
            deep: true
        }
    },
    methods: {
        ...mapActions('pay', ['getList']),
        confirm({ hideModal, showSubmitLoading }) {
            this.$refs['ruleForm'].validate((valid) => {
                if (valid) {
                    let valObj = {};
                    this.ruleForm.options.map((item, index) => {
                        valObj = Object.assign(valObj, { [`${item.value}_${index}`]: true });
                    });
                    const obj = {
                        merchantId: this.userInfo.merchantId,
                        [this.tipsDatas.key]: JSON.stringify({
                            ...valObj,
                            noTip_3: this.noTipEnable,
                            diyTip_4: true
                        })
                    };
                    this.$emit('confirm', { hideModal, showSubmitLoading }, obj);
                }
            });
        }
    }
};
</script>
<style scoped lang="scss">
.tips-ruleForm {
    padding-top: 30px;
}
</style>
