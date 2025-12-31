<template>
    <PSidebar style="background-color: #ffffff" :visible.sync="visible" :title="$t('multLangImport')" @cancel="closePopup" pSideBarType="close">
        <b-row class="d-flex justify-content-center">
            <b-col lg="10" md="10" sm="12" class="pt-20">
                <div class="d-flex flex-column align-items-center mt-10vh">
                    <PDragUpload ref="fileUpload" folder="uploadExcel/language" :fileList.sync="fileList" :limit="2" replace>
                        <template slot="upload-text">
                            <div class="el-upload__text mt-20" v-html="`${$t('template.importToolTip')}`"></div>
                        </template>
                    </PDragUpload>
                    <div class="mt-40">
                        <span class="color999">{{ $t('template.importingTip') }}</span>
                        <a href="javascript:void(0)" @click="downloadTemplate">{{ $t('downMultLang') }}</a>
                    </div>
                    <b-button class="px-40 mt-90" variant="primary" :disabled="nextDisabled" @click="uploadFun">{{ $t('importAndGo') }}</b-button>
                </div>
            </b-col>
        </b-row>
    </PSidebar>
</template>

<script>
import { mapState } from 'vuex';
import { language_import, language_export } from '@/api/modules/language';
import { exportFileFun } from '@/utils/export';

export default {
    data() {
        return {
            visible: false,
            fileList: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        nextDisabled() {
            return !(this.fileList[0] && this.fileList[0].hasOwnProperty('name'));
        }
    },
    watch: {
        visible(newVal) {
            if (newVal) {
                this.fileList = [];
            }
        }
    },
    methods: {
        downloadTemplate() {
            const { merchantId } = this.merchantDetail;
            language_export(merchantId).then((response) => {
                exportFileFun(response, 'language.xlsx');
            });
        },
        closePopup() {
            this.visible = false;
        },
        uploadFun() {
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: this.$t('importantTitle'),
                content: this.$t('template.importReplace'),
                confirmText: this.$t('confirmUpload'),
                confirmCallback: ({ hideModal, showSubmitLoading }) => {
                    showSubmitLoading(true);
                    const { merchantId } = this.merchantDetail;
                    let fileName = this.fileList[0]?.file?.name.split('.')[0];
                    let formData = new FormData();
                    formData.append('file', this.fileList[0].file, fileName);

                    language_import(merchantId, formData)
                        .then((res) => {
                            this.$message.success();
                            this.visible = false;
                            hideModal();
                            showSubmitLoading(false);
                            // 触发导入成功事件
                            this.$emit('import-success');
                        })
                        .catch((err) => {
                            showSubmitLoading(false);
                        });
                }
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.mt-90 {
    margin-top: 90px;
}

.mt-10vh {
    margin-top: 10vh;
}
</style>
