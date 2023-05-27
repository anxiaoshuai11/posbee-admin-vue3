<template>
    <PSidebar style="background-color: #ffffff" :visible.sync="visible" title="客户导入" :cancelFun="closePopup">
        <div class="pt-20 popWrp">
            <b-row class="p-0 m-0 d-flex justify-content-center">
                <b-col lg="6" md="10" sm="12">
                    <section>
                        <div class="d-flex flex-column align-items-center mt-10vh">
                            <PDragUpload ref="fileUpload" :fileList.sync="fileList">
                            </PDragUpload>
                            <div class="mt-40">
                                <a href="#">下载客户模版</a>
                            </div>
                            <div class="d-flex">
                                <b-button class="mx-40 px-40 mt-90" variant="primary" @click="closePopup">关闭</b-button>
                                <b-button class="mx-40 px-40 mt-90" variant="primary" :disabled="nextDisabled"
                                    @click="confirmModalVisible = true">确认导入</b-button>
                            </div>
                        </div>

                    </section>
                </b-col>
            </b-row>
        </div>
        <Modal v-model="confirmModalVisible" title="重要提示" size="md" confirmText="确认" @confirm="confirmBtn"
            @cancel="confirmModalVisible = false">
            <div class="mt-12 p-lg-40 p-md-40 p-sm-32 p-xs-28">
                <h3 class="mb-4">确认要导入客户？</h3>
                <b-form-group class="m-0" label="导入方式：">
                    <b-form-radio-group class="mt-1 " label="导入方式：" v-model="importType" :options="modeOptions" />
                </b-form-group>
            </div>
        </Modal>
    </PSidebar>
</template>
  
<script>
import { mapState } from 'vuex'
import {
    user_import
} from '@/api/modules/customer'

export default {

    data() {
        this.modeOptions = [
            { text: '过滤相同电话号码数据', value: 1 },
            { text: '更新相同电话号码数据', value: 2 },
        ]
        return {
            visible: false,
            confirmModalVisible: false,

            fileList: [],
            //当前步骤
            step: 2,
            importType: null,
            //导入进度
            importProgress: 0,
            importStatus: '',
            //冲突的数组
            conflictTable: [],
            //上传文件的url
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
    },
    methods: {
        closePopup() {
            this.fileList = []
            this.visible = false
        },
        confirmBtn({ hideModal, showSubmitLoading }) {
            if (!this.importType) {
                this.$message.show({
                    title: '请选择导入方式',
                    icon: 'none',
                    variant: 'secondary'
                })
                return
            }
            showSubmitLoading(true)
            this.$refs.fileUpload.commonUpload(val => {
                this.xlsUrl = val[0].url
                this.userImport({ hideModal })
            })
        },
        userImport({ hideModal }) {
            user_import({
                file: this.xlsUrl,
                merchantId: this.merchantDetail.merchantId,
                type: this.importType
            }).then(res => {
                hideModal()
            })
        }


    }
}

</script>
  
<style lang="scss" scoped>
.popWrp {
    width: 100%;
    padding-left: 120px;
    padding-right: 120px;
    box-sizing: border-box;
}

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
  