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
                        this.$refs['BaseSetting'].resetData('create')
                    })
                }
            }
        },
        methods: {
            submitFun({showSubmitLoading}) {
                this.$refs['BaseSetting'].validate((params) => {
                    showSubmitLoading(true)
                    let ticket = null
                    //在ticketConfig中添加选中语言的默认字号
                    if(params.type === 3) {
                        ticket = JSON.parse(JSON.stringify(tagTicket()))
                        for (let key in ticket) {
                            //往配置中插入对应语言的slider初始值
                            params.languageIds.map(langId => {
                                if(key !== 'other') {
                                    ticket[key][`slider_${langId}`] = 50
                                }
                                //初始化语言对应的字号
                                if(['meal', 'order'].includes(key)) {
                                    ticket[key][`size_1_${langId}`] = 14
                                    ticket[key][`default_size_1_${langId}`] = 14
                                }
                            })
                        }
                    }else {
                        ticket = params.type === 1 ? foregroundTicket() : kitchenTicket()
                        for (let key in ticket) {
                            params.languageIds.map(langId => {
                                //往配置中插入对应语言的slider初始值
                                if(key !== 'other') {
                                    ticket[key][`slider_${langId}`] = 50
                                }
                                //初始化语言对应的字号
                                if(key === 'order') {
                                    ticket[key][`size_1_${langId}`] = 16
                                    ticket[key][`size_2_${langId}`] = 28
                                    ticket[key][`default_size_1_${langId}`] = 16
                                    ticket[key][`default_size_2_${langId}`] = 28
                                }else if(['meal', 'expense'].includes(key)) {
                                    ticket[key][`size_1_${langId}`] = 16
                                    ticket[key][`size_2_${langId}`] = 20
                                    ticket[key][`default_size_1_${langId}`] = 16
                                    ticket[key][`default_size_2_${langId}`] = 20
                                }
                            })
                        }
                    }
                    //将配置项转为json进行存储
                    params.dingStyleIds = JSON.stringify(params.dingStyleIds)
                    params.languageIds = JSON.stringify(params.languageIds)
                    params.ticketConfig = JSON.stringify(ticket)
                    params.extendJson = JSON.stringify(params.extendJson || {})

                    printing_create(params).then(res => {
                        this.$bus.$emit('productPrintingList')
                        showSubmitLoading(false)
                        this.$message.success()
                        this.visible = false
                        this.$store.commit('printer/DEFAULT_ACTIVE_INDEX', 1)
                        //打开对应的样式配置弹窗
                        this.$bus.$emit('openTicketPopup', {
                            id: res,
                            type: params.type
                        })
                    }).catch(() => {
                        showSubmitLoading(false)
                    })
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
