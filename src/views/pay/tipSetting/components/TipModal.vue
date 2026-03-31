<template>
    <Modal v-model="visible" modal-class="tip-modal-900" :title="stringJoint($t('editTip'), `(${tipsDatas.eatWay})`)" @confirm="confirm" @cancel="visible = false">
        <el-form :model="ruleForm" :rules="rules" ref="ruleForm" label-width="0" class="tips-ruleForm">
            <div v-if="ruleForm.options.length == 2">
                <b-button variant="primary" class="w-25 mb-20" @click="spliceOptions(-1, 0, true)">{{ $t('addTipOption') }}</b-button>
            </div>
            <draggable handle=".dragTips" v-model="ruleForm.options" group="site" animation="300">
                <div class="flex-box" v-for="(item, index) in ruleForm.options" :key="index">
                    <feather-icon v-if="ruleForm.options.length > 2 && item.tipValue != 3" class="dragTips" icon="ListIcon" size="24" />
                    <div class="flex-box" v-if="item.tipValue == 1">
                        <el-form-item>
                            <p-select v-model="item.type" @change="changeSelect(item)">
                                <p-option :label="$t('percentage')" value="1"></p-option>
                                <p-option :label="$t('fixedAmount')" value="2"></p-option>
                            </p-select>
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
                        <el-form-item>
                            <span class="default-tip-label">{{ $t('setAsDefault') }}</span>
                            <el-switch v-model="item.isDefault" :active-value="1" :inactive-value="0" @change="(val) => setDefaultOption(val, index)"></el-switch>
                        </el-form-item>
                    </div>
                    <el-form-item v-if="item.tipValue == 2">
                        {{ $t('noTip') }}
                        <el-switch v-model="item.isOpen" :active-value="1" :inactive-value="0" @change="(val) => openSwitch(val, item)"></el-switch>
                        <div v-show="showOpenError" style="color: red">{{ $t('pleaseDeleteTips') }}</div>
                    </el-form-item>
                </div>
            </draggable>
        </el-form>
    </Modal>
</template>
<script>
import { mapState } from 'vuex';
import { validatorNum, intergerNum } from '@/utils/validators';
import { multiply100, divide100 } from '@/utils/calculate.js';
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
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        'tipsDatas.tipOP': {
            handler(newVal) {
                this.ruleForm.options = this.normalizeTipOP(newVal);
            },
            deep: true
        },
        'ruleForm.options': {
            handler(newVal) {
                const noTipItem = newVal.find((it) => Number(it.tipValue) === 2);
                const noTip = this.isEnabled(noTipItem && noTipItem.isOpen);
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
        getTipOptionsArray(raw) {
            if (raw == null) return [];
            if (Array.isArray(raw)) return raw.slice();
            if (typeof raw !== 'object') return [];
            return Object.keys(raw)
                .map((k) => ({ key: k, item: raw[k] }))
                .filter((x) => x.item && typeof x.item === 'object')
                .sort((a, b) => {
                    const sortA = a.item.sort !== undefined && a.item.sort !== null ? Number(a.item.sort) : Number(a.key);
                    const sortB = b.item.sort !== undefined && b.item.sort !== null ? Number(b.item.sort) : Number(b.key);
                    return sortA - sortB;
                })
                .map((x) => x.item);
        },
        // 将新旧结构都标准化便于模板统一渲染
        normalizeTipOP(raw) {
            return this.getTipOptionsArray(raw).map((item) => {
                let tipValue = item.tipValue !== undefined && item.tipValue !== null && item.tipValue !== '' ? Number(item.tipValue) : NaN;
                if (Number.isNaN(tipValue)) {
                    if (item.value === 'noTip') tipValue = 2;
                    else if (item.value === 'diyTip') tipValue = 3;
                    else tipValue = 1;
                }
                const next = {
                    ...item,
                    tipValue,
                    type: this.normalizeTipTypeString(item.type, tipValue)
                };
                if (tipValue === 1 && next.type === '2') {
                    next.value = divide100(Number(next.value || 0));
                }
                if (tipValue === 2 && next.isOpen === undefined && next.open !== undefined) {
                    next.isOpen = next.open ? 1 : 0;
                }
                next.isDefault = this.toSwitchValue(next.isDefault, 0);
                next.isOpen = this.toSwitchValue(next.isOpen, tipValue === 2 ? 0 : 1);
                return next;
            });
        },
        confirm({ hideModal, showSubmitLoading }) {
            this.$refs['ruleForm'].validate((valid) => {
                if (valid) {
                    // 兼容旧接口结构：key 为 "value_sort_type" 或 noTip/diyTip 标记
                    let valObj = {};
                    // 新接口结构：对象数组（最终会 JSON.stringify）
                    let newValuObj = [];
                    this.ruleForm.options.forEach((item, index) => {
                        if (item.tipValue == 1 && item.type) {
                            if (Number(item.type) == 2) {
                                // 固定金额存分 需要乘以100
                                valObj = Object.assign(valObj, { [`${multiply100(Number(item.value))}_${index}_${item.type}`]: true });
                            } else {
                                valObj = Object.assign(valObj, { [`${item.value}_${index}_${item.type}`]: true });
                            }
                        } else {
                            if (item.tipValue == 2) {
                                // 无小费开关根据后面的按钮， 其他默认true
                                valObj = Object.assign(valObj, { [`noTip_${index}`]: this.isEnabled(item.isOpen) });
                            } else {
                                valObj = Object.assign(valObj, { [`diyTip_${index}`]: true });
                            }
                        }
                        if (item.tipValue == 2) {
                            newValuObj.push({
                                value: '0',
                                sort: index,
                                isOpen: this.isEnabled(item.isOpen) ? 1 : 0,
                                isDefault: 0,
                                tipValue: 2,
                                type: '3'
                            });
                        } else if (item.tipValue == 3) {
                            newValuObj.push({
                                value: '0',
                                sort: index,
                                isOpen: this.isEnabled(item.isOpen) ? 1 : 0,
                                type: '3',
                                tipValue: 3,
                                isDefault: 0
                            });
                        } else {
                            newValuObj.push({
                                value: item.type === '2' ? multiply100(Number(item.value)) : `${item.value}`,
                                sort: index,
                                type: `${item.type}`,
                                isDefault: this.isEnabled(item.isDefault) ? 1 : 0,
                                isOpen: this.isEnabled(item.isOpen) ? 1 : 0,
                                tipValue: 1
                            });
                        }
                    });
                    const obj = {
                        merchantId: this.merchantDetail.merchantId,
                        [this.tipsDatas.key]: JSON.stringify({
                            ...valObj
                        }),
                        [this.tipsDatas.key + 'New']: JSON.stringify(newValuObj)
                    };
                    this.$emit('confirm', { hideModal, showSubmitLoading }, obj);
                }
            });
        },
        spliceOptions(index, count, addItem) {
            if (addItem) {
                this.ruleForm.options.splice(index + 1, count, { value: '', type: '1', isDefault: 0, isOpen: 1, tipValue: 1 });
            } else {
                this.ruleForm.options.splice(index, count);
            }
        },
        setDefaultOption(val, currentIndex) {
            if (val) {
                // 默认项互斥：仅普通小费项（tipValue=1）允许有且仅有一个默认
                this.ruleForm.options.forEach((item, idx) => {
                    if (item.tipValue == 1) {
                        item.isDefault = idx === currentIndex ? 1 : 0;
                    }
                });
            }
        },
        openSwitch(val, item) {
            if (val && this.ruleForm.options.length > 5) {
                // 当建议项已满 4 个时，不允许再开启 noTip（否则总项数超限）
                item.isOpen = 0;
                this.showOpenError = true;
            }
        },
        // 开关字段统一按 1/0 存储，兼容 true/false 与 "1"/"0"
        isEnabled(val) {
            return val === true || val === 1 || val === '1';
        },
        toSwitchValue(val, defaultValue = 0) {
            if (val === true || val === 1 || val === '1') return 1;
            if (val === false || val === 0 || val === '0') return 0;
            return defaultValue;
        },
        // 统一 type 为字符串，避免 Select 由于类型不一致导致不回显
        normalizeTipTypeString(type, tipValue) {
            if (tipValue === 1) {
                const n = Number(type);
                if (n === 1) return '1';
                if (n === 2) return '2';
                if (type === '1' || type === '2') return type;
                return type !== undefined && type !== null && type !== '' ? String(type) : '1';
            }
            const n = Number(type);
            if (n === 3) return '3';
            if (type === '3') return '3';
            return type !== undefined && type !== null && type !== '' ? String(type) : '3';
        },
        changeSelect(item) {
            // 为了防止固定金额超过100时 百分比带入
            if (item.type == '1') {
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

        .default-tip-label {
            white-space: nowrap;
            margin-right: 8px;
        }
    }
}
</style>

<style lang="scss">
.modal.tip-modal-900 .modal-dialog {
    max-width: 900px !important;
}
</style>
