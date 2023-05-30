<template>
    <div class="default-card pb-40">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle title="多语言管理"></SubTitle>
            <div>
                <b-button
                    variant="primary"
                    class="mr-20 px-40"
                    @click="$refs.ImportPopup.visible = true"
                >导入
                </b-button>
                <b-button
                    variant="success"
                    class="px-40"
                    @click="exportFun"
                >导出
                </b-button>
            </div>
        </div>
        <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3">
            <template slot="right">
                <b-button variant="outline-secondary" @click="languageManager">管理语言</b-button>
            </template>
        </Tab>
        <!-- 菜单 -->
        <MenuTab v-show="activeIndex === 0"></MenuTab>
        <!-- 就餐方式 快速备注 退款原因 -->
        <TableList v-show="activeIndex !== 0" :activeIndex="activeIndex"></TableList>
        <!-- 管理语言 -->
        <LanguageModal ref="languageModal"></LanguageModal>
        <ImportPopup ref="ImportPopup"></ImportPopup>
    </div>
</template>
<script>
    import MenuTab from "./components/MenuTab.vue"
    import TableList from "./components/TableStyle01.vue"
    import LanguageModal from "./components/LanguageModal.vue"
    import ImportPopup from '../components/ImportPopup'
    import {mapState} from 'vuex'
    import {language_export} from '@/api/modules/language'

    export default {
        components: {
            MenuTab,
            TableList,
            LanguageModal,
            ImportPopup
        },
        data() {
            return {
                tabArr: [
                    {text: '菜单'},
                    {text: '就餐方式'},
                    {text: '快速备注'},
                    {text: '退款原因'},
                ],
                activeIndex: 0
            };
        },
        computed: {
          ...mapState('user', ['merchantDetail'])
        },
        methods: {
            languageManager() {
                this.$refs.languageModal.visible = true
            },
            exportFun() {
                const {merchantId} = this.merchantDetail
                language_export(merchantId).then(res => {

                })
            }
        }
    }
</script>
