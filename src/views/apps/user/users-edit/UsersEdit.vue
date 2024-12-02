<template>
    <Modal v-model="visible" :title="$t('editCustomer')" @cancel="cancel" @confirm="updateCustomer">
        <validation-observer ref="addForm" #default="{ invalid }">
            <b-form class="mt-1" @submit.prevent="updateCustomer">
                <b-row>
                    <!-- Field: Username -->
                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('userName')" vid="username" rules="required">
                            <b-form-group :label="$t('userName')">
                                <b-form-input id="username" v-model="form.username" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('userName')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <!-- Field: Mobile -->
                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('mobile')" vid="mobile" rules="">
                            <b-form-group :label="$t('mobile')">
                                <b-form-input id="mobile" v-model="form.mobile" disabled :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('mobile')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>

                    <!-- Field: email -->
                    <b-col cols="12" md="6" lg="6">
                        <validation-provider #default="{ errors }" :name="$t('email')" vid="email" rules="email">
                            <b-form-group :label="$t('email')">
                                <b-form-input id="email" v-model="form.email" @input="handleCheckEmail" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('email')" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                    <!--Birth Date-->
                    <b-col cols="12" md="6" lg="6">
                        <b-form-group :label="$t('birthDate')">
                            <flat-pickr v-model="form.birthday" class="form-control" :config="{ dateFormat: 'Y-m-d' }" placeholder="YYYY-MM-DD" />
                        </b-form-group>
                    </b-col>

                    <!-- Field: Contact Options -->
                    <!--Gender-->
                    <b-col cols="12" md="6" lg="6">
                        <b-form-group>
                            <div class="d-flex mt-1">
                                <div class="mr-2">{{ $t('gender') }}</div>
                                <!--Male-->
                                <b-form-radio v-model="form.sex" name="gender-radios" :value="1">
                                    {{ $t('male') }}
                                </b-form-radio>
                                <!--Female-->
                                <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios" :value="2">
                                    {{ $t('female') }}
                                </b-form-radio>
                                <!--secrecy-->
                                <b-form-radio v-model="form.sex" style="margin-left: 20px" name="gender-radios" :value="3">
                                    {{ $t('secrecy') }}
                                </b-form-radio>
                            </div>
                        </b-form-group>
                    </b-col>

                    <b-col cols="12" md="6" lg="6">
                        <b-form-group>
                            <div class="d-flex mt-1">
                                <div class="mr-2">{{ $t('openSMS') }}</div>
                                <b-form-radio v-model="form.isOpenSms" name="some-radios" :value="1">
                                    {{ $t('Yes') }}
                                </b-form-radio>
                                <b-form-radio v-model="form.isOpenSms" style="margin-left: 20px" name="some-radios" :value="0">
                                    {{ $t('No') }}
                                </b-form-radio>
                            </div>
                        </b-form-group>
                    </b-col>
                </b-row>

                <!-- Header: Personal Info -->
                <div class="d-flex mt-2">
                    <!-- <feather-icon icon="TagIcon" size="19" /> -->
                    <!--Customer Tags-->
                    <h4 class="mb-0 ml-50">{{ $t('customerTags') }}</h4>
                </div>

                <b-row class="mt-1">
                    <!-- Field: Mobile -->
                    <b-col cols="12">
                        <el-cascader
                            ref="cascaderTag"
                            class="w-100"
                            v-model.sync="form.tags"
                            :options="categoryArr"
                            :props="props"
                            :show-all-levels="false"
                            collapse-tags
                            v-if="showCascader"
                            :placeholder="$t('addTag')"
                            @change="handleChange"
                            @remove-tag="handleRemove"
                        ></el-cascader>
                        <!-- 展示标签 -->
                        <div class="d-flex align-items-center mt-2" v-if="selectedTags.length">
                            <div class="color333 ml-50 mr-1">已选择</div>
                            <draggable v-model="selectedTags" animation="300" dragClass="dragClass" ghostClass="ghostClass" chosenClass="chosenClass" @end="(val) => onEnd(val)">
                                <el-tag v-for="(tag, index) in selectedTags" :key="index" closable class="mx-8" @close="deleteTags(tag)">
                                    <span>{{ tag.label }}</span>
                                </el-tag>
                            </draggable>
                        </div>
                    </b-col>
                </b-row>
            </b-form>
        </validation-observer>
        <!-- <div slot="footer">
            <b-button variant="outline-secondary" class="mb-1 mb-sm-0 mr-0 mr-sm-1"
                :block="$store.getters['app/currentBreakPoint'] === 'xs'" @click="visible = false">
                {{ $t('cancel') }}
            </b-button>
            <b-button variant="primary" :block="$store.getters['app/currentBreakPoint'] === 'xs'" @click="updateCustomer">
                {{ $t('save') }}
            </b-button>
        </div> -->
    </Modal>
</template>

<script>
import { updateCustomer, getCustomerDetail, checkEmail } from '@/api/modules/customer';
import { get_tag_category } from '@/api/modules/setting';
import { mapState } from 'vuex';
import flatPickr from 'vue-flatpickr-component';
import draggable from 'vuedraggable';
export default {
    components: {
        flatPickr,
        draggable
    },
    props: {
        updateId: {
            type: [Number, String],
            default: ''
        }
    },
    data() {
        return {
            form: {
                username: '',
                isOpenSms: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                birthday: '',
                sex: 1,
                tags: []
            },
            visible: false,
            emailCheck: true,
            categoryArr: [],
            props: { multiple: true, value: 'tagId', label: 'tagName', children: 'tagList', emitPath: false },
            showCascader: true,
            selectedTags: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    mounted() {
        this.getTagCategoryList();
    },
    methods: {
        getCustomerDetail(id) {
            let params = {
                userId: id ? id : this.updateId,
                merchantId: this.userInfo.merchantId
            };
            getCustomerDetail(params).then((res) => {
                this.form.username = res.username;
                this.form.mobile = res.mobile;
                this.form.birthday = res.birthday ? res.birthday : '';
                this.form.sex = res.sex;
                this.form.isOpenSms = res.smsOpen;
                this.form.email = res.email;
                this.form.tags = res.userTagVOList?.map((x) => {
                    return this.selectLable(x.tag, this.categoryArr);
                });
                this.$nextTick(() => {
                    let arr = this.$refs.cascaderTag.getCheckedNodes({ leafOnly: true }).map((el) => {
                        return {
                            value: el.value,
                            label: el.label
                        };
                    });
                    this.selectedTags = this.form.tags.map((id) => arr.find((item) => item.value === id));
                });
            });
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
        updateCustomer({ hideModal, showSubmitLoading }) {
            let curPage = this.$router.currentRoute.path;
            this.$refs.addForm.validate().then((success) => {
                if (success) {
                    if (!this.emailCheck) {
                        return;
                    }
                    showSubmitLoading(true);
                    updateCustomer({
                        birthday: `${this.form.birthday} 12:00:00`,
                        isOpen: this.form.isOpenSms,
                        userId: this.updateId,
                        userName: this.form.username,
                        tags: this.form.tags?.join(','),
                        sex: this.form.sex,
                        //v1.0.1新增
                        merchantId: this.userInfo.merchantId,
                        email: this.form.email
                    }).then((res) => {
                        this.$message.success();
                        showSubmitLoading(false);
                        if (curPage.includes('list')) {
                            this.$bus.$emit('customerList');
                        } else {
                            this.$bus.$emit('customerDetail');
                        }
                        hideModal();
                    });
                }
            });
        },
        handleCheckEmail(val) {
            this.debounceFun(() => {
                checkEmail({ email: val })
                    .then((res) => {
                        this.emailCheck = true;
                    })
                    .catch((err) => {
                        this.emailCheck = false;
                    });
            }, 600)();
        },
        cancel() {
            (this.form = {
                username: '',
                isOpenSms: 1,
                merchantId: this.$store.state.user.userInfo.merchantId,
                mobile: '',
                birthday: '',
                sex: 1,
                tags: []
            }),
                (this.visible = false);
        },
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
        deleteTags(tag) {
            this.showCascader = false;
            this.form.tags.splice(this.form.tags.indexOf(tag.value), 1);
            this.selectedTags.splice(this.selectedTags.indexOf(tag), 1);
            this.$nextTick(() => {
                this.showCascader = true;
            });
        },
        handleRemove(tag) {
            this.$nextTick(() => {
                this.handleChange();
            });
        },
        onEnd() {
            this.form.tags = this.selectedTags.map((item) => item.value);
        }
    }
};
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-flatpicker.scss';
</style>
