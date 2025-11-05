<template>
    <Modal v-model="visible" :title="stringJoint($t('editTip'), `(${tipsDatas.eatWay})`)" @confirm="confirm" @cancel="visible = false">
        <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="0" class="tips-ruleForm">
            <div v-if="ruleForm.options.length == 2">
                <b-button variant="primary" class="w-25 mb-20" @click="spliceOptions(-1, 0, true)">{{ $t('addTipOption') }}</b-button>
            </div>
            <draggable handle=".dragTips" v-model="ruleForm.options" group="site" animation="300">
                <div class="flex-box" v-for="(item, index) in ruleForm.options" :key="index">
                    <feather-icon v-if="ruleForm.options.length > 2 && item.value != 'diyTip'" class="dragTips" icon="ListIcon" size="24" />
                    <div class="flex-box" v-if="!isNaN(item.value)">
                        <el-form-item>
                            <el-select v-model="item.type" @change="changeSelect(item)">
                                <el-option :label="$t('percentage')" value="1"></el-option>
                                <el-option :label="$t('fixedAmount')" value="2"></el-option>
                            </el-select>
                        </el-form-item>
                        <el-form-item v-if="item.type == 2" :prop="`options[${index}].value`" :rules="rules.exced">
                            <el-input @input="(val) => dollarInputFun('value', item)" type="number" style="width: 300px" v-model="item.value" :placeholder="$t('pleaseEnter')">
                                <template slot="prepend">$</template>
                            </el-input>
                        </el-form-item>
                        <el-form-item v-if="item.type == 1" :prop="`options[${index}].value`" :rules="rules.num">
                            <el-input @input="(val) => percentInputFun(val, item)" type="number" style="width: 300px" v-model="item.value" :placeholder="$t('pleaseEnter')">
                                <template slot="append">%</template>
                            </el-input>
                        </el-form-item>
                        <el-form-item>
                            <i class="el-icon-remove-outline icon-operation" @click="spliceOptions(index, 1)"></i>

                            <i v-if="showAddBtn" class="el-icon-circle-plus-outline icon-operation" @click="spliceOptions(index, 0, true)"></i>
                        </el-form-item>
                    </div>
                    <el-form-item v-if="item.value == 'noTip'">
                        {{ $t('noTip') }}
                        <el-switch v-model="item.open" @change="(val) => openSwitch(val, item)"></el-switch>
                        <div v-show="showOpenError" style="color: red">{{ $t('pleaseDeleteTips') }}</div>
                    </el-form-item>
                </div>
            </draggable>
        </el-form>
    </Modal>
</template>
<script>
import { mapState, mapActions } from 'vuex';
import { validatorNum, intergerNum } from '@/utils/validators';
import { multiply100 } from '@/utils/calculate.js';
import draggable from 'vuedraggable';
export default {
    props: {
        tipsDatas: {
            type: Object,
            default: () => {}
        }
    },
    components: {
        draggable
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
                    { pattern: /^([1-9]\d*|[0]{1,1})$/, message: this.$t('positiveInteger'), trigger: 'blur' }
                ],
                exced: [
                    { required: true, message: this.$t('required'), trigger: 'blur' },
                    { pattern: /^(([0-9]+)|([0-9]+\.[0-9]{0,2}))$/, message: this.$t('exceedWarning'), trigger: 'blur' }
                ]
            },
            showAddBtn: false,
            showOpenError: false
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('pay', ['list'])
    },
    watch: {
        'tipsDatas.tipOP': {
            handler(newVal) {
                const options = Object.values(JSON.parse(JSON.stringify(newVal)));
                options.forEach((item) => {
                    if (item.open && typeof item.open === 'string') {
                        item.open = item.open === 'true';
                    }
                });
                this.ruleForm.options = options;
            },
            deep: true
        },
        'ruleForm.options': {
            handler(newVal) {
                const noTip = newVal.find((it) => it.value == 'noTip').open;
                // 多了个diy 所以长度+1 用于判断显示+号

                this.showAddBtn = (noTip && newVal.length < 5) || (!noTip && newVal.length < 6);
                // 用于隐藏显示开关error
                if (newVal.length < 6) {
                    this.showOpenError = false;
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
                        if (item.type) {
                            if (item.type == 2) {
                                // 固定金额存分 需要乘以100
                                valObj = Object.assign(valObj, { [`${multiply100(Number(item.value))}_${index}_${item.type}`]: true });
                            } else {
                                valObj = Object.assign(valObj, { [`${item.value}_${index}_${item.type}`]: true });
                            }
                        } else {
                            if (item.value == 'noTip') {
                                // 无小费开关根据后面的按钮， 其他默认true
                                valObj = Object.assign(valObj, { [`${item.value}_${index}`]: item.open });
                            } else {
                                valObj = Object.assign(valObj, { [`${item.value}_${index}`]: true });
                            }
                        }
                    });
                    const obj = {
                        merchantId: this.merchantDetail.merchantId,
                        [this.tipsDatas.key]: JSON.stringify({
                            ...valObj
                        })
                    };
                    this.$emit('confirm', { hideModal, showSubmitLoading }, obj);
                }
            });
        },
        spliceOptions(index, count, addItem) {
            if (addItem) {
                this.ruleForm.options.splice(index + 1, count, { value: '', type: '1' });
            } else {
                this.ruleForm.options.splice(index, count);
            }
        },
        openSwitch(val, item) {
            if (val && this.ruleForm.options.length > 5) {
                item.open = false;
                this.showOpenError = true;
            }
        },
        changeSelect(item) {
            // 为了防止固定金额超过100时 百分比带入
            if (item.type == 1) {
                this.percentInputFun(item.value, item);
            }
        },
        dollarInputFun(key, item) {
            if (item[key] > 999999.99) {
                this.$nextTick(() => {
                    item[key] = 999999.99;
                });
                return;
            }
            validatorNum(item, key);
        },
        percentInputFun(value, item) {
            this.$nextTick(() => {
                if (value > 100) {
                    item.value = 100;
                    return;
                }
                //只能输入数字和小数
                item.value = intergerNum(value);
            });
        }
    }
};
</script>
<style scoped lang="scss">
.tips-ruleForm {
    padding-top: 30px;
    .flex-box {
        display: flex;
        gap: 10px;
        .dragTips {
            cursor: pointer;
            margin-top: 10px;
        }
        .icon-operation {
            font-size: 30px;
            color: gray;
            cursor: pointer;
            margin-top: 5px;
            margin-right: 5px;
        }
    }
}
</style>
