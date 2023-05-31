<template>
    <Modal
        v-model="visible"
        title="重要提示"
        size="md"
        confirmText="确认"
        @confirm="confirmFun"
        @cancel="visible = false">
        <b-row class="d-flex justify-content-center my-40">
            <b-col lg="8" md="11" sm="12">
                <div class="font-weight-bolder font-medium-2 mb-32">确认要导入客户？</div>
                <div class="font-medium-1">导入方式</div>
                <b-form-group>
                    <b-form-radio
                        class="mt-20"
                        name="export-mode"
                        :value="1"
                        @change="typeChangeFun"
                    >过滤相同电话号码数据
                    </b-form-radio>
                    <b-form-radio
                        class="mt-20"
                        name="export-mode"
                        :value="2"
                        @change="typeChangeFun"
                    >更新相同电话号码数据
                    </b-form-radio>
                </b-form-group>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {mapState} from 'vuex'
    import {
        user_import
    } from '@/api/modules/customer'
    export default {
        props: {
            importType: {
                type: Number,
                default: null
            },
            fileList: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return{
                visible: false,
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
        },
        methods: {
            confirmFun({showSubmitLoading}) {
                if(!this.importType) {
                    this.$message.show({
                        title: '请选择导入方式',
                        icon: 'none',
                        variant: 'secondary'
                    })
                    return
                }
                showSubmitLoading(true)

                let formData = new FormData()
                formData.append('file', this.fileList[0].file)
                formData.append('merchantId', this.merchantDetail.merchantId)
                formData.append('type', this.importType)

                user_import(formData).then(res => {
                    showSubmitLoading(false)
                    this.$message.success()
                    this.visible = false
                    this.$emit('onSuccess')
                })
            },
            typeChangeFun(val) {
                this.$emit('update:importType', val)
            }
        }
    }

</script>

<style lang="scss" scoped>
    .export-radio{
        min-height: 40px;
    }
</style>
