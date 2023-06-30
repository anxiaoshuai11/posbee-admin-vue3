<template>
    <!--点餐渠道-->
    <div class="default-card p-40 mt-12">
        <div class="color333 font-weight-bolder font-medium-4 mb-40 ">{{$t('orderWay')}}</div>
        <b-row class="m-0 p-0">
            <b-col lg="12" md="12" sm="12">
                <b-form-checkbox
                    v-model="channelSelected"
                    v-for="(item) in channelOptions"
                    :key="item.id"
                    :value="item.id"
                    @change="channelChangeFun"
                >
                    {{item.name}}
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
                >
                    {{item.name}}
                </b-form-checkbox>
            </b-col>
        </b-row>
    </div>
</template>

<script>
    import {menu_channel} from '@/api/modules/product'
    import {mapState} from 'vuex'

    export default {
        props: {
            initData: {
                type: Object,
                default: () => {
                }
            }
        },
        data() {
            return {
                //服务端返回的渠道数据
                channelArr: [],
                channelSelected: null,
                modeSelected: [],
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
            initData(newVal) {
                if (!newVal) {
                    return
                }
                const {channelList} = newVal
                if (!channelList) {
                    return
                }
                this.channelSelected = channelList[0].isChange ? channelList[0].changeChannelOrderingId : null

                let modeArr = channelList[0].child.filter(item => item.isChange)
                this.modeSelected = modeArr.map(item => {
                    return item.changeChannelOrderingId
                })
            }
        },
        mounted() {
            this.getChannelList()
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
                this.getChannelList()
            },
            getChannelList() {
                menu_channel(this.merchantDetail.merchantId).then(res => {
                    this.channelArr = res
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

<style>

</style>
