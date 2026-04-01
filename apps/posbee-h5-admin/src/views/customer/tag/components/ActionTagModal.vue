<template>
    <Modal v-model="visible" :title="modalTitle" size="lg" @confirm="submitFun" @cancel="visible = false">
        <validation-observer ref="tagRules" tag="form">
            <b-row class="mb-20 d-flex justify-content-center">
                <b-col lg="7" md="12" sm="12">
                    <!--标签分类-->
                    <b-form-group :label="$t('labelClassification')">
                        <validation-provider #default="{ errors }" :name="$t('labelClassification')" vid="classification" rules="required">
                            <b-input-group :class="errors.length > 0 ? 'is-invalid' : null">
                                <b-form-input v-model="categoryName" :disabled="disableCategory" :placeholder="$t('enterCategoryName')" />
                            </b-input-group>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-group>
                    <!--标签选项-->
                    <b-form-group :label="$t('placeholder.tagOption')">
                        <div v-for="(item, index) in tagList" :key="index" class="d-flex align-items-center mb-16">
                            <div class="tag d-flex align-items-center" style="width: 80%">
                                <b-form-input v-model="item.tagName" :placeholder="$t('tag')" />
                                <div class="w-lg-112 w-md-90 d-flex ml-1 justify-content-between">
                                    <div class="border-btn" @click="addNewTagFun">
                                        <feather-icon size="20" icon="PlusIcon" />
                                    </div>
                                    <div class="border-btn" @click="deleteTagFun(index)" v-show="tagList.length > 1">
                                        <feather-icon size="20" icon="XIcon" />
                                    </div>
                                </div>
                            </div>
                            <MoveSort class="ml-20" v-model="tagList" :index="index" @change=""></MoveSort>
                        </div>
                    </b-form-group>
                    <!--标签框颜色-->
                    <b-form-group :label="$t('labelFrameColor')">
                        <validation-provider #default="{ errors }" :name="$t('labelFrameColor')" vid="color" rules="required">
                            <div class="block">
                                <el-color-picker v-model="tagColor" :predefine="colorList"></el-color-picker>
                            </div>
                            <small class="text-danger">{{ errors[0] }}</small>
                        </validation-provider>
                    </b-form-group>
                </b-col>
            </b-row>
        </validation-observer>
    </Modal>
</template>

<script>
import { required, email } from '@validations';
import { mapState } from 'vuex';
import { creat_tag_category, edit_category_tag } from '@/api/modules/setting';

export default {
    props: {
        disableCategory: {
            type: Boolean,
            default: false
        },
        curCategory: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            visible: false,
            categoryName: '',
            tagList: [{ tagName: '' }],
            //标签颜色
            tagColor: '#695AFF'
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['colorList']),
        modalTitle() {
            //编辑标签分类/新建标签分类
            return this.curCategory.categoryName ? this.$t('editTagClassification') : this.$t('addTagClassification');
        }
    },
    watch: {
        category(newVal) {
            this.$nextTick(() => {
                if (newVal.length > 30) {
                    this.categoryName = newVal.substring(0, 30);
                }
            });
        },
        visible(newVal) {
            const { curCategory } = this;
            if (newVal && curCategory?.color) {
                this.tagList = curCategory.tagList?.length > 0 ? curCategory.tagList : [{ tagName: '' }];
                this.categoryName = curCategory?.categoryName;
                this.tagColor = curCategory.color;
            }
            if (!newVal) {
                Object.assign(this.$data, this.$options.data());
            }
        }
    },
    created() {},
    methods: {
        submitFun({ showSubmitLoading }) {
            this.$refs['tagRules'].validate().then((success) => {
                if (!success) {
                    return;
                }
                showSubmitLoading(true);
                let params = {
                    categoryName: this.categoryName,
                    color: this.tagColor,
                    merchantId: this.merchantDetail.merchantId
                };
                //编辑
                if (this.curCategory.categoryName) {
                    params.categoryId = this.curCategory.categoryId || 0;
                    params.tagInfoList = [
                        ...this.tagList.map((item, index) => {
                            item.sort = index + 1;
                            item.tagId = item.tagId || '';
                            return item;
                        })
                    ];
                    edit_category_tag(params)
                        .then(() => {
                            this.$bus.$emit('updateTagCategoryList');
                            this.$message.success();
                            this.visible = false;
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                } else {
                    //添加
                    let tagList = this.tagList.filter((item) => item.tagName.trim());
                    params.tagList = tagList.map((item) => {
                        return item.tagName;
                    });

                    creat_tag_category(params)
                        .then(() => {
                            this.visible = false;
                            this.$bus.$emit('updateTagCategoryList');
                            this.$message.success();
                        })
                        .finally(() => {
                            showSubmitLoading(false);
                        });
                }
            });
        },
        addNewTagFun() {
            this.tagList.push({ tagName: '' });
        },
        deleteTagFun(index) {
            if (this.tagList.length === 1) {
                return;
            }
            this.tagList = this.tagList?.filter((item, i) => index !== i);
        },
        moveTopFun(index) {
            let curTag = this.tagList[index];
            let preTag = this.tagList[index - 1];
            this.tagList = this.tagList.map((item, i) => {
                if (index - 1 === i) {
                    item = curTag;
                }
                if (index === i) {
                    item = preTag;
                }
                return item;
            });
        },
        moveBottomFun(index) {
            let curTag = this.tagList[index];
            let nextTag = this.tagList[index + 1];
            this.tagList = this.tagList.map((item, i) => {
                if (index === i) {
                    item = nextTag;
                }
                if (index + 1 === i) {
                    item = curTag;
                }
                return item;
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.tag {
    padding: 0.57rem 2.28rem 0.57rem 0.85rem;
    background-color: #fafaff;
    &-add {
        width: 1.14rem;
        height: 1.14rem;
        margin-left: 8%;
        cursor: pointer;
        &:hover {
            transform: scale(1.3);
        }
    }
    &-close {
        width: 1.14rem;
        height: 1.14rem;
        margin-left: 8%;
        cursor: pointer;
        &:hover {
            transform: scale(1.3);
        }
    }
}
.moveImg {
    width: 0.78rem;
    height: 0.78rem;
    margin: 0;
    cursor: pointer;
    &:hover {
        transform: scale(1.3);
    }
}
</style>
