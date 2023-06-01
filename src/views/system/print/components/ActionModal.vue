<template>
    <Modal
        v-model="visible"
        title="新建打印方案"
        size="lg"
        confirm-text="保存，前往配置样式"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center mt-20 mb-40">
            <b-col lg="11" md="11" sm="12">
                <BaseSetting ref="BaseSetting" :detail="{}"></BaseSetting>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import BaseSetting from './BaseSetting'
    import {printing_create} from '@/api/modules/print'

    export default {
        components: {
            BaseSetting
        },
        data() {
            return {
                visible: false,
            }
        },
        watch: {
            visible(newVal) {
                if(newVal) {
                    this.$nextTick(() => {
                        this.$refs['BaseSetting'].resetData()
                    })
                }
            }
        },
        methods: {
            submitFun() {
                this.$refs['BaseSetting'].validateFun((params) => {
                    printing_create(params).then(res => {
                        this.$bus.$emit('productPrintingList')
                        this.$message.success()
                        this.visible = false
                    })
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
