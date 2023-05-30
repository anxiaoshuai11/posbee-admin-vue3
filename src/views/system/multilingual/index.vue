<template>
    <div class="default-card">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle title="多语言管理"></SubTitle>
            <div>
                <b-button size="md" variant="primary" class="mr-1" @click="handleImport">导入</b-button>
                <b-button size="md" variant="success" @click="handleExport">导出</b-button>
            </div>
        </div>
        <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3">
            <template slot="right">
                <b-button size="md" variant="outline-secondary" @click="languageManager">管理语言</b-button>
            </template>
        </Tab>


        <!-- 菜单 -->
        <MenuTab v-show="activeIndex === 0"></MenuTab>
        <!-- 就餐方式 -->
        <DingstyleTab v-if="activeIndex === 1"></DingstyleTab>
        <!-- 快速备注 退款原因 -->
        <QuickTabs v-show="activeIndex == 2 || activeIndex == 3" :activeIndex="activeIndex"></QuickTabs>


        <!-- 管理语言 -->
        <LanguageModal ref="languageModal"></LanguageModal>
    </div>
</template>
<script>
import {
    language_export
} from '@/api/modules/language'
import { mapState } from 'vuex'
import MenuTab from "./components/MenuTab.vue"
import QuickTabs from "./components/QuickTabs.vue"
import LanguageModal from "./components/LanguageModal.vue"
import DingstyleTab from './components/Dingstyle.vue'
export default {
    components: {
        MenuTab,
        QuickTabs,
        LanguageModal,
        DingstyleTab
    },
    data() {
        return {
            tabArr: [
                { text: '菜单' },
                { text: '就餐方式' },
                { text: '快速备注' },
                { text: '退款原因' },
            ],
            activeIndex: 0
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    methods: {
        languageManager() {
            this.$refs.languageModal.visible = true
        },
        handleImport() {
            this.$router.push({ name: 'import' })
        },
        handleExport() {
            language_export(this.userInfo.merchantId).then(res => {
                console.log(res,'导出');
            })
        }
    }
}
</script>