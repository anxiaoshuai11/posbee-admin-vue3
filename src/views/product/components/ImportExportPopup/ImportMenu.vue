<template>
    <div>
        <b-row class="p-0 m-0 d-flex justify-content-center">
            <b-col lg="6" md="10" sm="12">
                <section v-show="step === 1">
                    <div class="d-flex flex-column align-items-center mt-10vh">
                        <PDragUpload
                            ref="fileUpload"
                            folder="uploadExcel/product"
                            :fileList.sync="fileList">
                        </PDragUpload>
                        <div class="mt-40">
                            <span class="color999">请根据模版格式导入餐品，</span>
                            <a href="https://s3.us-east-2.amazonaws.com/www.posbee.com/uploadExcel/template/Menu_template.xlsx">下载Excel模版</a>
                        </div>
                        <b-button class="px-40 mt-90" variant="primary" :disabled="nextDisabled" @click="step = 2">
                            上传并继续
                        </b-button>
                    </div>
                </section>
                <section v-show="step === 2">
                    <div class="d-flex flex-column align-items-center mt-10vh">
                        <div>
                            <div class="text-success font-weight-bolder font-medium-5 mb-40"
                                 v-show="importStatus === 'success'">导入成功！
                            </div>
                            <div class="text-danger font-weight-bolder font-medium-5 mb-40"
                                 v-show="importStatus === 'error'">导入失败！
                            </div>
                            <div class="font-medium-2 font-weight-bolder">文件名称：{{fileName}}</div>
                            <div class="d-flex align-items-center my-40">
                                <span class="mr-24">导入方式：</span>
                                <b-form-group class="m-0">
                                    <b-form-radio-group
                                        v-model="importType"
                                        :options="modeOptions"
                                        @change="typeChangeFun"
                                        :disabled="importStatus === 'success'"
                                    />
                                </b-form-group>
                            </div>
                            <div class="color999">
                                <div>1、如果您选择"过滤同名数据"，后台中有同名数据时，则上传文件后，后台中相同菜单项信息均不会更新。</div>
                                <div class="mt-20">2、如果您选择“更新同名数据”，后台中有同名数据时，则上传文件后，后台中相同菜单项信息均会更新与文件内容一致。</div>
                            </div>
                            <div class="text-danger mt-40">* 餐品、口味加料库：如果后台中已存在多个同名餐品或口味加料库则需要手动选择您所要更新的数据。</div>
                        </div>
                        <div class="mt-120" v-show="!importProgress">
                            <b-button class="w-120 cancel-btn" variant="outline-primary" @click="step = 1">上一步
                            </b-button>
                            <b-button class="w-120 ml-40" variant="primary" @click="importFun">导入</b-button>
                        </div>
                        <div class="progressWrp mt-120" v-show="showProgress">
                            <b-progress v-model="importProgress" show-value animated max="100"/>
                        </div>
                        <div class="mt-120" v-show="importStatus">
                            <b-button class="cancel-btn px-32" variant="outline-primary" @click="goBackFun">返回
                            </b-button>
                            <b-button v-if="importStatus === 'error'" class="px-32 ml-40" variant="primary"
                                      @click="retryFun">重试
                            </b-button>
                        </div>
                    </div>
                </section>
            </b-col>
        </b-row>
        <TypeModal
            ref="TypeModal"
            @confirm="importFun"
            @cancel="closeTypeModalFun">
        </TypeModal>
        <!--口味加料库冲突-->
        <ChargingConflictModal
            ref="ChargingConflictModal"
            :conflictTable="conflictTable"
            @conflictChange="chargingConflictChange"
            @cancel="chargingCancelFun"
        ></ChargingConflictModal>
        <!--餐品冲突-->
        <MealConflictModal
            ref="MealConflictModal"
            :conflictTable="conflictTable"
            @conflictChange="mealConflictChange"
            @cancel="mealCancelFun"
        >
        </MealConflictModal>
    </div>
</template>

<script>
    import TypeModal from '../TypeModal'
    import ChargingConflictModal from '../ChargingConflictModal'
    import MealConflictModal from '../MealConflictModal'
    import {mapState} from 'vuex'
    import {
        material_import_update,
        material_import,
        meal_import,
        menu_import,
        menu_child_import
    } from '@/api/modules/product'

    export default {
        components: {
            TypeModal,
            ChargingConflictModal,
            MealConflictModal,
        },
        data() {
            this.modeOptions = [
                {text: '过滤同名数据', value: 1},
                {text: '更新同名数据', value: 2},
            ]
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
                xlsUrl: ''
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            fileName() {
                return this.fileList[0]?.name
            },
            nextDisabled() {
                return !(this.fileList[0] && this.fileList[0].hasOwnProperty('name'))
            },
            showProgress() {
                return this.importProgress && !this.importStatus
            },
            importParams() {
                return {
                    merchantId: this.merchantDetail.merchantId,
                    type: this.importType,
                    xlsUrl: this.xlsUrl
                }
            }
        },
        methods: {
            importFun() {
                if (this.importType === 2) {
                    this.$refs.TypeModal.visible = false
                }
                this.progressNum()
                this.$refs.fileUpload.commonUpload((val) => {
                    this.xlsUrl = val[0].url
                    this.materialImport()
                })
            },
            progressNum() {
                clearInterval(this.progressInter)
                //虚拟进度条
                this.progressInter = setInterval(() => {
                    if (this.importProgress > 80 + Number(parseInt(Math.random() * 5))) {
                        clearInterval(this.progressInter)
                    } else {
                        this.importProgress = Number(this.importProgress) + Number(parseInt(Math.random() * 5))
                    }
                }, 150)
            },
            //导入口味加料库
            materialImport() {
                material_import(this.importParams).then(res => {
                    //是否有冲突
                    if (res?.length) {
                        clearInterval(this.progressInter)
                        this.conflictTable = res || []
                        this.$refs.ChargingConflictModal.visible = true
                    } else {
                        this.mealImport()
                    }
                }).catch(err => {
                    this.importStatus = 'error'
                })
            },
            //导入餐品
            mealImport() {
                meal_import(this.importParams).then(res => {
                    if (res?.length) {
                        clearInterval(this.progressInter)
                        this.conflictTable = res || []
                        this.$refs.MealConflictModal.visible = true
                    } else {
                        this.menuImport()
                    }
                }).catch(err => {
                    this.importStatus = 'error'
                })
            },
            //导入菜单
            menuImport() {
                menu_import(this.importParams).then(res => {
                    this.menuChildImport()
                }).catch(err => {
                    this.importStatus = 'error'
                })
            },
            //导入菜单分组
            menuChildImport() {
                menu_child_import(this.importParams).then(res => {
                    this.importProgress = 100
                    setTimeout(() => {
                        this.importStatus = 'success'
                    }, 1000)
                }).catch(err => {
                    this.importStatus = 'error'
                })
            },
            typeChangeFun(val) {
                if (val === 2) {
                    this.$refs.TypeModal.visible = true
                }
            },
            closeTypeModalFun() {
                this.importType = 1
                this.$refs.TypeModal.visible = false
            },
            chargingConflictChange(val) {
                if (val.length) {
                    return
                }
                this.progressNum()
                this.mealImport()
                this.$refs.ChargingConflictModal.visible = false
            },
            mealConflictChange(val) {
                if (val.length) {
                    return
                }
                this.progressNum()
                this.menuImport()
                this.$refs.MealConflictModal.visible = false
            },
            //返回
            goBackFun() {
                ['importStatus', 'importType', 'conflictTable', 'importProgress'].map(key => {
                    this[key] = this.$options.data()[key]
                })
                this.step = 1
            },
            retryFun() {
                ['importStatus', 'importType', 'conflictTable', 'importProgress'].map(key => {
                    this[key] = this.$options.data()[key]
                })
                this.importFun()
            },
            //跳过口味加料库
            chargingCancelFun() {
                this.progressNum()
                this.mealImport()
                this.$refs.ChargingConflictModal.visible = false
            },
            //跳过餐品
            mealCancelFun() {
                this.progressNum()
                this.menuImport()
                this.$refs.MealConflictModal.visible = false
            }
        }
    }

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
