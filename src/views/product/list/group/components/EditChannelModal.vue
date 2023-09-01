<template>
    <Modal
        v-model="visible"
        :title="$t('updateOrdering')"
        size="lg"
        :confirm-text="$t('confirmBtn')"
        @confirm="submitFun"
        @cancel="visible = false"
    >
        <b-row class="d-flex justify-content-center my-40">
            <b-col lg="9" md="10" sm="12">
                <div class="mb-20">{{$t('selectedCategoryItem')}}</div>
                <vue-perfect-scrollbar
                    :settings="{maxScrollbarLength: 150}"
                    class="h-24vh bg-FAFAFA"
                >
                    <div class="p-28 h-24vh">
                        <b-form-checkbox-group v-model="tableIds" class="d-flex flex-column">
                            <b-form-checkbox
                                class="mb-28"
                                :value="item.childMenuId"
                                v-for="item in tableList"
                                :key="item.childMenuId">
                                {{item.childMenuName}}
                            </b-form-checkbox>
                        </b-form-checkbox-group>
                    </div>
                </vue-perfect-scrollbar>
            </b-col>
        </b-row>
        <b-row class="d-flex justify-content-center my-40">
            <b-col lg="9" md="10" sm="12">
                <div class="mb-20">{{$t('orderWay')}}</div>
                <b-row class="m-0 p-0">
                    <b-col lg="12" md="12" sm="12">
                        <b-form-checkbox
                            v-model="channelSelected"
                            v-for="(item) in channelOptions"
                            :key="item.id"
                            :value="item.id"
                            @change="channelChangeFun"
                        >{{item.name}}
                        </b-form-checkbox>
                    </b-col>
                </b-row>
                <b-row class="m-0 p-0">
                    <b-col lg="12" md="12" sm="12" class="d-flex pl-40 mt-20">
                        <b-form-checkbox
                            class="mr-20"
                            v-model="modeSelected"
                            v-for="(item) in modeOptions"
                            :key="item.id"
                            :value="item.id"
                            @change="modeChangeFun"
                        >{{item.name}}
                        </b-form-checkbox>
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
    import {
        meal_all,
        menu_channel,
        menu_batch_update_channel
    } from '@/api/modules/product'
    import {mapState} from 'vuex'

    export default {
        props: {
            tableList: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return {
                visible: false,
                tableIds: [],
                channelArr: [],
                channelSelected: null,
                modeSelected: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            channelOptions() {
                this.channelSelected = this.channelArr[0]?.id
                return this.channelArr.map(item => {
                    return {
                        id: item.id,
                        name: item.name
                    }
                })
            },
            modeOptions() {
                this.modeSelected = this.channelArr[0]?.list.map(item => {
                    return item.id
                })
                return this.channelArr[0]?.list
            },
            //勾选的渠道ids，用于表单提交
            channelIds() {
                if (this.channelSelected) {
                    return [this.channelSelected, ...this.modeSelected]
                }
            }
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    Object.assign(this.$data, this.$options.data())
                    return
                }
                menu_channel(this.merchantDetail.merchantId).then(res => {
                    this.channelArr = res
                })
            },
            tableList(newVal) {
                this.tableIds = newVal.map(item => {
                    return item.childMenuId
                })
            }
        },
        methods: {
            submitFun({hideModal, showSubmitLoading}) {
                showSubmitLoading(true)
                menu_batch_update_channel({
                    channelIds: this.channelIds,
                    menuIds: this.tableIds,
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    showSubmitLoading(false)
                    hideModal()
                    this.$message.success()
                }).catch(err => {
                    showSubmitLoading(false)
                })
            },
            channelChangeFun(val) {
                if (val) {
                    this.modeSelected = this.channelArr[0]?.list.map(item => {
                        return item.id
                    })
                } else {
                    this.modeSelected = []
                }
            },
            modeChangeFun(val) {
                if (val.length) {
                    this.channelSelected = this.channelArr[0]?.id
                } else {
                    this.channelSelected = null
                }
            }
        }
    }

</script>

<style lang="scss" scoped>
    .h-24vh {
        width: 100%;
        height: 7vh;
        max-height: 24vh;
    }
</style>
