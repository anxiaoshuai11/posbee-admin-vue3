<template>
    <div class="default-card p-40 mt-12">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">{{$t('optionSetting')}}</div>
        <NumRangeLimit
            v-model="numFrom"
            :text="$t('selectLimits')"
            :ruleErrorMsg="ruleErrorMsg"
            target="customer-limit-tip">
        </NumRangeLimit>
        <div class="d-flex align-items-center mt-40">
            <span>{{$t('supportMulti')}}</span>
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
            <div v-html="`${$t('multiSelectTooltip')}`"></div>
        </b-popover>
    </div>
</template>

<script>
import i18n from '@/libs/i18n'
    export default {
        props: {
            initData: {
                type: Object,
                default: () => {}
            }
        },
        data() {
            this.ruleErrorMsg = {
                maxLimit: i18n.t('maxNoAt0'),
                minMaxLimit: i18n.t('maxNoLessMin')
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
