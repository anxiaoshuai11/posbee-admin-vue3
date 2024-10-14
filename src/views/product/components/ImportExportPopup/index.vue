<template>
    <PSidebar style="background-color: #ffffff" :visible.sync="visible" :title="$t('importAndExport')" @cancel="closePopup" pSideBarType="close">
        <b-row class="d-flex justify-content-center">
            <b-col lg="10" md="10" sm="12" class="pt-20">
                <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" removePaddingX>
                    <template slot="right">
                        <SubmitButton :loading="exportLoading" variant="success" :loadingText="$t('exporting')" :text="$t('exportMenu')" @click="menuExportFun" />
                    </template>
                </Tab>
                <ImportMenu v-if="activeIndex === 0"></ImportMenu>
                <ImportMealImage v-if="activeIndex === 1" @closePopup="closePopup"></ImportMealImage>
            </b-col>
        </b-row>
    </PSidebar>
</template>

<script>
import ImportMenu from './ImportMenu';
import ImportMealImage from './ImportMealImage';
import { mapState } from 'vuex';
import { menu_product_export, menu_export_stage, menu_export_result } from '@/api/modules/product';
import { exportFileFun } from '@/utils/export';
import i18n from '@/libs/i18n';

export default {
    components: {
        ImportMenu,
        ImportMealImage
    },
    data() {
        return {
            visible: false,
            tabArr: [{ text: i18n.t('importMenu') }, { text: i18n.t('importMenuImg') }],
            activeIndex: 0,
            exportLoading: false,
            pollingInterval: null //轮询定时器
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.activeIndex = 0;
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
            this.$bus.$emit('menuTableList');
            this.$bus.$emit('getMealPage');
            this.$bus.$emit('getMenuChildList');
            this.$bus.$emit('materialPageList');
        },
        async menuExportFun() {
            const { merchantId } = this.merchantDetail;
            this.exportLoading = true;
            await menu_product_export(merchantId)
                .then((response) => {
                    this.getMenuExportStageFun();
                    // exportFileFun(response, `Menu_export_${this.merchantDetail.merchantName}.xlsx`);
                })
                .catch((err) => {
                    this.exportLoading = false;
                });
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
