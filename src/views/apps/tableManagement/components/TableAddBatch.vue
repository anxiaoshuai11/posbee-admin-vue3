<template>
    <Modal v-model="visible" :title="$t('batchCreatTable')" :cancel-text="$t('cancel')" size="md" @confirm="confirm" @cancel="cancel">
        <validation-observer ref="form" tag="form">
            <!-- 选择区域 -->
            <b-form-group class="form-group-required" :label="$t('selectArea')">
                <validation-provider #default="{ errors }" :name="$t('area')" vid="selectedArea" rules="required">
                    <v-select v-model="selectedArea" :options="areaList" label="name" :clearable="false" :placeholder="$t('selectArea')" />
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
            <!-- 桌台名称 -->
            <div class="d-flex justify-content-between h-90">
                <b-form-group :label="$t('tablePrefix')">
                    <!-- 桌台前缀 -->
                    <b-input-group>
                        <b-form-input v-model="form.prefix" :placeholder="$t('tablePrefix')" maxlength="15" />
                    </b-input-group>
                </b-form-group>
                <b-form-group class="form-group-required" :label="$t('tableNum')">
                    <div class="d-flex">
                        <!-- 起始号码 -->
                        <validation-provider #default="{ errors }" :name="$t('startNum')" vid="startNum" rules="required">
                            <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                                <b-form-input v-model="form.startNum" :placeholder="$t('startNum')" style="width: 100px" @input="(event) => validateInput(event, 'startNum')" maxlength="4" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                        <div style="margin: 10px">-</div>
                        <!-- 结束号码 -->
                        <validation-provider #default="{ errors }" :name="$t('endNum')" vid="endNum" rules="required">
                            <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                                <b-form-input v-model="form.endNum" :placeholder="$t('endNum')" style="width: 100px" @input="(event) => validateInput(event, 'endNum')" maxlength="4" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </div>
                </b-form-group>
            </div>
            <div class="tips">{{ $t('tableNameTips') }}</div>
            <!-- 座位数 -->
            <b-form-group class="form-group-required" :label="$t('seats')">
                <validation-provider #default="{ errors }" :name="$t('seats')" vid="classification" rules="required">
                    <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                        <b-form-input v-model="form.peopleNumber" :placeholder="$t('seats')" @input="(event) => validateInput(event, 'peopleNumber')" />
                    </b-input-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
            <!-- 备注 -->
            <b-form-group :label="$t('remark')">
                <b-input-group>
                    <b-form-input v-model="form.remarks" :placeholder="$t('remark')" maxlength="200" />
                </b-input-group>
            </b-form-group>
        </validation-observer>
    </Modal>
</template>
<script>
import { validatorInterger } from '@/utils/validators';
export default {
    props: {
        //当前区域
        activeArea: {
            type: Object,
            default: null
        },
        //桌台列表
        areaList: {
            type: Array,
            default: () => {
                return [];
            }
        }
    },
    watch: {
        activeArea: {
            handler(newVal) {
                this.selectedArea = newVal;
            },
            immediate: true,
            deep: true
        }
    },
    data() {
        return {
            visible: false,
            selectedArea: null,
            form: {
                peopleNumber: 4
            }
        };
    },
    methods: {
        //提交
        confirm() {
            this.$refs.form.validate().then((success) => {
                if (!success) {
                    return;
                }
                if (Number(this.form.startNum) >= Number(this.form.endNum)) {
                    this.$message.error(this.$t('endGreaterThanStart'));
                    return;
                }
                this.form.areaId = this.selectedArea.areaId;
                this.$emit('confirm', this.form);
            });
        },
        //取消
        cancel() {
            this.visible = false;
            this.selectedArea = this.activeArea;
            this.form = {
                peopleNumber: 4
            };
        },
        //正整数过滤
        validateInput(event, fieldName) {
            // 使用 validatorInterger 函数进行校验和过滤
            this.$nextTick(() => {
                this.form[fieldName] = validatorInterger(event);
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.tips {
    margin-bottom: 8px;
    padding: 8px;
    color: #999999;
    background-color: #f3f2f7;
}
.h-90 {
    height: 90px;
}
</style>
