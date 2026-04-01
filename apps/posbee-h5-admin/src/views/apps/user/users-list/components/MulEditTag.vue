<template>
    <Modal v-model="visible" :title="$t('mulEditTag')" @confirm="batchEditUserTag" @cancel="visible = false">
        <div class="mul-edit-tag-content">
            <div class="mul-edit-tag-content-item">
                <div class="mb-12 selectEdCustom">{{ langReplace($t('selectEdCustom'), [selectedIds.length, selectedIds.length > 1 ? 's' : '']) }}</div>
                <div class="mul-edit-tag-content-item-label mb-12">
                    {{ $t('customerTags') }}
                </div>
                <div>
                    <p-cascader
                        ref="cascaderTag"
                        class="w-100"
                        :options="categoryArr"
                        :props="props"
                        v-model="selectedTags"
                        :show-all-levels="false"
                        collapse-tagList
                        :placeholder="$t('addTag')"
                    ></p-cascader>
                </div>
                <div class="mt-40 selectTagFun d-flex">
                    <div class="mr-10">{{ $t('selectTagWay') }}</div>
                    <b-form-radio-group v-model="selectedMode" :options="modeOptions" />
                </div>
            </div>
        </div>
    </Modal>
</template>
<script>
import { get_tag_category } from '@/api/modules/setting';
import i18n from '@/libs/i18n';
import { mapState } from 'vuex';
import { batch_edit_user_tag } from '@/api/modules/user';
import { langReplace } from '@/utils/tools';
export default {
    props: {
        selectedIds: {
            type: Array,
            default: () => []
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    data() {
        this.modeOptions = [
            { text: i18n.t('addTagOption'), value: 1 },
            { text: i18n.t('replaceTagOption2'), value: 2 }
        ];
        return {
            visible: false,
            props: { multiple: true, value: 'tagId', label: 'tagName', children: 'tagList', emitPath: false },
            categoryArr: [],
            showCascader: true,
            selectedTags: [],
            selectedMode: 1
        };
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.getTagCategoryList();
                } else {
                    this.selectedTags = [];
                    this.selectedMode = 1;
                }
            }
        }
    },

    methods: {
        open() {
            this.visible = true;
        },
        //标签列表
        getTagCategoryList() {
            get_tag_category({
                merchantId: this.merchantDetail.merchantId
            }).then((res) => {
                this.categoryArr = res.map((item) => {
                    item.tagName = item.categoryName;
                    item.tagId = item.categoryId;
                    item.tagList = item?.tagList || [];
                    return item;
                });
            });
        },
        batchEditUserTag() {
            this.debounceFun(() => {
                batch_edit_user_tag({
                    userIds: this.selectedIds,
                    tagIds: this.selectedTags,
                    merchantId: this.merchantDetail.merchantId,
                    organizationId: this.merchantDetail.organizationId,
                    importMode: this.selectedMode
                }).then((res) => {
                    this.$message.success(this.$t('editTagSuccess'));
                    this.visible = false;
                    // 重置选择框
                    this.$emit('reset-selection');
                });
            }, 500)();
        }
    }
};
</script>
<style lang="scss" scoped>
.mul-edit-tag-content-item-label {
    font-weight: bold;
}
.selectEdCustom {
    margin: 10px 0 50px 0;
}
.selectTagFun ::v-deep .custom-control-inline {
    margin-bottom: 10px;
}
</style>
