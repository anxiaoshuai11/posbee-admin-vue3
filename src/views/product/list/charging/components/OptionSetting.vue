<template>
    <div class="mt-12">
        <div class="mb-12">{{ $t('optionSetting') }}</div>
        <b-form-group label="">
            <div class="d-flex align-items-center checked_box mb-16">
                <b-form-checkbox v-model="minCheck" @change="minCheckChange">
                    {{ $t('mustSelectWhenOrdering') }}
                </b-form-checkbox>
                <div v-if="minCheck" class="d-flex align-items-center">
                    <validation-provider #default="{ errors }" rules="requiredNum|maxLimit|minMaxLimit">
                        <b-form-input
                            type="number"
                            class="w-lg-136 w-md-112 mx-1"
                            v-model="numFrom.minNum"
                            :placeholder="$t('leastOptional')"
                            onkeyup="value = value.replace(/[^\d]/g, '')"
                        />
                        <small class="text-danger">{{ minValidate(errors) }}</small>
                    </validation-provider>
                    <span>{{ $t('part') }}</span>
                </div>
            </div>
            <small class="text-danger">{{ minError }}</small>
            <div class="d-flex align-items-center checked_box">
                <b-form-checkbox v-model="maxCheck" @change="maxCheckChange">{{ $t('mostOptional') }}</b-form-checkbox>
                <div v-if="maxCheck" class="d-flex align-items-center">
                    <validation-provider #default="{ errors }" rules="maxLimit|minMaxLimit">
                        <b-form-input
                            type="number"
                            class="w-lg-136 w-md-112 mx-1"
                            v-model="numFrom.maxNum"
                            :placeholder="$t('mostOptional')"
                            onkeyup="value = value.replace(/[^\d]/g, '')"
                        />
                        <small class="text-danger">{{ minMaxLimitValidate(errors) }}</small>
                    </validation-provider>
                    <span>{{ $t('part') }}</span>
                </div>
            </div>
            <small class="text-danger">{{ minMaxLimitError }}</small>
        </b-form-group>
        <div class="d-flex align-items-center">
          <span>{{$t('supportMulti')}}</span>
          <div id="selection-tip" class="popover-icon ml-8"></div>
          <b-form-checkbox
              class="ml-32"
              v-model="multipleEnable"
              name="check-button"
              switch
              inline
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
            default: () => {},
        },
    },
    data() {
        this.ruleErrorMsg = {
            maxLimit: i18n.t('maxNoAt0'),
            minMaxLimit: i18n.t('maxNoLessMin'),
            requiredNum: ''
        }
        return {
            multipleEnable: false,
            minMaxLimitError: '',
            numFrom: {
                minNum: '',
                maxNum: '',
            },
            minCheck: false,
            maxCheck: false,
        }
    },
    watch: {
        initData(newVal) {
            this.multipleEnable = newVal.multipleEnable === 1
            this.numFrom = {
                minNum: newVal.minNum,
                maxNum: newVal.maxNum,
            }
            this.minCheck = !!newVal.minNum
            this.maxCheck = !!newVal.maxNum
        },
    },
    computed: {
        optionForm() {
            return {
                ...this.numFrom,
                multipleEnable: this.multipleEnable ? 1 : 0,
            }
        },
    },
    created() {
        const { ruleErrorMsg } = this

        this.$extend('maxLimit', {
            validate: (val) => {
                const { numFrom } = this
                if (!this.maxCheck) {
                  return true
                }
                return Number(numFrom.maxNum) > 0
            },
            //最大值不能为0  ===>  修改 最大值可以为0
            message: ruleErrorMsg?.maxLimit || this.$t('maxConnot0'),
        })
        this.$extend('minMaxLimit', {
            validate: (val) => {
                const { numFrom } = this
                if (!this.maxCheck) {
                    return true
                }
                return Number(numFrom.maxNum) >= Number(numFrom.minNum)
            },
            //最多可选数量不能小于最少可选数量
            message: ruleErrorMsg?.minMaxLimit || this.$t('waitConfigLimitMsg'),
        })
        this.$extend('requiredNum', {
            validate: (val) => {
                const { numFrom } = this
                return Number(numFrom.minNum) > 0
            },
            message: ruleErrorMsg?.required || this.$t('mandatoryCountMinimum'),
        })
    },
    methods: {
        resetData() {
            Object.assign(this.$data, this.$options.data())
        },
        minMaxLimitValidate(errors) {
            this.minMaxLimitError = errors[0]
            return ''
        },
        minValidate(errors) {
            this.minMaxLimitError = errors[0]
            return ''
        },
        minCheckChange(check) {
            this.numFrom.minNum = check ? 1 : ''
        },
        maxCheckChange(check) {
            this.numFrom.maxNum = check ? 1 : ''
        },
    },
}
</script>

<style lang="scss" scoped>
.checked_box {
    height: 40px;
}
</style>
