<template>
    <AppCollapse>
        <AppCollapseItem isVisible @visible="visibleChange">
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
            return {
                contraction: true,
                userChecked: []
            }
        },
        created() {
            const {mode} = this
            if(mode === 'foreground') {
                //默认店铺信息全部选中
                this.userChecked = this.defaultUser = userOptions.map(item => item.value)
            }else if(mode === 'kitchen') {
                this.userChecked = this.defaultUser = []
            }else if(mode === 'tag') {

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
