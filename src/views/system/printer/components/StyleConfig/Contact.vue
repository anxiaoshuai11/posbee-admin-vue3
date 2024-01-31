<template>
    <AppCollapse>
        <AppCollapseItem :isVisible.sync="defaultVisible" @visible="visibleChange">
            <template slot="header">
                <CollapseHeader :title="$t('cancatInfo')" :contraction="contraction"></CollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12" class="d-flex">
                    <b-form-checkbox
                        class="mr-40"
                        v-for="(item, index) in userOptions"
                        v-model="userChecked"
                        :value="item.value"
                        :key="index"
                    >{{item.label}}
                    </b-form-checkbox>
                </b-col>
            </b-row>
        </AppCollapseItem>
    </AppCollapse>
</template>

<script>
    import CollapseHeader from './CollapseHeader'
    import {userOptions} from '@/dictionary/printer'
    import {mapState} from 'vuex'
    export default {
        components: {
            CollapseHeader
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
                if(!newVal.ticketConfig) {
                    //初始化
                    if(newVal.type === 1) {
                        //前台
                        this.userChecked = this.defaultUser
                    }else {
                        //后厨
                        this.userChecked = []
                    }
                    return
                }
                const {ticketConfig} = newVal
                if(ticketConfig.user) {
                    let check = []
                    for (let key in ticketConfig.user) {
                        let bool = ticketConfig.user[key]
                        if(typeof bool === 'boolean' && bool && key !== 'showPart') {
                            check.push(key)
                        }
                    }
                    this.userChecked = check
                }
                if(this.userChecked ?.length === 0) {
                    this.defaultVisible = false
                    this.contraction = false
                }else {
                    this.defaultVisible = true
                    this.contraction = true
                }
            },
            userChecked(newVal) {
                let obj = {}
                this.defaultUser.map(key => {
                    obj[key] = newVal.includes(key)
                })
                this.$bus.$emit('updateTicketConfig', 'user', {
                    showPart: newVal.length !== 0,
                    ...obj
                })
            }
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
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
