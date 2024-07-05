<template>
    <div>
        <div class="d-flex">
            <h4 class="mb-0 ml-50">{{ $t('customerContacts') }}</h4>
        </div>

        <validation-observer ref="addForm" #default="{ invalid }">
            <b-form class="mt-1" @submit.prevent="addCustomerBatch">
                <b-row>
                    <!-- Field: Mobile -->
                    <b-col cols="12" md="12" lg="12">
                        <validation-provider #default="{ errors }" :name="$t('customerContacts')" vid="customerContacts" rules="required">
                            <b-form-group>
                                <b-form-textarea v-model="form.mobiles" :class="errors.length > 0 ? 'is-invalid' : null" :placeholder="$t('customerEnterPlaceholder')" rows="5" />
                                <small class="text-danger">{{ errors[0] }}</small>
                            </b-form-group>
                        </validation-provider>
                    </b-col>
                </b-row>

                <!-- Header: Personal Info -->
                <div class="d-flex mt-2">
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
                        <div class="d-flex align-items-center mt-2" v-if="form.tags.length">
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
    </div>
</template>

<script>
import { addCustomerBatch } from '@/api/modules/customer';
import { get_tag_category } from '@/api/modules/setting';
import flatPickr from 'vue-flatpickr-component';
import { mapState } from 'vuex';
import draggable from 'vuedraggable';

export default {
    components: {
        flatPickr,
        draggable
    },
    data() {
        return {
            form: {
                mobiles: '',
                merchantId: this.$store.state.user.userInfo.merchantId,
                tags: []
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
    mounted() {
        this.getTagCategoryList();
    },
    methods: {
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
        handleChange(val) {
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
        },
        resetForm() {
            this.form = {
                mobiles: '',
                birthday: '',
                merchantId: this.$store.state.user.userInfo.merchantId,
                tags: []
            };
        },
        addCustomerBatch() {
            this.$refs.addForm.validate().then((success) => {
                if (success) {
                    const form = JSON.parse(JSON.stringify(this.form));
                    form.mobiles = form.mobiles
                        .replace(/，/gi, ',')
                        .split(',')
                        .filter((el) => el);
                    addCustomerBatch({
                        mobileList: form.mobiles,
                        tagList: form.tags,
                        //v1.0.1新增
                        merchantId: this.userInfo.merchantId
                    }).then((res) => {
                        this.$message.success();
                        this.$emit('update:visible', false);
                    });
                }
            });
        }
    }
};
</script>

<style lang="scss">
@import '@core/scss/vue/libs/vue-flatpicker.scss';
</style>
