<template>
    <div>
        <Modal v-model="visible" :title="$t('customerInfoImport')">
            <!-- 上传文件可能存在问题 -->
            <div class="maybe-problem" v-if="maybeQuestion">
                <div class="problem-text mb-3">
                    <i class="el-icon-warning"></i>
                    {{ $t('maybeQuestion') }}
                </div>
                <!-- 顾客信息重复 -->
                <div v-show="checkFileResult.duplicateInfoList.length">
                    <div @click="infoQuestionShow.duplicateInfo = !infoQuestionShow.duplicateInfo">
                        <div class="problem-header">
                            <div class="header-left">
                                <i v-show="infoQuestionShow.duplicateInfo" class="el-icon-caret-bottom"></i>
                                <i v-show="!infoQuestionShow.duplicateInfo" class="el-icon-caret-right"></i>
                                <span>{{ $t('duplicateCustomerInfo') }}</span>
                            </div>
                            <div class="header-right">
                                <span>{{ $t('duplicateCustomerInfoTips') }}</span>
                                <span v-html="langReplaceColor($t('totalNItems'), String(duplicateTotal))"></span>
                            </div>
                        </div>
                    </div>
                    <b-collapse v-model="infoQuestionShow.duplicateInfo" class="table-common">
                        <b-table striped hover :fields="duplicateInfoColumns" :items="checkFileResult.duplicateInfoList"></b-table>
                    </b-collapse>
                </div>
                <!-- 其他 -->
                <div v-show="checkFileResult.otherInfoList.length">
                    <div @click="infoQuestionShow.otherInfo = !infoQuestionShow.otherInfo" class="mt-1">
                        <div class="problem-header">
                            <div class="header-left">
                                <i v-show="infoQuestionShow.otherInfo" class="el-icon-caret-bottom"></i>
                                <i v-show="!infoQuestionShow.otherInfo" class="el-icon-caret-right"></i>
                                <span>{{ $t('other') }}</span>
                            </div>
                            <div>
                                <span v-html="langReplaceColor($t('totalNItems'), String(otherTotal))"></span>
                            </div>
                        </div>
                    </div>
                    <b-collapse v-model="infoQuestionShow.otherInfo" class="table-common">
                        <b-table striped hover :fields="otherInfoColumns" :items="checkFileResult.otherInfoList"></b-table>
                    </b-collapse>
                </div>
            </div>
            <!-- 文件上传 -->
            <div class="customer-info-import" v-else>
                <div class="error-tip" v-if="!checkFileResult.isTitleValid && fileList.length > 0">
                    <i class="el-icon-warning-outline"></i>
                    <span>{{ $t('wrongFileTitle') }}</span>
                </div>
                <PDragUpload ref="fileUpload" folder="uploadExcel/product" :fileList.sync="fileList" :limit="2" @upload="checkFileResult.isTitleValid = true" needLocalUrl clear replace></PDragUpload>
                <div class="mt-24 mb-24">
                    <span class="color999">{{ $t('accordTempleteImport2') }}</span>
                    <a :href="downExcelAddress">{{ $t('downExcelTemplete') }}</a>
                </div>
            </div>
            <template #footer>
                <b-button class="resetBtn ws-noWrp cancel-btn" variant="outline-primary" @click="visible = false">{{ $t('cancel') }}</b-button>
                <!-- 正在上传或者标题行不正确时禁用 -->
                <b-button v-if="importBtn" class="mt-90" variant="primary" :disabled="uploading || fileList.length === 0 || !checkFileResult.isTitleValid" @click="uploadFile">
                    {{ $t('import') }}
                </b-button>
                <b-button v-else variant="dark">
                    <i class="el-icon-loading"></i>
                    {{ $t('fileCheckin') }}
                </b-button>
            </template>
        </Modal>
        <!-- 后续进度条 modal -->
        <ImportNextModal ref="importNextModal" />
    </div>
</template>
<script>
import { user_import_excel_verify } from '@/api/modules/customer';
import { common_upload } from '@/api/modules/upload';
import ImportNextModal from './ImportNextModal.vue';
import { mapState } from 'vuex';
export default {
    components: {
        ImportNextModal
    },
    data() {
        return {
            visible: false,
            uploading: false,
            fileList: [],
            xlsUrl: '',
            importBtn: true,
            checkFileResult: {
                isTitleValid: true,
                duplicateInfoList: [],
                otherInfoList: []
            },
            duplicateInfoColumns: [
                { key: 'lineNumber', label: this.$t('rowIndex') },
                { key: 'errorInfo', label: this.$t('repeatedReason') }
            ],
            otherInfoColumns: [
                { key: 'lineNumber', label: this.$t('rowIndex') },
                { key: 'columnName', label: this.$t('sheetName') },
                { key: 'errorInfo', label: this.$t('failReason') }
            ],
            duplicateTotal: 0,
            otherTotal: 0,
            maybeQuestion: false,
            infoQuestionShow: {
                duplicateInfo: true,
                otherInfo: true
            }
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        downExcelAddress() {
            return 'https://s3.us-east-2.amazonaws.com/www.posbee.com/xls/Customer_export.xlsx';
        }
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.fileList = [];
                    this.maybeQuestion = false;
                    this.checkFileResult = {
                        isTitleValid: true,
                        duplicateInfoList: [],
                        otherInfoList: []
                    };
                }
            }
        }
    },
    methods: {
        uploadFile() {
            // 如果是检查后的导入
            if (this.maybeQuestion) {
                // 开进度条弹窗
                this.visible = false;
                this.$refs.importNextModal.openModal(this.xlsUrl, this.merchantDetail.merchantId);
            } else {
                this.uploading = true;
                this.commonUpload();
            }
        },
        commonUpload() {
            common_upload(this.fileList[0].file, 'uploadExcel/product')
                .then((res) => {
                    this.xlsUrl = res?.Location || '';
                    this.fileCheckFun();
                })
                .finally(() => {
                    this.uploading = false;
                });
        },
        //校验文件
        fileCheckFun() {
            this.importBtn = false;
            // 校验文件
            const params = {
                fileUrl: this.xlsUrl,
                merchantId: this.merchantDetail.merchantId
            };
            user_import_excel_verify(params)
                .then((res) => {
                    this.checkFileResult = res;
                    this.duplicateTotal = res.duplicateInfoList.length;
                    this.otherTotal = res.otherInfoList.length;
                    this.checkFileResult.duplicateInfoList = this.checkFileResult.duplicateInfoList.slice(0, 20);
                    this.checkFileResult.otherInfoList = this.checkFileResult.otherInfoList.slice(0, 20);

                    // 标题错误
                    if (!res.isTitleValid) return;
                    // 存在问题
                    if (res.duplicateInfoList.length || res.otherInfoList.length) {
                        this.$nextTick(() => {
                            this.maybeQuestion = true;
                        });
                        return;
                    }
                    // 都没问题，打开进度条弹窗
                    this.visible = false;
                    this.$refs.importNextModal.openModal(this.xlsUrl, this.merchantDetail.merchantId);
                })
                .finally(() => {
                    this.importBtn = true;
                });
        }
    }
};
</script>
<style lang="scss">
.customer-info-import {
    padding-top: 50px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    .error-tip {
        background: #fef0f0;
        padding: 10px 20px;
        margin-bottom: 20px;
        border: 1px solid #f56c6c;
        border-radius: 5px;
        .el-icon-warning-outline {
            font-size: 18px;
            margin-right: 5px;
            color: #f56c6c;
            position: relative;
            top: 2px;
        }
    }
}

.maybe-problem {
    padding: 30px;
    .problem-text {
        font-size: 24px;
        color: #eb7937;
    }
    .problem-header {
        background: #f5f5f5;
        display: flex;
        justify-content: space-between;
        padding: 10px;
        border: 1px solid #d3d3d3;
        border-bottom: none;
        border-radius: 10px 10px 0 0;
        .color-light {
            color: #eb7937;
        }
        .header-left {
            > span:nth-of-type(1) {
                margin-left: 10px;
            }
        }
        .header-right {
            > span:nth-of-type(1) {
                margin-right: 10px;
                color: #eb7937;
            }
        }
    }
    .table-common {
        border: 1px solid #d3d3d3;
        border-top: none;
        padding-top: 10px;
        border-radius: 0 0 10px 10px;
    }
}
.internal-text {
    margin: 0 10px;
    color: #eb7937;
}
</style>
