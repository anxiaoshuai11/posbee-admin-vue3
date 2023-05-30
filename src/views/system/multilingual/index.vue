<template>
    <div class="default-card">
        <div class="w-100 px-40 pt-40 d-flex justify-content-between">
            <SubTitle title="多语言管理"></SubTitle>
            <div>
                <b-button size="md" variant="primary" class="mr-20 px-40">导入</b-button>
                <b-button size="md" variant="success" class="px-40">导出</b-button>
            </div>
        </div>
        <Tab :tabArr.sync="tabArr" :activeIndex.sync="activeIndex" class="mt-3">
            <template slot="right">
                <b-button size="md" variant="outline-secondary" @click="languageManager">管理语言</b-button>
            </template>
        </Tab>
        <!-- 菜单 -->
        <MenuTab v-show="activeIndex === 0"></MenuTab>
        <!-- 就餐方式 快速备注 退款原因 -->
        <TableList v-show="activeIndex !== 0" :activeIndex="activeIndex"></TableList>
        <!-- 管理语言 -->
        <LanguageModal ref="languageModal"></LanguageModal>
    </div>
</template>
<script>
import MenuTab from "./components/MenuTab.vue"
import TableList from "./components/TableStyle01.vue"
import LanguageModal from "./components/LanguageModal.vue"
export default {
    components: {
        MenuTab,
        TableList,
        LanguageModal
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
    methods:{
        languageManager(){
            this.$refs.languageModal.visible = true
        }
    }
}
</script>
