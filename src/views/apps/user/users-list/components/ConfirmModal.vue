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

    export default {
        props: {
            importType: {
                type: Number,
                default: null
            }
        },
        data() {
            return{
                visible: false,
            }
        },
        methods: {
            confirmFun() {
                if(!this.importType) {
                    this.$message.show({
                        title: '请选择导入方式',
                        icon: 'none',
                        variant: 'secondary'
                    })
                    return
                }
                this.$emit('submit')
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
