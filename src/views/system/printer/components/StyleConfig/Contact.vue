<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <AppCollapseHeader title="联系信息" :contraction="contraction"></AppCollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12" class="d-flex">
                    <b-form-checkbox
                        class="mr-40"
                        v-for="(item, index) in userOptions"
                        v-model="userChecked"
                        :value="item.value"
                        :key="index"
                        @change="userChangeFun"
                    >{{item.label}}
                    </b-form-checkbox>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
    import AppCollapseHeader from './AppCollapseHeader'
    import {userOptions} from '@/dictionary/printer'
    import {mapState} from 'vuex'
    export default {
        props: {
            mode: {
                type: String,
                default: 'foreground'
            }
        },
        components: {
            AppCollapseHeader
        },
        data() {
            this.userOptions = userOptions
            this.defaultUser = userOptions.map(item => item.value)
            return {
                contraction: true,
                defaultVisible: true,
                userChecked: []
            }
        },
        computed: {
            ...mapState('printer', ['schemeDetail', 'submitParams'])
        },
        watch: {
            schemeDetail(newVal) {
                const {extendJson} = newVal
                if(extendJson?.userChecked) {
                    //编辑回填
                    this.userChecked = extendJson.userChecked
                    //如果选中的联系信息为空，则默认收起
                    if(newVal.type === 2 && extendJson.userChecked?.length === 0) {
                        this.defaultVisible = false
                        this.contraction = false
                    }else {
                        this.defaultVisible = true
                        this.contraction = true
                    }
                }
            },
            userChecked(newVal) {
                let extendJson = this.submitParams?.extendJson || {}
                extendJson.userChecked = newVal
                this.$store.commit('printer/SUBMIT_PARAMS', {
                    extendJson
                })
            }
        },
        created() {
            const {mode} = this
            if(mode === 'foreground') {
                //默认店铺信息全部选中
                this.userChecked = this.defaultUser
            }else if(mode === 'kitchen') {
                this.userChecked = []
            }
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            },
            userChangeFun(val) {
                this.defaultUser.map(key => {
                    this.$bus.$emit('updateTicketConfig', 'user', {
                        [key]: val.includes(key)
                    })
                })
                this.$bus.$emit('updateTicketConfig', 'user', {
                    showPart: val.length !== 0
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .titleWrp{
        height: 64px;
        border-bottom: 1px solid #e6e6e6;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    .contraction{
        transform: rotate(-90deg);
    }
</style>
