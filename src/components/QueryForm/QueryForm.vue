<template>
    <div class="default-card pb-24 mt-1">
        <!-- 保持与原页面相同的内边距样式 -->
        <b-form class="px-40 pt-20" @submit.stop.prevent="onSearch">
            <b-row>
                <b-col v-for="field in fields" :key="field.key" :cols="field.cols || 12" :md="field.md || 3">
                    <!-- 字段容器：根据配置渲染不同类型的输入 -->
                    <b-form-group :label="field.label" :label-for="'input-' + field.key">
                        <!-- 文本输入 -->
                        <component
                            v-if="field.type === 'input'"
                            :is="'b-form-input'"
                            :id="'input-' + field.key"
                            v-model="formState[field.key]"
                            :placeholder="field.placeholder !== undefined ? field.placeholder : field.label || ''"
                        />

                        <!-- 下拉选择：普通 select 使用 v-select，tag-select 使用 QFPSelect -->
                        <v-select
                            v-else-if="field.type === 'select'"
                            :id="'input-' + field.key"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            v-model="formState[field.key]"
                            :options="field.options || []"
                            :label="field.labelProp || 'label'"
                            :reduce="field.reduce"
                            :clearable="false"
                            :placeholder="field.placeholder || $t('all')"
                            :multiple="field.multiple || false"
                            @change="
                                (val) => {
                                    if (field.onChange) field.onChange(val);
                                }
                            "
                        />

                        <QFPSelect
                            v-else-if="field.type === 'tag-select'"
                            :id="'input-' + field.key"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            v-model="formState[field.key]"
                            :options="field.options || []"
                            :multiple="true"
                            :collapse-tags="true"
                            :cls="field.class || ''"
                            @change="
                                (val) => {
                                    if (field.onChange) field.onChange(val);
                                }
                            "
                        />

                        <!-- 数值区间输入（最小/最大） -->
                        <div v-else-if="field.type === 'number-range'" class="d-flex align-items-center">
                            <b-form-input v-model.number="formState[field.key].min" type="number" :placeholder="field.minPlaceholder || $t('minNumber')" />
                            <span class="color333 mr-1 ml-1 mx-md-8">-</span>
                            <b-form-input v-model.number="formState[field.key].max" type="number" :placeholder="field.maxPlaceholder || $t('maxNumber')" />
                        </div>

                        <!-- 日期范围选择（使用项目中的 el-date-picker） -->
                        <el-date-picker
                            v-else-if="field.type === 'date-range'"
                            :id="'input-' + field.key"
                            v-model="formState[field.key]"
                            type="datetimerange"
                            align="right"
                            :start-placeholder="field.startPlaceholder || $t('startDate')"
                            :end-placeholder="field.endPlaceholder || $t('endDate')"
                            format="yyyy-MM-dd hh:mm:ss A"
                            :default-time="['00:00:00', '23:59:59']"
                            class="w-100"
                        />

                        <!-- 插槽支持：如果某个字段需要自定义展示，可通过命名插槽 field-<key> 提供 -->
                        <slot :name="'field-' + field.key" :value="formState[field.key]" v-if="field.slot" />
                    </b-form-group>
                </b-col>

                <!-- 操作按钮列：查询与重置（左侧），并提供右侧插槽供页面层按钮使用 -->
                <!-- 操作按钮独立一行：左侧为 查询/重置，右侧为页面插入的自定义操作（响应式） -->
                <b-col cols="12" class="pt-24">
                    <div class="d-flex flex-column flex-md-row justify-content-between align-items-start">
                        <div class="d-flex mb-2 mb-md-0">
                            <b-button variant="primary" class="px-md-16 px-lg-16" @click="onSearch">
                                {{ $t('query') }}
                            </b-button>
                            <b-button class="resetBtn px-md-16 px-lg-16 cancel-btn" @click="onReset" variant="outline-primary">
                                {{ $t('reset') }}
                            </b-button>
                        </div>
                        <div class="d-flex justify-content-center justify-content-md-end">
                            <slot name="actions"></slot>
                        </div>
                    </div>
                </b-col>
            </b-row>
        </b-form>
    </div>
</template>

<script>
import QFPSelect from '@/components/QueryForm/PSelect.vue';

export default {
    components: {
        QFPSelect
    },
    name: 'QueryForm',
    props: {
        // 字段配置数组，每项示例：
        // { key: 'info', label: '顾客信息', type: 'input' }
        fields: {
            type: Array,
            default: () => []
        },
        // 初始值，可用于编辑场景或保持上一次查询条件
        initialValues: {
            type: Object,
            default: () => ({})
        }
    },
    data() {
        return {
            // 内部表单状态，由 fields 驱动
            formState: {}
        };
    },
    created() {
        // 初始化 formState：根据字段类型初始化对应的默认结构
        this.fields.forEach((f) => {
            if (f.type === 'number-range') {
                // 数值区间使用对象 { min, max }
                this.$set(this.formState, f.key, { min: '', max: '' });
            } else if (f.multiple === true) {
                // 多选 select 使用数组默认值
                this.$set(this.formState, f.key, this.initialValues[f.key] !== undefined ? this.initialValues[f.key] : f.default !== undefined ? f.default : []);
            } else {
                // 其他字段直接赋值初始值或字段默认值或空字符串
                this.$set(this.formState, f.key, this.initialValues[f.key] !== undefined ? this.initialValues[f.key] : f.default !== undefined ? f.default : '');
            }
        });
    },
    methods: {
        // 触发查询，向父组件发出当前表单值的深拷贝
        onSearch() {
            this.$emit('search', JSON.parse(JSON.stringify(this.formState)));
        },
        // 重置所有字段到默认值，并通知父组件（父组件可根据需要重新加载）
        onReset() {
            this.fields.forEach((f) => {
                if (f.type === 'number-range') {
                    this.formState[f.key].min = '';
                    this.formState[f.key].max = '';
                } else {
                    this.formState[f.key] = f.default || '';
                }
            });
            this.$emit('reset');
        },
        // 对外暴露的重置方法（可通过 ref 调用），兼容页面层调用
        resetAll() {
            this.onReset();
        }
    }
};
</script>

<style scoped>
.resetBtn {
    margin-left: 20px;
}
</style>
