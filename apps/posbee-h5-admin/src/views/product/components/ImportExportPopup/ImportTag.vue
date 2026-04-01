<template>
    <div>
        <b-row class="p-0 m-0 d-flex justify-content-center">
            <b-col>
                <section v-show="step === 1">
                    <div class="d-flex flex-column align-items-center mt-10vh">
                        <PDragUpload ref="fileUpload" folder="uploadExcel/product" :fileList.sync="fileList" :limit="2" replace></PDragUpload>
                        <div class="mt-40">
                            <span class="color999">{{ $t('accordTempleteImport2') }}</span>
                            <a :href="downExcelAddress">{{ $t('downExcelTemplete') }}</a>
                        </div>
                        <b-button class="px-40 mt-90" variant="primary" :disabled="nextDisabled" @click="importAndGo">
                            {{ $t('importAndGo') }}
                        </b-button>

                        <div class="mt-40 selectTagFun" v-show="!nextDisabled">
                            <div class="mr-10">{{ $t('selectTagWay') }}</div>
                            <b-form-radio-group v-model="selectedMode" :options="modeOptions" />
                        </div>
                    </div>
                </section>
            </b-col>
        </b-row>
        <TypeModal ref="TypeModal" @confirm="importFun" @cancel="closeTypeModalFun"></TypeModal>
        <ReplaceModal ref="ReplaceModal" @confirm="importFun" @cancel="closeReplaceModalFun"></ReplaceModal>

        <!-- 文件检查 -->
        <FileChecking
            ref="fileChecked"
            :checkXlsUrl.sync="xlsUrl"
            :importFailed.sync="importFailedNums"
            :failedData.sync="failedTable"
            @continue="handleContinue"
            @handleReset="resetUpload"
            @iKnow="handleReset"
        ></FileChecking>
        <ImportSuccessModal :taskId="taskId" :visible.sync="importSuccessModalVisible" @close="closeImportSuccessModal"></ImportSuccessModal>
    </div>
</template>

<script>
import ReplaceModal from '../ReplaceModal';
import TypeModal from '../TypeModal';

import { mapState } from 'vuex';
import i18n from '@/libs/i18n';
import FileChecking from '../ImportChecked/TagChecking';
import { common_upload } from '@/api/modules/upload';
import { tag_import_sync, material_import, tag_import_stage, menu_import, menu_child_import, demand_import, menu_import_sync, menu_import_stage, menu_check_sync } from '@/api/modules/product';
import ImportSuccessModal from './ImportSuccessModal';
export default {
    components: {
        TypeModal,
        ReplaceModal,
        FileChecking,
        ImportSuccessModal
    },
    data() {
        this.modeOptions = [
            { text: i18n.t('addTagOption'), value: 1 },
            { text: i18n.t('replaceTagOption'), value: 2 }
        ];
        return {
            fileList: [],
            //当前步骤
            step: 1,
            //选中的导入模式，默认值为1
            selectedMode: 1,
            //导入进度
            importProgress: 0,
            importStatus: '',
            //冲突的数组
            conflictTable: [],
            mealConflictList: [],
            xlsUrl: '',
            // 导入失败的数据集合
            failedTable: [],
            //一个失败还是成功的标识
            importFailedNums: false,
            //重置文件
            resetFile: false,
            specialRequestConflictList: [],
            importSuccessModalVisible: false,
            taskId: ''
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        fileName() {
            return this.fileList[0]?.name;
        },
        nextDisabled() {
            return !(this.fileList[0] && this.fileList[0].hasOwnProperty('name'));
        },
        showProgress() {
            return this.importProgress && !this.importStatus;
        },
        importParams() {
            return {
                merchantId: this.merchantDetail.merchantId,
                xlsUrl: this.xlsUrl,
                organizationId: this.merchantDetail.organizationId,
                importMode: this.selectedMode
            };
        },
        downExcelAddress() {
            return 'https://s3.us-east-2.amazonaws.com/www.posbee.com/uploadExcel/template/Customer_tag_export.xlsx';
        }
    },
    methods: {
        importAndGo() {
            this.$refs.fileChecked.visible = true;
            this.$refs.fileUpload.commonUpload((val) => {
                this.xlsUrl = val[0].url;
            });
        },
        //忽略并继续上传
        handleContinue() {
            this.importFun();
        },
        // 重新上传
        resetUpload(file) {
            this.fileList = Array.from(file);
            common_upload(this.fileList[0], 'uploadExcel/product').then((res) => {
                this.xlsUrl = res?.Location || '';
            });
        },
        //
        importFun() {
            this.progressNum();
            this.menuImportSync();
        },
        progressNum() {
            clearInterval(this.progressInter);
            //虚拟进度条
            this.progressInter = setInterval(() => {
                if (this.importProgress > 80 + Number(parseInt(Math.random() * 5))) {
                    clearInterval(this.progressInter);
                } else {
                    this.importProgress = Number(this.importProgress) + Number(parseInt(Math.random() * 5));
                }
            }, 150);
        },
        //导入统一接口
        menuImportSync() {
            tag_import_sync(this.importParams)
                .then((res) => {
                    this.taskId = res.taskId;
                    this.importSuccessModalVisible = true;
                })
                .catch((err) => {
                    this.importStatus = 'error';
                });
        },
        closeImportSuccessModal() {
            this.importSuccessModalVisible = false;
            this.taskId = '';
            // 关闭父组件 TagImport 的模态框
            if (this.$bus) {
                this.$bus.$emit('closeTagImportModal');
            }
        },
        //轮询查看状态
        menuImportStage(taskId) {
            const vm = this;
            tag_import_stage(taskId)
                .then((res) => {
                    if (res.progress == 100) {
                    } else {
                        setTimeout(() => {
                            vm.menuImportStage(taskId);
                        }, 2000);
                    }
                })
                .catch((err) => {
                    this.importStatus = 'error';
                });
        },
        //导入口味加料库->分组
        materialImport() {
            material_import(this.importParams)
                .then((res) => {
                    const { conflictList, importCheckVO } = res;
                    this.failedTable = [];
                    // 是否有不合法数据
                    if (Object.keys(importCheckVO.reasonMap).length) {
                        this.failedTable.push(importCheckVO);
                    }
                    //是否有冲突
                    if (conflictList.length) {
                        clearInterval(this.progressInter);
                        this.conflictTable = conflictList || [];
                        this.$refs.ChargingConflictModal.visible = true;
                    } else {
                        this.demandImport();
                    }
                })
                .catch((err) => {
                    this.importStatus = 'error';
                });
        },
        //导入特殊要求
        demandImport() {
            demand_import(this.importParams)
                .then((res) => {
                    const { conflictList, importCheckVO } = res;
                    this.failedTable = [];
                    // 是否有不合法数据

                    if (Object.keys(importCheckVO.reasonMap).length) {
                        this.failedTable.push(importCheckVO);
                    }
                    this.mealImport();
                })
                .catch((err) => {
                    this.importStatus = 'error';
                });
        },
        //导入菜单
        menuImport() {
            menu_import(this.importParams)
                .then((res) => {
                    const { importCheckVO } = res;
                    // 是否有不合法数据
                    if (Object.keys(importCheckVO.reasonMap).length) {
                        this.failedTable.push(importCheckVO);
                    }
                    this.menuChildImport();
                })
                .catch((err) => {
                    this.importStatus = 'error';
                });
        },
        //导入菜单分组->餐品
        menuChildImport() {
            menu_child_import(this.importParams)
                .then((res) => {
                    const { importCheckVO } = res;
                    this.failedTable = [];
                    if (Object.keys(importCheckVO.reasonMap).length) {
                        this.failedTable.push(importCheckVO);
                    }
                    this.demandImport();
                })
                .catch((err) => {
                    this.importStatus = 'error';
                });
        },
        //导入餐品
        mealImport() {
            if (this.mealConflictList.length) {
                clearInterval(this.progressInter);
                this.$refs.MealConflictModal.visible = true;
            } else {
                // this.menuImport()
                if (this.failedTable.length) {
                    this.step = 1;
                    this.importFailedNums = true;
                    this.$refs.fileChecked.visible = true;
                }
                this.importProgress = 100;
                setTimeout(() => {
                    this.importStatus = 'success';
                    this.$store.commit('menuList/SET_ACTIVE_MENU_ID', null);
                    this.$store.dispatch('menuList/getMenuTabList');
                }, 1000);
            }
        },
        // 重置文件
        handleReset() {
            Object.assign(this.$data, this.$options.data());
        },

        closeTypeModalFun() {
            this.$refs.TypeModal.visible = false;
        },
        closeReplaceModalFun() {
            this.$refs.ReplaceModal.visible = false;
        },
        chargingConflictChange(val) {
            if (val.length) {
                return;
            }
            this.chargingCancelFun();
        },
        SpecialConflictChange(val) {
            if (val.length) {
                return;
            }
            this.SpecialCancelFun();
        },
        mealConflictChange(val) {
            this.progressNum();
            this.$refs.MealConflictModal.visible = false;
            if (this.failedTable.length) {
                this.step = 1;
                this.importFailedNums = true;
                this.$refs.fileChecked.visible = true;
            }
            this.importProgress = 100;
            setTimeout(() => {
                this.importStatus = 'success';
                this.$store.commit('menuList/SET_ACTIVE_MENU_ID', null);
                this.$store.dispatch('menuList/getMenuTabList');
            }, 1000);
        },
        //返回
        goBackFun() {
            this.step = 1;
            Object.assign(this.$data, this.$options.data());
        },
        retryFun() {
            Object.assign(this.$data, this.$options.data());
            this.importAndGo();
        },
        //跳过口味加料库
        chargingCancelFun() {
            this.progressNum();
            this.$refs.ChargingConflictModal.visible = false;
            if (this.specialRequestConflictList.length) {
                clearInterval(this.progressInter);
                this.$refs.SpecialConflictModal.visible = true;
            }
        },
        //跳过特殊需求
        SpecialCancelFun() {
            this.progressNum();
            this.mealImport();
            this.$refs.SpecialConflictModal.visible = false;
        },
        //跳过餐品
        mealCancelFun() {
            this.progressNum();
            if (this.failedTable.length) {
                this.step = 1;
                this.importFailedNums = true;
                this.$refs.fileChecked.visible = true;
            }
            this.importProgress = 100;
            setTimeout(() => {
                this.importStatus = 'success';
                this.$store.commit('menuList/SET_ACTIVE_MENU_ID', null);
                this.$store.dispatch('menuList/getMenuTabList');
            }, 1000);
            this.$refs.MealConflictModal.visible = false;
        }
    }
};
</script>

<style lang="scss" scoped>
.progressWrp {
    width: 100%;
    height: 40px;
}

.mt-90 {
    margin-top: 90px;
}

.mt-10vh {
    margin-top: 10vh;
}

.mt-120 {
    margin-top: 120px;
}

.mr-10 {
    margin-right: 10px;
}

.selectTagFun {
    display: flex;
    padding-left: 100px;
}

.selectTagFun ::v-deep .custom-control-inline {
    margin-bottom: 10px;
}
</style>
