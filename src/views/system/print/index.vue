<template>
    <div class="default-card">
        <div class="py-24 px-40 d-flex align-items-center justify-content-between">
            <SubTitle title="打印设置" remark="打印方案新建成功后，请到门店Pad端绑定打印机"/>
            <b-button class="" variant="primary" @click="$refs.ActionModal.visible = true">
                <feather-icon icon="PlusIcon" size="14"/>
                <span class="ml-8">新建打印方案</span>
            </b-button>
        </div>
        <div class="line"></div>
        <Search v-model="searchForm"></Search>
        <b-table
            class="mt-40"
            :items="tableData"
            responsive="lg"
            :fields="tableColumns"
            show-empty
            primary-key="id"
            no-sort-reset
            hover
            no-local-sorting
            :empty-text="$t('tableNoData')"
        >
            <template #cell(image)="{item}">

            </template>
            <template #cell(name)="{item}">
                <b-link @click="editFun(item)" :to="{}" class="font-weight-bold d-block text-nowrap">
                    {{ item.name }}
                </b-link>
            </template>
            <template #cell(createTime)="{item}">
                <div class="ws-noWrp">
                    <div class="color333">{{item.createTime | formatAMPM()}}</div>
                </div>
            </template>
            <template #cell(actions)="{item}">
                <b-button variant="flat-primary" class="p-0" @click="usageFun(item)">使用情况</b-button>
                <b-button variant="flat-primary" class="p-0 ml-24" @click="editFun(item)">编辑</b-button>
                <b-button variant="flat-primary" class="p-0 ml-24" @click="deleteFun([item.id])">删除</b-button>
            </template>
        </b-table>
        <ActionModal ref="ActionModal"></ActionModal>
    </div>
</template>

<script>
    import Search from './components/Search'
    import ActionModal from './components/ActionModal'
    import {mapState} from 'vuex'
    import {product_printing_list} from '@/api/modules/print'

    export default {
        components: {
            Search,
            ActionModal
        },
        data() {
            this.tableColumns = [
                {key: 'check', label: ''},
                {key: 'image', label: '打印方案名称'},
                {key: 'basePrice', label: '方案类型'},
                {key: 'repertoryNum', label: '就餐方式'},
                {key: '', label: '涉及小票'},
                {key: 'actions', label: '操作'},
            ]
            return {
                searchForm: {
                    name: '',
                    type: null,
                    diningStyle: null
                },
                tableData: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        created() {
            this.$store.commit('print/SET_TYPE_OPTION', [
                {label: '前台打印方案', value: 1},
                {label: '后台打印方案', value: 2},
                {label: '标签打印方案', value: 3}
            ])
            this.$store.commit('print/SET_DINING_STYLE_OPTION', [
                {label: '自营外卖', value: 2},
                {label: '门店自提', value: 3},
                {label: '车道自提', value: 4}
            ])
            this.productPrintingList()
        },
        methods: {
            productPrintingList() {
                const {searchForm, merchantDetail} = this
                product_printing_list({
                    dingStyleId: searchForm.diningStyle?.value || '',
                    merchantId: merchantDetail.merchantId,
                    name: searchForm.name,
                    //方案类型 1:前台打印机 2:后厨打印机 3:标签打印机
                    type: searchForm.type?.value || ''
                }).then(res => {
                    this.tableData = res || []
                })
            },
            paginationFun(val) {

            }
        }
    }

</script>

<style>

</style>
