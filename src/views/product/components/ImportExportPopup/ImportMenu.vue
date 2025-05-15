<template>
    <div>
        <b-row class="p-0 m-0 d-flex justify-content-center">
            <b-col lg="6" md="10" sm="12">
                <section v-show="step === 1">
                    <div class="d-flex flex-column align-items-center mt-10vh">
                        <PDragUpload ref="fileUpload" folder="uploadExcel/product" :fileList.sync="fileList" :limit="2" replace></PDragUpload>
                        <div class="mt-40">
                            <span class="color999">{{ $t('accordTempleteImport') }}</span>
                            <a :href="downExcelAddress">{{ $t('downExcelTemplete') }}</a>
                        </div>
                        <b-button class="px-40 mt-90" variant="primary" :disabled="nextDisabled" @click="importAndGo">
                            {{ $t('importAndGo') }}
                        </b-button>
                    </div>
                </section>
                <section v-show="step === 2">
                    <div class="d-flex flex-column align-items-center mt-10vh">
                        <div>
                            <div class="text-success font-weight-bolder font-medium-5 mb-40" v-show="importStatus === 'success'">{{ $t('importSuccess') }}</div>
                            <div class="text-danger font-weight-bolder font-medium-5 mb-40" v-show="importStatus === 'error'">{{ $t('importFailed') }}</div>
                            <div class="font-medium-2 font-weight-bolder">{{ $t('fileName') }}{{ fileName }}</div>
                            <div class="d-flex align-items-center my-40">
                                <span class="mr-24">{{ $t('importWay') }}:</span>
                                <b-form-group class="m-0">
                                    <b-form-radio-group v-model="importType" :options="modeOptions" @change="typeChangeFun" :disabled="importStatus === 'success'" />
                                </b-form-group>
                            </div>
                            <div class="color999">
                                <div>{{ $t('filterSameToolTip') }}</div>
                                <div class="mt-20">{{ $t('updateSameToolTip') }}</div>
                                <div class="mt-20">{{ $t('completeReplaceToolTip') }}</div>
                            </div>
                            <div class="text-danger mt-40">{{ $t('updateMealOrMoifider') }}</div>
                        </div>
                        <div class="mt-120" v-show="!importProgress">
                            <b-button class="w-120 cancel-btn" variant="outline-primary" @click="step = 1">{{ $t('lastStep') }}</b-button>
                            <b-button class="w-120 ml-40" variant="primary" @click="importFun">{{ $t('import') }}</b-button>
                        </div>
                        <div class="progressWrp mt-120" v-show="showProgress">
                            <b-progress v-model="importProgress" show-value animated max="100" />
                        </div>
                        <div class="mt-120" v-show="importStatus">
                            <b-button class="cancel-btn px-32" variant="outline-primary" @click="goBackFun">{{ $t('back') }}</b-button>
                            <b-button v-if="importStatus === 'error'" class="px-32 ml-40" variant="primary" @click="retryFun">{{ $t('retry') }}</b-button>
                        </div>
                    </div>
                </section>
            </b-col>
        </b-row>
        <TypeModal ref="TypeModal" @confirm="importFun" @cancel="closeTypeModalFun"></TypeModal>
        <ReplaceModal ref="ReplaceModal" @confirm="importFun" @cancel="closeReplaceModalFun"></ReplaceModal>
        <!--口味加料库冲突-->
        <ChargingConflictModal ref="ChargingConflictModal" :conflictTable.sync="conflictTable" @conflictChange="chargingConflictChange" @cancel="chargingCancelFun"></ChargingConflictModal>
        <!--餐品冲突-->
        <MealConflictModal ref="MealConflictModal" :conflictTable.sync="mealConflictList" @conflictChange="mealConflictChange" @cancel="mealCancelFun"></MealConflictModal>
        <!--特殊要求-->
        <SpecialConflictModal ref="SpecialConflictModal" :conflictTable.sync="specialRequestConflictList" @conflictChange="SpecialConflictChange" @cancel="SpecialCancelFun"></SpecialConflictModal>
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
    </div>
</template>

<script>
import ReplaceModal from '../ReplaceModal';
import TypeModal from '../TypeModal';
import ChargingConflictModal from './ChargingConflictModal';
import MealConflictModal from './MealConflictModal';
import SpecialConflictModal from './SpecialConflictModal';
import { mapState } from 'vuex';
import i18n from '@/libs/i18n';
import FileChecking from '../ImportChecked/Checking';
import { common_upload } from '@/api/modules/upload';
import { material_import_update, material_import, meal_import, menu_import, menu_child_import, demand_import, menu_import_sync, menu_import_stage, menu_check_sync } from '@/api/modules/product';

export default {
    components: {
        TypeModal,
        ReplaceModal,
        ChargingConflictModal,
        MealConflictModal,
        FileChecking,
        SpecialConflictModal
    },
    data() {
        this.modeOptions = [
            { text: i18n.t('filterSameName'), value: 1 },
            { text: i18n.t('updateSameName'), value: 2 },
            { text: i18n.t('completeReplace'), value: 3 }
        ];
        return {
            fileList: [],
            //当前步骤
            step: 1,
            importType: 1,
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
            specialRequestConflictList: []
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
                type: this.importType,
                xlsUrl: this.xlsUrl
            };
        },
        downExcelAddress() {
            if (process.env.VUE_APP_BASE_ENV === 'production') {
                return 'https://s3.us-east-2.amazonaws.com/www.posbee.com/uploadExcel/template/Menu_template.xlsx';
            } else if (process.env.VUE_APP_BASE_ENV === 'pre') {
                return 'https://s3.us-east-2.amazonaws.com/www.posbee.com/uploadExcel/template/pre/Menu_template.xlsx';
            } else {
                return 'https://s3.us-east-2.amazonaws.com/www.posbee.com/uploadExcel/template/test/Menu_template.xlsx';
            }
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
            this.step = 2;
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
            if (this.importType === 2) {
                this.$refs.TypeModal.visible = false;
            }
            if (this.importType === 3) {
                this.$refs.ReplaceModal.visible = false;
            }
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
            menu_import_sync(this.importParams)
                .then((res) => {
                    this.menuImportStage();
                })
                .catch((err) => {
                    this.importStatus = 'error';
                });
        },
        //轮询查看状态
        menuImportStage() {
            const vm = this;
            menu_import_stage(this.importParams.merchantId)
                .then((res) => {
                    if (res.stage == 2) {
                        this.conflictTable = res.materialConflictList;
                        this.mealConflictList = res.mealConflictList;
                        this.specialRequestConflictList = res.specialRequestConflictList;
                        this.failedTable = [];
                        for (let i in res.importCheckVOs) {
                            if (Object.keys(res.importCheckVOs[i].reasonMap).length) {
                                this.failedTable.push(res.importCheckVOs[i]);
                            }
                        }
                        if (res.materialConflictList.length) {
                            clearInterval(this.progressInter);
                            this.$refs.ChargingConflictModal.visible = true;
                        } else if (res.specialRequestConflictList.length) {
                            clearInterval(this.progressInter);
                            this.$refs.SpecialConflictModal.visible = true;
                        } else if (res.mealConflictList.length) {
                            clearInterval(this.progressInter);
                            this.$refs.MealConflictModal.visible = true;
                        } else {
                            this.mealImport();
                        }
                    } else if (res.stage == -1) {
                        this.importStatus = 'error';
                    } else {
                        setTimeout(() => {
                            vm.menuImportStage();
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
        typeChangeFun(val) {
            if (val === 2) {
                this.$refs.TypeModal.visible = true;
            }
            if (val === 3) {
                this.$refs.ReplaceModal.visible = true;
            }
        },
        closeTypeModalFun() {
            this.importType = 1;
            this.$refs.TypeModal.visible = false;
        },
        closeReplaceModalFun() {
            this.importType = 1;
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
</style>
