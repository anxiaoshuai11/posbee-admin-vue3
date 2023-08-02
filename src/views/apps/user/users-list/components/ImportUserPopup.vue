<template>
    <PSidebar style="background-color: #ffffff" :visible.sync="visible" :title="$t('userImport')" @cancel="closePopup">
        <div class="pt-20 popWrp">
            <b-row class="p-0 m-0 d-flex justify-content-center">
                <b-col lg="6" md="10" sm="12">
                    <section>
                        <div class="d-flex flex-column align-items-center mt-10vh">
                            <PDragUpload ref="fileUpload" :fileList.sync="fileList">
                                <template slot="upload-text">
                                    <div class="el-upload__text mt-20" v-html="`${$t('template.importToolTip')}`"></div>
                                </template>
                            </PDragUpload>
                            <b-button variant="flat-primary" class="p-0 mt-40" @click="downloadTemplateFun">{{
                                $t('downCustTemplete') }}</b-button>
                            <div class="d-flex">
                                <b-button class="px-40 mt-90 cancel-btn" variant="outline-primary" @click="closePopup">{{
                                    $t('closeBtn') }}
                                </b-button>
                                <b-button class="ml-40 px-40 mt-90" variant="primary" :disabled="nextDisabled"
                                    @click="$refs.ConfirmModal.visible = true">{{ $t('confirImport') }}
                                </b-button>
                            </div>
                        </div>
                    </section>
                </b-col>
            </b-row>
        </div>
        <ConfirmModal ref="ConfirmModal" :importType.sync="importType" :fileList="fileList" @onSuccess="importSuccessFun">
        </ConfirmModal>
        <ImportFailedModal ref="ImportFailedModal" @closeModal="closeModal"></ImportFailedModal>
    </PSidebar>
</template>

<script>
import ConfirmModal from './ConfirmModal'
import { exportFileFun } from '@/utils/export'
import {
    user_export_template
} from '@/api/modules/customer'

import ImportFailedModal from './ImportFailedModal.vue'
export default {
    components: {
        ConfirmModal,
        ImportFailedModal
    },
    data() {
        return {
            visible: false,
            fileList: [],
            //当前步骤
            step: 2,
            importType: null,
            //导入进度
            importProgress: 0,
            importStatus: '',
            //冲突的数组
            conflictTable: []
        }
    },
    computed: {
        fileName() {
            return this.fileList[0]?.name
        },
        nextDisabled() {
            return !(this.fileList[0] && this.fileList[0].hasOwnProperty('name'))
        },
    },
    mounted() {
        this.$store.commit('user/SET_IMPORTFAILED_MODAL', { visible: false, failedData: [] })
    },
    methods: {
        closePopup() {
            Object.assign(this.$data, this.$options.data())
            this.$bus.$emit('customerList')
        },
        downloadTemplateFun() {
            user_export_template().then(response => {
                exportFileFun(response, 'Customer_template.xlsx')
            })
        },
        importSuccessFun(data) {
            if (data.length) {
                this.$store.commit('user/SET_IMPORTFAILED_MODAL', { visible: true, failedData: data })
            }else{
                this.closePopup()
            }
        },
        closeModal() {
            this.fileList = []
            this.$store.commit('user/SET_IMPORTFAILED_MODAL', { visible: false, failedData: [] })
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
