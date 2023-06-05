<template>
    <AppCollapse>
        <AppCollapseItem isVisible @visible="visibleChange">
            <template slot="header">
                <AppCollapseHeader title="页脚" :contraction="contraction"></AppCollapseHeader>
            </template>
            <b-row class="p-20 bg-FAFAFA mt-20">
                <b-col cols="12">
                    <b-form-checkbox v-model="receiptPicture.checked">
                        <div>小票图片</div>
                        <div class="color999">JPG、BMP、PNG、GIF，文件大小：5MB以下</div>
                    </b-form-checkbox>
                    <b-form-input class="mt-20" maxlength="2" v-model="receiptPicture.description" placeholder="请输入小票描述" />
                    <PUpload
                        class="mt-20"
                        :fileList.sync="fileList"
                        autoUpload
                        folder="product"
                        @onSuccess=""
                    />
                    <b-form-checkbox class="mt-40" v-model="bottomCopy.checked">底部文案</b-form-checkbox>
                    <b-form-textarea
                        class="mt-20"
                        v-model="bottomCopy.description"
                        placeholder="请输入文案内容退"
                        rows="4"
                        maxlength="300"
                    />
                    <div class="d-flex mt-40">
                        <b-form-checkbox v-model="diningStyleChecked">就餐方式</b-form-checkbox>
                        <b-form-checkbox class="ml-20" v-model="printTimeChecked">打印时间</b-form-checkbox>
                        <b-form-checkbox class="ml-20" v-model="printerNameChecked">打印机名称</b-form-checkbox>
                    </div>
                    <div class="d-flex align-items-center pt-20">
                        <span class="mr-20">底部留白</span>
                        <v-select
                            style="background-color: #ffffff"
                            class="w-160"
                            v-model="leaveBlank"
                            :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                            label="label"
                            :options="blankOptions"
                            :clearable="false"
                        />
                    </div>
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
            this.blankOptions = [
                {label: '不留白', value: 0},
                {label: '1行', value: 1},
                {label: '2行', value: 2},
                {label: '3行', value: 3},
                {label: '4行', value: 4},
                {label: '5行', value: 5},
                {label: '6行', value: 6},
                {label: '7行', value: 7},
                {label: '8行', value: 8},
                {label: '9行', value: 9},
                {label: '10行', value: 10},
            ]
            return {
                contraction: true,
                //小票图片
                receiptPicture: {
                    checked: true,
                    description: ''
                },
                fileList: [],
                //底部文案
                bottomCopy: {
                    checked: true,
                    description: ''
                },
                //就餐方式
                diningStyleChecked: true,
                //打印时间
                printTimeChecked: true,
                //打印机名称
                printerNameChecked: true,
                //底部留白
                leaveBlank: this.blankOptions[0]
            }
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            }
        }
    }

</script>

<style>

</style>
