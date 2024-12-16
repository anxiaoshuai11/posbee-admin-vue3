<template>
    <Modal v-model="visible" :title="title" :cancel-text="$t('cancel')" size="md" @confirm="confirm" @cancel="cancel">
        <validation-observer ref="form" tag="form">
            <!-- 选择区域 -->
            <b-form-group class="form-group-required" :label="$t('selectArea')">
                <validation-provider #default="{ errors }" :name="$t('area')" vid="selectedArea" rules="required">
                    <v-select v-model="selectedArea" :options="areaList" label="name" :clearable="false" :placeholder="$t('selectArea')" />
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
            <!-- 桌台名称 -->
            <b-form-group class="form-group-required" :label="$t('tableName')">
                <validation-provider #default="{ errors }" :name="$t('tableName')" vid="name" rules="required">
                    <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                        <b-form-input v-model="form.name" :placeholder="$t('placeholder.areaName')" maxlength="15" />
                    </b-input-group>
                    <small class="text-danger">{{ errors[0] }}</small>
                </validation-provider>
            </b-form-group>
            <!-- 座位数 -->
            <b-form-group class="form-group-required" :label="$t('seats')">
                <validation-provider #default="{ errors }" :name="$t('seats')" vid="peopleNumber" rules="required">
                    <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                        <b-form-input v-model="form.peopleNumber" :placeholder="$t('seats')" @input="validateInput" />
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
        //桌台详情
        tableInfo: {
            type: Object,
            default: () => {
                return {};
            }
        },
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
        },
        tableInfo: {
            handler(newVal) {
                this.title = newVal.tableId ? this.$t('editTable') : this.$t('createTable');
                if (newVal.tableId) {
                    const { id, tableId, name, peopleNumber, remarks } = newVal;
                    this.form = { id, tableId, name, peopleNumber, remarks };
                }
            },
            immediate: true,
            deep: true
        }
    },
    data() {
        return {
            visible: false,
            //弹窗名
            title: '',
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
                this.form.areaId = this.selectedArea.areaId;
                this.$emit('confirm', this.form);
            });
        },
        //取消
        cancel() {
            this.visible = false;
            this.selectedArea = this.activeArea;
            this.form = { peopleNumber: 4 };
        },
        //正整数过滤
        validateInput(event) {
            // 使用 validatorInterger 函数进行校验和过滤
            this.$nextTick(() => {
                this.form.peopleNumber = validatorInterger(event);
            });
        }
    }
};
</script>
<style lang="scss" scoped></style>
