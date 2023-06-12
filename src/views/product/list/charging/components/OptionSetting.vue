<template>
    <div class="default-card p-40 mt-12">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">选项设置</div>
        <NumRangeLimit
            v-model="numFrom"
            text="客户选择的总份数限制"
            :ruleErrorMsg="ruleErrorMsg"
            target="customer-limit-tip">
        </NumRangeLimit>
        <div class="d-flex align-items-center mt-40">
            <span>单个选项支持多选</span>
            <div id="selection-tip" class="popover-icon ml-8"></div>
            <b-form-checkbox
                class="ml-32"
                v-model="multipleEnable"
                name="check-button"
                switch
                inline
                @change=""
            >
            </b-form-checkbox>
        </div>
        <b-popover
            target="selection-tip"
            triggers="hover"
            placement="top"
        >
            <div>每个选项是否支持多选。</div>
            <div>关闭，则为不支持多选，即仅支持单选。</div>
            <div>开启，则为支持多选，单个选项可以同时选择多个数量。</div>
        </b-popover>
    </div>
</template>

<script>
    export default {
        props: {
            initData: {
                type: Object,
                default: () => {}
            }
        },
        data() {
            this.ruleErrorMsg = {
                maxLimit: '最多可选份数不能为0',
                minMaxLimit: '最多可选份数不能小于最少可选份数'
            }
            return {
                multipleEnable: false,
                minMaxLimitError: '',
                numFrom: {
                    minNum: '',
                    maxNum: ''
                }
            }
        },
        watch: {
            initData(newVal) {
                this.multipleEnable = newVal.multipleEnable === 1
                this.numFrom = {
                    minNum: newVal.minNum,
                    maxNum: newVal.maxNum
                }
            },
        },
        computed: {
            optionForm() {
                return {
                    ...this.numFrom,
                    multipleEnable: this.multipleEnable ? 1 : 0
                }
            }
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
            },
            minMaxLimitValidate(errors) {
                this.minMaxLimitError = errors[0]
                return ''
            }
        }
    }

</script>

<style>

</style>
