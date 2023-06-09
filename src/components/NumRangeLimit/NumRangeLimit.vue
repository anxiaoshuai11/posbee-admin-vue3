<template>
    <b-form-group label="">
        <div class="d-flex">
            <!--选项数量限制-->
            <label class="font-small-4 mr-8">{{text}}</label>
            <div :id="target" class="popover-icon"></div>
        </div>
        <div class="d-flex align-items-center mt-20">
            <!--最少可选-->
            <b-form-input
                type="number"
                class="w-lg-136 w-md-112"
                v-model="form.minNum"
                :placeholder="minPlaceholder || $t('leastOptional')"
                onkeyup="value = value.replace(/[^\d]/g, '')"/>
            <div class="ml-12 mr-12" style="color: #D9D9D9">—</div>
            <!--选项数量限制-->
            <validation-provider
                #default="{ errors }"
                :name="$t('optionNumberLimit')"
                rules="maxLimit|minMaxLimit"
            >
                <!--最多可选-->
                <b-form-input
                    type="number"
                    class="w-lg-136 w-md-112"
                    v-model="form.maxNum"
                    :placeholder="maxPlaceholder || $t('mostOptional')"
                    onkeyup="value = value.replace(/[^\d]/g, '')"/>
                <small class="text-danger">{{ minMaxLimitValidate(errors) }}</small>
            </validation-provider>
        </div>
        <small class="text-danger">{{ minMaxLimitError }}</small>
        <b-popover
            :target="target"
            triggers="hover"
            placement="top"
        >
            <div>客户选择选项时每个选项选择的总和限制。 实例：</div>
            <div>0-1，代表<span class="text-danger">最多可以选择</span>1个；</div>
            <div>1-1，代表<span class="text-danger">必须选择</span>1个；</div>
            <div>1-5，代表 <span class="text-danger">至少需要选择</span>1个，但是<span class="text-danger">不能超过</span>5个。</div>
        </b-popover>
    </b-form-group>
</template>

<script>

    export default {
        props: {
            minPlaceholder: {
                type: String,
                default: ''
            },
            maxPlaceholder: {
                type: String,
                default: ''
            },
            text: {
                type: String,
                default: '选项数量限制'
            },
            target: {
                type: String,
                default: 'num-limit-tip'
            },
            value: {
                type: Object,
                default: () => {}
            },
            //校验的错误提示
            ruleErrorMsg: {
                type: Object,
                default: () => {}
            }
        },
        data() {
          return {
              minMaxLimitError: '',
              form: {
                  minNum: '',
                  maxNum: ''
              }
          }
        },
        watch: {
            value: {
                handler(newVal) {
                    this.form = newVal
                },
                immediate: true
            },
            form(newVal) {
                this.$emit('input', newVal)
            }
        },
        created() {
            const {ruleErrorMsg} = this

            this.$extend('maxLimit', {
                validate: (val) => {
                    return String(val) !== '0'
                },
                //最大值不能为0
                message: ruleErrorMsg?.maxLimit ||  this.$t('maxConnot0')
            })
            this.$extend('minMaxLimit', {
                validate: (val) => {
                    const {form} = this
                    return Number(val) >= Number(form.minNum)
                },
                //最多可选数量不能小于最少可选数量
                message: ruleErrorMsg?.minMaxLimit || this.$t('waitConfigLimitMsg')
            })
        },
        methods: {
            minMaxLimitValidate(errors) {
                this.minMaxLimitError = errors[0]
                return ''
            }
        }
    }

</script>

<style>

</style>
