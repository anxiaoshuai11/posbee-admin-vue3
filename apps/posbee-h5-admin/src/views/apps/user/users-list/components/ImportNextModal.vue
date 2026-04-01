<template>
    <Modal v-model="visible" :title="$t('customerInfoImport')">
        <!-- 进度条 -->
        <div class="mt-3 mb-3" v-show="result.progress < 100">
            <p class="mb-2">{{ $t('waitInfoImport') }}</p>
            <b-progress :value="`${result.progress}%`" show-value animated height="20px" />
        </div>
        <!-- 导入完成没表格 -->
        <div class="success-no-table" v-show="result.progress == 100 && result.otherInfoList.length === 0">
            <i class="el-icon-success fs-32 mb-24"></i>
            <div class="fs-24 mb-24">{{ $t('importComplete') }}</div>
            <div class="mb-24" v-html="langReplaceColor($t('totalImportItems'), String([result.successCount]))"></div>
            <b-button class="mt-90" variant="primary" @click="visible = false">{{ $t('closeModals') }}</b-button>
        </div>
        <!-- 导入完成有表格 -->
        <div v-show="result.progress == 100 && result.otherInfoList.length > 0">
            <div class="d-flex align-items-center py-32 border-b">
                <i class="el-icon-success fs-32 mr-20"></i>
                <span class="fs-24 mr-20">{{ $t('importComplete') }}</span>
                <span v-html="langReplaceColor($t('totalImportItems'), String([result.successCount]))"></span>
            </div>
            <div class="mt-28">
                <div class="num-not-import">{{ langReplace($t('numNotImport'), [result.failCount]) }}</div>
                <div class="info-not-import my-8">{{ $t('infoNotImport') }}</div>
            </div>
            <b-table striped hover :fields="otherInfoColumns" :items="result.otherInfoList"></b-table>
        </div>
        <template #footer>
            <div>
                <b-button v-show="result.progress == 100 && result.otherInfoList.length > 0" class="resetBtn ws-noWrp cancel-btn mr-12" variant="primary" @click="visible = false">
                    {{ $t('closeModals') }}
                </b-button>
            </div>
        </template>
    </Modal>
</template>
<script>
import { user_import_excel, user_import_excel_progress, delete_import_excel_progress } from '@/api/modules/customer';
export default {
    data() {
        return {
            visible: false,
            result: {
                progress: 0
            },
            otherInfoColumns: [
                { key: 'lineNumber', label: this.$t('rowIndex') },
                { key: 'columnName', label: this.$t('sheetName') },
                { key: 'errorInfo', label: this.$t('failReason') }
            ]
        };
    },
    methods: {
        openModal(fileUrl, merchantId) {
            this.visible = true;
            this.result = { progress: 0 };
            this.importInfo(fileUrl, merchantId);
        },
        //导入客户信息
        importInfo(fileUrl, merchantId) {
            // 导入客户信息
            user_import_excel({ fileUrl, merchantId }).then((res) => {
                this.getProgress(fileUrl, merchantId);
            });
        },
        //获取进度条
        getProgress(fileUrl, merchantId) {
            // 获取进度
            user_import_excel_progress({ fileUrl, merchantId }).then((res) => {
                this.result = res;
                if (this.result.progress < 100) {
                    this.getProgress(fileUrl, merchantId);
                } else {
                    this.$bus.$emit('customerList');
                    delete_import_excel_progress({ fileUrl, merchantId });
                }
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.success-no-table {
    margin: 50px auto 50px auto;
    display: flex;
    flex-direction: column;
    align-items: center;
}
.border-b {
    border-bottom: solid 1px #e6e6e6;
}
.num-not-import {
    font-size: 24px;
    color: #eb7937;
}
.info-not-import {
    color: #999999;
}
</style>
