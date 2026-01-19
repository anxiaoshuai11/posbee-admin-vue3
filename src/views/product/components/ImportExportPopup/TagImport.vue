<template>
    <Modal style="background-color: #ffffff" v-model="visible" :title="$t('customerTagImport')" @cancel="closePopup" pSideBarType="close" :hideFooter="true">
        <b-row class="d-flex justify-content-center">
            <b-col class="pt-20">
                <ImportTag></ImportTag>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import ImportTag from './ImportTag';

import { mapState } from 'vuex';
import { tag_import_sync, menu_export_stage, menu_export_result } from '@/api/modules/product';
import { exportFileFun } from '@/utils/export';

export default {
    components: {
        ImportTag
    },
    data() {
        return {
            visible: false,
            exportLoading: false,
            pollingInterval: null //轮询定时器
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    mounted() {
        // 监听关闭事件
        this.$bus.$on('closeTagImportModal', this.closePopup);
    },
    beforeDestroy() {
        // 移除事件监听
        this.$bus.$off('closeTagImportModal', this.closePopup);
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                let initArr = ['importType', 'importProgress', 'fileList', 'importStatus', 'step'];
                initArr.map((name) => {
                    this[name] = this.$options.data()[name];
                });
            }
        }
    },
    methods: {
        closePopup() {
            this.visible = false;
            this.$emit('closePopup');
            this.$bus.$emit('menuTableList');
            this.$bus.$emit('getMealPage');
            this.$bus.$emit('getMenuChildList');
            this.$bus.$emit('materialPageList');
        },

        //获取状态
        getMenuExportStageFun() {
            const { merchantId } = this.merchantDetail;
            menu_export_stage(merchantId)
                .then((data) => {
                    if (data === -1) {
                        //导出失败
                        this.exportLoading = false;
                        this.$message.error('System error');
                    } else if (data === 2) {
                        //完成
                        this.getMenuExportResultFun();
                    } else {
                        setTimeout(() => {
                            this.getMenuExportStageFun();
                        }, 2000);
                    }
                })
                .catch((err) => {
                    this.exportLoading = false;
                });
        },
        //获取文件加
        getMenuExportResultFun() {
            const { merchantId } = this.merchantDetail;
            menu_export_result(merchantId)
                .then((res) => {
                    exportFileFun(res, `Menu_export_${this.merchantDetail.merchantName}.xlsx`);
                    this.exportLoading = false;
                })
                .catch((err) => {
                    this.exportLoading = false;
                });
        }
    }
};
</script>

<style lang="scss" scoped></style>
