<template>
    <Modal v-model="visible" :title="title" @confirm="submitFun" @cancel="cancel">
        <b-overlay :show="getLoading" rounded="lg">
            <div class="customer-box">
                <validation-observer ref="addForm" #default="{ invalid }">
                    <b-form class="mt-1">
                        <b-row>
                            <!-- Field: userName -->
                            <b-col cols="12" md="6" lg="6">
                                <validation-provider #default="{ errors }" :name="$t('customerName')" vid="customerName" rules="required|max:100">
                                    <b-form-group class="form-group-required" :label="$t('customerName')">
                                        <b-form-input id="customerName" v-model="form.username" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('customerName')" />
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </b-form-group>
                                </validation-provider>
                            </b-col>

                            <!-- Field: Mobile -->
                            <b-col cols="12" md="6" lg="6">
                                <validation-provider #default="{ errors }" :name="$t('mobile')" vid="mobile" rules="required">
                                    <b-form-group class="form-group-required" :label="$t('mobile')">
                                        <b-form-input
                                            id="mobile"
                                            v-model="form.mobile"
                                            :class="errors.length > 0 ? 'is-invalid' : null"
                                            :placeholder="$t('mobile')"
                                            type="number"
                                            :disabled="!!userId"
                                        />
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </b-form-group>
                                </validation-provider>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <validation-provider #default="{ errors }" :name="$t('email')" vid="email" rules="email">
                                    <b-form-group :label="$t('email')">
                                        <b-form-input id="email" v-model="form.email" @input="handleCheckEmail" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('email')" />
                                        <small class="text-danger">{{ errors[0] }}</small>
                                    </b-form-group>
                                </validation-provider>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('remark')">
                                    <b-form-input v-model="form.note" :placeholder="$t('remark')" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12">
                                <b-form-group label="Private Note">
                                    <b-form-input v-model="form.privateNote" placeholder="Private Note" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12">
                                <div class="title">
                                    {{ $t('addressInfo') }}
                                </div>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('addressLine1')">
                                    <b-form-input v-model="form.streetAddressOne" :placeholder="$t('addressLine1')" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('addressLine2')">
                                    <b-form-input v-model="form.streetAddressTwo" :placeholder="$t('addressLine2')" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('city')">
                                    <b-form-input v-model="form.city" :placeholder="$t('city')" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('stateProvince')">
                                    <b-form-input v-model="form.state" :placeholder="$t('stateProvince')" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('zipPostalCode')">
                                    <b-form-input v-model="form.zip" :placeholder="$t('zipPostalCode')" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('country2')">
                                    <b-form-input v-model="form.country" :placeholder="$t('country')" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12">
                                <div class="title">
                                    {{ $t('other') }}
                                </div>
                            </b-col>
                            <!-- Field: Contact Options  -->
                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('gender')">
                                    <div class="d-flex">
                                        <b-form-radio v-model="form.sex" name="gender-radios" :value="1">
                                            {{ $t('male') }}
                                        </b-form-radio>
                                        <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios" :value="2">{{ $t('female') }}</b-form-radio>
                                        <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios" :value="3">{{ $t('secrecy') }}</b-form-radio>
                                    </div>
                                </b-form-group>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('birthDate')">
                                    <flat-pickr v-model="form.birthday" class="form-control" :config="pickrConfig" placeholder="YYYY-MM-DD" />
                                </b-form-group>
                            </b-col>

                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('openSMS')">
                                    <div class="d-flex">
                                        <b-form-radio v-model="form.isOpen" name="some-radios" :value="1">
                                            {{ $t('Yes') }}
                                        </b-form-radio>
                                        <b-form-radio v-model="form.isOpen" style="margin-left: 20px" name="some-radios" :value="0">
                                            {{ $t('No') }}
                                        </b-form-radio>
                                    </div>
                                </b-form-group>
                            </b-col>

                            <!-- Field: Mobile -->
                            <b-col cols="12" md="6" lg="6">
                                <b-form-group :label="$t('customerTags')">
                                    <el-cascader
                                        ref="cascaderTag"
                                        class="w-100"
                                        v-model="form.tagList"
                                        :options="categoryArr"
                                        :props="props"
                                        :show-all-levels="false"
                                        collapse-tagList
                                        v-if="showCascader"
                                        :placeholder="$t('addTag')"
                                        @change="handleChange"
                                        @remove-tag="handleRemove"
                                    ></el-cascader>
                                </b-form-group>
                                <!-- 展示标签 -->
                                <!--                                <div class="d-flex align-items-center mt-2" v-if="form.tagList.length">
                                    <div class="color333 ml-50 mr-1">{{ $t('hasSelectedNum') }}</div>
                                    <draggable v-model="selectedTags" animation="300" dragClass="dragClass" ghostClass="ghostClass" chosenClass="chosenClass" @end="(val) => onEnd(val)">
                                        <el-tag v-for="(tag, index) in selectedTags" :key="index" closable class="mx-8" @close="deleteTags(tag)">
                                            <span>{{ tag.label }}</span>
                                        </el-tag>
                                    </draggable>
                                </div>-->
                            </b-col>
                        </b-row>
                    </b-form>
                </validation-observer>
            </div>
        </b-overlay>
    </Modal>
</template>

<script>
import { add_customer, update_customer, get_customer_detail, check_email } from '@/api/modules/customer';
import flatPickr from 'vue-flatpickr-component';
import { Mandarin } from 'flatpickr/dist/l10n/zh.js'; //引入普通话语言包
import { get_tag_category } from '@/api/modules/setting';
import { mapState } from 'vuex';
import draggable from 'vuedraggable';
export default {
    props: {
        title: {
            type: String,
            default: ''
        },
        userId: {
            type: Number,
            default: null
        }
    },
    components: {
        flatPickr,
        draggable
    },
    data() {
        this.pickrConfig = {
            dateFormat: 'Y-m-d',
            locale: localStorage.getItem('posbee_lang') === 'zh-hans' ? Mandarin : ''
        };
        return {
            visible: false,
            getLoading: false,
            form: {
                username: '',
                isOpen: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                note: '',
                privateNote: '',
                birthday: '',
                streetAddressOne: '',
                streetAddressTwo: '',
                city: '',
                state: '',
                zip: '',
                country: '',
                sex: 1,
                tagList: [],
                email: ''
            },
            categoryArr: [],
            props: { multiple: true, value: 'tagId', label: 'tagName', children: 'tagList', emitPath: false },
            showCascader: true,
            selectedTags: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    watch: {
        visible: {
            handler(newVal) {
                if (!newVal) {
                    this.resetForm();
                }
                if (newVal && this.userId) {
                    this.getDetail();
                }
            }
        }
    },
    mounted() {
        this.getTagCategoryList();
    },
    methods: {
        //用户详情
        getDetail() {
            this.getLoading = true;
            let params = {
                userId: this.userId,
                merchantId: this.userInfo.merchantId
            };
            get_customer_detail(params)
                .then((res) => {
                    this.form.username = res.username;
                    this.form.mobile = res.mobile;
                    this.form.birthday = res.birthday ? res.birthday : '';
                    this.form.sex = res.sex;
                    this.form.isOpen = res.smsOpen;
                    this.form.email = res.email;
                    this.form.note = res.note;
                    this.form.privateNote = res.privateNote;
                    this.form.streetAddressOne = res.streetAddressOne;
                    this.form.streetAddressTwo = res.streetAddressTwo;
                    this.form.city = res.city;
                    this.form.state = res.state;
                    this.form.zip = res.zip;
                    this.form.country = res.country;
                    this.form.tagList = res.userTagVOList
                        ?.map((x) => {
                            return this.selectLable(x.tag, this.categoryArr);
                        })
                        .filter((x) => x);

                    setTimeout(() => {
                        let arr = this.$refs.cascaderTag.getCheckedNodes({ leafOnly: true }).map((el) => {
                            return {
                                value: el.value,
                                label: el.label
                            };
                        });
                        this.selectedTags = this.form.tagList.map((id) => arr.find((item) => item.value === id)).filter((x) => x);
                    }, 500);
                })
                .finally(() => {
                    this.getLoading = false;
                });
        },
        //标签列表
        getTagCategoryList() {
            get_tag_category({
                merchantId: this.userInfo.merchantId
            }).then((res) => {
                this.categoryArr = res.map((item) => {
                    item.tagName = item.categoryName;
                    item.tagId = item.categoryId;
                    item.tagList = item?.tagList || [];
                    return item;
                });
            });
        },
        //保存
        submitFun({ hideModal, showSubmitLoading }) {
            this.$refs.addForm.validate().then(async (success) => {
                if (success) {
                    if (this.userId) {
                        //编辑
                        this.updateCustomer(hideModal, showSubmitLoading);
                    } else {
                        //新增
                        this.addCustomer(hideModal, showSubmitLoading);
                    }
                }
            });
        },
        //新增
        addCustomer(hideModal, showSubmitLoading) {
            showSubmitLoading(true);
            add_customer({
                birthday: this.form.birthday ? `${this.form.birthday} 12:00:00` : '',
                isOpenSms: this.form.isOpen,
                username: this.form.username,
                tags: this.form.tagList.join(','),
                sex: this.form.sex,
                //v1.0.1新增
                merchantId: this.userInfo.merchantId,
                mobile: this.form.mobile,
                email: this.form.email,
                note: this.form.note,
                privateNote: this.form.privateNote,
                streetAddressOne: this.form.streetAddressOne,
                streetAddressTwo: this.form.streetAddressTwo,
                city: this.form.city,
                state: this.form.state,
                zip: this.form.zip,
                country: this.form.country
            })
                .then((res) => {
                    this.$message.success();
                    this.$emit('confirm');
                    hideModal();
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        //修改
        updateCustomer(hideModal, showSubmitLoading) {
            showSubmitLoading(true);
            update_customer({
                // ...this.form,
                birthday: this.form.birthday ? `${this.form.birthday} 12:00:00` : '',
                isOpen: this.form.isOpen,
                userId: this.userId,
                userName: this.form.username,
                tags: this.form.tagList.join(','),
                sex: this.form.sex,
                mobile: this.form.mobile,
                //v1.0.1新增
                merchantId: this.userInfo.merchantId,
                email: this.form.email,
                note: this.form.note,
                privateNote: this.form.privateNote,
                streetAddressOne: this.form.streetAddressOne,
                streetAddressTwo: this.form.streetAddressTwo,
                city: this.form.city,
                state: this.form.state,
                zip: this.form.zip,
                country: this.form.country
            })
                .then((res) => {
                    this.$message.success();
                    this.$emit('confirm');
                    hideModal();
                    this.resetForm();
                })
                .finally(() => {
                    showSubmitLoading(false);
                });
        },
        onEnd() {
            this.form.tagList = this.selectedTags.map((item) => item.value);
        },
        selectLable(tag, data) {
            // 根据name返回id
            for (let i = 0; i < data.length; i++) {
                if (data[i].tagName == tag) {
                    return data[i].tagId;
                } else if (data[i].tagList && data[i].tagList.length > 0) {
                    let dd = this.selectLable(tag, data[i].tagList);
                    if (dd) {
                        return dd;
                    }
                }
            }
        },
        handleCheckEmail(val) {
            this.debounceFun(() => {
                check_email({ email: val })
                    .then((res) => {
                        this.emailCheck = true;
                    })
                    .catch((err) => {
                        this.emailCheck = false;
                    });
            }, 600)();
        },
        //重置
        resetForm() {
            this.form = {
                username: '',
                isOpen: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                note: '',
                privateNote: '',
                birthday: '',
                streetAddressOne: '',
                streetAddressTwo: '',
                city: '',
                state: '',
                zip: '',
                country: '',
                sex: 1,
                tagList: [],
                email: ''
            };
        },

        //取消
        cancel() {
            this.visible = false;
            this.resetForm();
        },

        //删除标签
        deleteTags(tag) {
            this.showCascader = false;
            this.form.tagList.splice(this.form.tagList.indexOf(tag.value), 1);
            this.selectedTags.splice(this.selectedTags.indexOf(tag), 1);
            this.$nextTick(() => {
                this.showCascader = true;
            });
        },
        handleChange() {
            this.selectedTags = [];
            let arr = this.$refs.cascaderTag.getCheckedNodes({ leafOnly: true });
            arr.map((el) => {
                let obj = {
                    value: el.value,
                    label: el.label
                };
                this.selectedTags.push(obj);
            });
        },
        handleRemove(tag) {
            this.$nextTick(() => {
                this.handleChange();
            });
        }
    }
};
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

.customer-box {
    height: 500px;
    overflow-y: scroll;
    overflow-x: hidden;
    .title {
        background: #f5f5f5;
        padding: 10px 20px;
        margin: 20px 0;
        box-sizing: border-box;
    }
}
</style>
