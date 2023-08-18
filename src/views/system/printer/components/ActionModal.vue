<template>
    <Modal
        v-model="visible"
        :title="$t('addNewPrintePlan')"
        size="lg"
        :confirm-text="$t('saveAndNextStep')"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center mt-20 mb-40">
            <b-col lg="11" md="11" sm="12">
                <BaseSetting ref="BaseSetting"></BaseSetting>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import BaseSetting from './BaseSetting'
    import {printing_create} from '@/api/modules/printer'
    import {mapState} from 'vuex'
    import {foregroundTicket} from '@/dictionary/template/foregroundTicket'
    import {kitchenTicket} from '@/dictionary/template/kitchenTicket'
    import {tagTicket} from '@/dictionary/template/tagTicket'

    export default {
        components: {
            BaseSetting
        },
        data() {
            return {
                visible: false,
            }
        },
        computed: {
            ...mapState('printer', ['submitParams'])
        },
        watch: {
            visible(newVal) {
                if(newVal) {
                    this.$store.commit('printer/SUBMIT_PARAMS', {})
                    this.$store.commit('printer/SCHEME_DETAIL', {})
                    this.$nextTick(() => {
                        this.$refs['BaseSetting'].resetData()
                    })
                }
            }
        },
        methods: {
            submitFun() {
                this.$refs['BaseSetting'].validate(() => {
                    let params = JSON.parse(JSON.stringify(this.submitParams))
                    if(params.type === 1) {
                        params.ticketConfig = JSON.stringify(foregroundTicket)
                    }else if(params.type === 2) {
                        params.ticketConfig = JSON.stringify(kitchenTicket)
                    }else if(params.type === 3) {
                        params.ticketConfig = JSON.stringify(tagTicket)
                    }
                    //将配置项转为json进行存储
                    params.extendJson = JSON.stringify(params.extendJson || {})
                    printing_create(params).then(res => {
                        this.$bus.$emit('productPrintingList')
                        this.$message.success()
                        this.visible = false
                        this.$store.commit('printer/DEFAULT_ACTIVE_INDEX', 1)
                        //打开对应的样式配置弹窗
                        this.$bus.$emit('openTicketPopup', {
                            id: res,
                            type: params.type
                        })
                    })
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
