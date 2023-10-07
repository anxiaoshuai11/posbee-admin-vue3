<template>
    <div>
        <validation-observer ref="addForm" #default="{ invalid }">
            <b-form class="mt-1" @submit.prevent="addCustomer">
                <b-row>
                    <!-- Field: userName -->
                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('userName')" vid="username" rules="required|max:40">
                            <b-form-group :label="$t('userName')">
                                <b-form-input id="username" v-model="form.username"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('userName')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <!-- Field: Mobile -->
                    <b-col cols="12" md="6" lg="6"><validation-provider #default="{ errors }" :name="$t('mobile')"
                            vid="mobile" rules="required">
                            <b-form-group :label="$t('mobile')">
                                <b-form-input id="mobile" v-model="form.mobile"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('mobile')"
                                    type="number" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group></validation-provider>
                    </b-col>

                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('email')" vid="email" rules="email">
                            <b-form-group :label="$t('email')">
                                <b-form-input id="email" v-model="form.email"
                                    :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('email')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <b-col cols="12" md="6" lg="6">
                        <b-form-group :label="$t('birthDate')">
                            <flat-pickr v-model="form.birthday" class="form-control" :config="pickrConfig"
                                placeholder="YYYY-MM-DD" />
                        </b-form-group>
                    </b-col>

                    <!-- Field: Contact Options  -->
                    <b-col cols="12" md="6" lg="6">
                        <b-form-group label-class="mb-1">
                            <div class="d-flex mt-1">
                                <div class="mr-2">{{ $t('gender') }}</div>
                                <b-form-radio v-model="form.sex" name="gender-radios" :value="1">
                                    {{ $t('male') }}
                                </b-form-radio>
                                <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios"
                                    :value="0">{{ $t('female')
                                    }}
                                </b-form-radio>
                                <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios"
                                    :value="3">{{
                                        $t('secrecy')
                                    }}
                                </b-form-radio>
                            </div>
                        </b-form-group>
                    </b-col>

                    <b-col cols="12" md="6" lg="6">
                        <b-form-group label-class="mb-1">
                            <div class="d-flex mt-1">
                                <div class="mr-2">{{ $t('openSMS') }}</div>
                                <b-form-radio v-model="form.isOpenSms" name="some-radios" :value="1">
                                    {{ $t('Yes') }}
                                </b-form-radio>
                                <b-form-radio v-model="form.isOpenSms" style="margin-left: 20px" name="some-radios"
                                    :value="0">
                                    {{ $t('No') }}
                                </b-form-radio>
                            </div>
                        </b-form-group>
                    </b-col>
                </b-row>

                <!-- Header: Personal Info -->
                <div class="d-flex mt-2">
                    <h4 class="mb-0 ml-50">{{ $t('customerTags') }}</h4>
                </div>

                <b-row class="mt-1">
                    <!-- Field: Mobile -->
                    <b-col cols="12">
                        <el-cascader ref="cascaderTag" class="w-100" v-model.sync="form.tagList" :options="categoryArr"
                            :props="props" :show-all-levels="false" collapse-tags v-if="showCascader"
                            :placeholder="$t('addTag')" @change="handleChange" @remove-tag="handleRemove"></el-cascader>

                        <!-- 展示标签 -->
                        <div class="d-flex align-items-center mt-2" v-if="form.tagList.length">
                            <div class="color333 ml-50 mr-1">已选择</div>
                            <draggable v-model="selectedTags" animation="300" dragClass="dragClass" ghostClass="ghostClass"
                                chosenClass="chosenClass" @end="(val) => onEnd(val)">
                                <el-tag v-for="(tag, index) in selectedTags" :key="index" closable class="mx-8"
                                    @close="deleteTags(tag)">
                                    <span>{{ tag.label }}</span>
                                </el-tag>
                            </draggable>
                        </div>
                    </b-col>
                </b-row>
            </b-form>
        </validation-observer>
    </div>
</template>

<script>
import { addCustomer, checkEmail } from '@/api/modules/customer'
import flatPickr from 'vue-flatpickr-component'
import { Mandarin } from 'flatpickr/dist/l10n/zh.js';	//引入普通话语言包
import { get_tag_category } from '@/api/modules/setting'
import { mapState } from 'vuex'
import draggable from 'vuedraggable'
export default {
    components: {
        flatPickr,
        draggable
    },
    data() {
        this.pickrConfig = {
            dateFormat: 'Y-m-d',
            locale: localStorage.getItem('posbee_lang') === 'zh-hans' ? Mandarin : ''
        }
        return {
            form: {
                username: '',
                isOpenSms: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                birthday: '',
                sex: 1,
                tagList: [],
                email: ""
            },
            categoryArr: [],
            props: { multiple: true, value: 'tagId', label: 'tagName', children: 'tagList', emitPath: false },
            flag: false,
            showCascader: true,
            selectedTags: []
        }
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    mounted() {
        this.getTagCategoryList()
    },
    methods: {
        onEnd(){
            this.form.tagList = this.selectedTags.map(item => item.value)
        },
        getTagCategoryList() {
            get_tag_category({
                merchantId: this.userInfo.merchantId
            }).then(res => {
                this.categoryArr = res.map(item => {
                    item.tagName = item.categoryName
                    item.tagId = item.categoryId
                    item.tagList = item?.tagList || []
                    return item
                })
            })
        },
        resetForm() {
            this.form = {
                username: '',
                isOpenSms: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                email: "",
                birthday: '',
                tagList: [],
                sex: 1
            }
        },
        addCustomer() {
            this.$refs.addForm.validate().then(async (success) => {
                if (success) {
                    if (this.form.email) {
                        let res = await checkEmail({ email: this.form.email })
                        res?.code === 500 ? this.flag = true : this.flag = false
                    }
                    if (this.flag) {
                        return
                    }
                    const form = JSON.parse(JSON.stringify(this.form))
                    addCustomer(form).then(res => {
                        this.$message.success()
                        this.$emit('update:visible', false)
                    })
                }
            })
        },
        deleteTags(tag) {
            this.showCascader = false
            this.form.tagList.splice(this.form.tagList.indexOf(tag.value), 1);
            this.selectedTags.splice(this.selectedTags.indexOf(tag), 1);
            this.$nextTick(() => {
                this.showCascader = true
            })
        },
        handleChange() {
            this.selectedTags = []
            let arr = this.$refs.cascaderTag.getCheckedNodes({ leafOnly: true })
            arr.map(el => {
                let obj = {
                    value: el.value,
                    label: el.label
                }
                this.selectedTags.push(obj)
            })
        },
        handleRemove(tag) {
            this.$nextTick(() => {
                this.handleChange()
            })
        },
    },
}
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-flatpicker.scss';

::v-deep .el-cascader .el-cascader__tags {
    display: none !important;
}

.flatpickr-current-month .flatpickr-monthDropdown-months span,
.flatpickr-current-month .numInputWrapper span {
    display: block !important;
}
</style>
