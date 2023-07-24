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
                        v-for="(item, index) in contactOptions"
                        v-model="checked"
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
    import AppCollapseHeader from './AppCollapseHeader'
    export default {
        components: {
            AppCollapseHeader
        },
        data() {
            this.contactOptions = [
                {label: '联系人', value: 1},
                {label: '收货地址', value: 2},
                {label: '联系电话', value: 3},
            ]
            return {
                contraction: true,
                checked: [1,2,3]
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
