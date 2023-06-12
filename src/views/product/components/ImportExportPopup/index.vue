<template>
    <PSidebar
        style="background-color: #ffffff"
        :visible.sync="visible"
        title="导入导出"
        :cancelFun="closePopup"
    >
        <b-row class="d-flex justify-content-center">
            <b-col lg="10" md="10" sm="12" class="pt-20">
                <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" removePaddingX>
                    <template slot="right">
                        <SubmitButton
                            :loading="exportLoading"
                            variant="success"
                            loadingText="导出中"
                            text="导出菜单"
                            @click="menuExportFun"/>
                    </template>
                </Tab>
                <ImportMenu v-if="activeIndex === 0"></ImportMenu>
                <ImportMealImage v-if="activeIndex === 1" @closePopup="closePopup"></ImportMealImage>
            </b-col>
        </b-row>
    </PSidebar>
</template>

<script>
    import ImportMenu from './ImportMenu'
    import ImportMealImage from './ImportMealImage'
    import {mapState} from 'vuex'
    import {menu_product_export} from '@/api/modules/product'
    import {exportFileFun} from '@/utils/export'

    export default {
        components: {
            ImportMenu,
            ImportMealImage
        },
        data() {
            return {
                visible: false,
                tabArr: [
                    {text: '导入菜单'},
                    {text: '导入餐品图片'}
                ],
                activeIndex: 0,
                exportLoading: false
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        watch: {
            visible(newVal) {
                if (!newVal) {
                    this.activeIndex = 0
                    let initArr = ['importType', 'importProgress', 'fileList', 'importStatus', 'step']
                    initArr.map(name => {
                        this[name] = this.$options.data()[name]
                    })
                }
            }
        },
        methods: {
            closePopup() {
                this.visible = false
            },
            menuExportFun() {
                const {merchantId} = this.merchantDetail
                this.exportLoading = true

                menu_product_export(merchantId).then(response => {
                    exportFileFun(response, 'Menu_export.xlsx')
                    this.exportLoading = false
                }).catch(err => {
                    this.exportLoading = false
                })
            }
        }
    }

</script>

<style lang="scss" scoped>

</style>
