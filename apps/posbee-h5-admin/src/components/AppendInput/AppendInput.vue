<template>
    <div>
        <validation-provider v-if="isForm" #default="{ errors }" :name="validationProviderName" vid="name" :rules="rules">
            <!--解决校验和group-append同时使用样式问题-->
            <!--errors.length > 0 ? 'is-invalid' : null-->
            <b-input-group class="input-group-merge" :class="setInputGroupClass(errors)">
                <b-form-input v-model="inputVal" class="form-control-merge" type="text" :state="errors.length > 0 ? false : null" :placeholder="placeholder" />
                <b-input-group-append is-text>
                    {{ showAppendVal }}
                </b-input-group-append>
            </b-input-group>
            <small class="text-danger">{{ errors[0] }}</small>
        </validation-provider>
        <b-input-group v-if="!isForm" :append="appendVal" :class="classStr">
            <b-form-input :type="type" v-model="inputVal" :placeholder="placeholder || $t('duration')" />
        </b-input-group>
    </div>
</template>

<script>
import { required, email } from '@validations';
export default {
    props: {
        value: {
            type: [String, Number],
            default: ''
        },
        type: {
            type: String,
            default: 'number'
        },
        //校验的name
        validationProviderName: {
            type: String,
            default: ''
        },
        appendVal: {
            type: String,
            default: ''
        },
        classArr: {
            type: Array,
            default: () => {}
        },
        placeholder: {
            type: String,
            default: ''
        },
        //是否是表单校验
        isForm: {
            type: Boolean,
            default: false
        },
        //输入框的规则
        rules: {
            type: String,
            default: 'required'
        },
        maxLength: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            inputVal: ''
        };
    },
    computed: {
        classStr() {
            if (this.classArr?.length) {
                let text = '';
                this.classArr.map((item) => {
                    text = `${text} ${item}`;
                });
                return text;
            }
            return 'input-group-merge w-112';
        },
        showAppendVal() {
            if (this.maxLength) {
                if (this.inputVal.length > this.maxLength) {
                    this.$nextTick(() => {
                        this.inputVal = this.inputVal.substring(0, this.maxLength);
                    });
                }
                return `${this.inputVal.length}/${this.maxLength}`;
            } else if (this.appendVal) {
                return this.appendVal;
            } else {
                return this.$t('minutes');
            }
        }
    },
    watch: {
        inputVal(newVal) {
            this.$emit('input', newVal);
        },
        value: {
            handler(newVal) {
                this.inputVal = newVal;
            },
            immediate: true
        }
    },
    methods: {
        setInputGroupClass(errors) {
            let text = '';
            this.classArr.map((item) => {
                text = `${text} ${item}`;
            });
            if (errors.length > 0) {
                text = `${text} is-invalid`;
            }
            return text;
        }
    }
};
</script>

<style lang="scss" scoped>
/*  .append {
    width: 4.2rem;
    !*height: 100%;*!
    position: absolute;
    top: 0;
    bottom: 0;
    right: 0;
  }*/

::v-deep .input-group-text {
    color: #999999;
}
</style>
