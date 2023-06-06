<template>
    <div class="default-card mt-12 p-40">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">子分组</div>
        <b-row>
            <b-col lg="6" md="12" sm="12">
                <b-table
                    v-show="sortList.length"
                    ref="dragTable"
                    class="border-e6e6e6 w-100"
                    :items="sortList"
                    responsive="lg"
                    :fields="tableColumns"
                    show-empty
                    primary-key="id"
                    no-sort-reset
                    hover
                    :empty-text="$t('tableNoData')"
                >
                    <template #cell(sort)="{item}">
                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
                    </template>
                    <template #cell(name)="{item}">
                        <b-form-input v-model="item.name" placeholder="分组名称"/>
                    </template>
                    <template #cell(actions)="{item, index}">
                        <div class="ws-noWrp">
                            <b-button
                                v-if="item.menuId"
                                variant="flat-primary"
                                class="p-0"
                                @click="toEditPage(item)"
                            >查看
                            </b-button>
                            <b-button
                                variant="flat-primary"
                                class="p-0 ml-20"
                                @click="deleteFun(index)"
                            >删除
                            </b-button>
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button
            class="px-40"
            variant="outline-primary"
            @click="addNewGroupFun"
        >添加分组
        </b-button>
        <b-button
            v-show="sortList.length"
            class="px-40 ml-32"
            variant="outline-primary"
            @click="$refs.CopyGroupModal.visible = true">
            复制已有分组
        </b-button>
        <CopyGroupModal ref="CopyGroupModal" @submit="copyGroupFun"></CopyGroupModal>
    </div>
</template>

<script>
    import {sortTable} from '@/mixins/sortTable'
    import CopyGroupModal from '../../../components/CopyGroupModal'

    export default {
        components: {
            CopyGroupModal
        },
        props: {
            initData: {
                type: Object,
                default: () => {}
            }
        },
        mixins: [sortTable],
        data() {
            this.tableColumns = [
                {key: 'sort', label: ''},
                {key: 'name', label: '分组'},
                {key: 'actions', label: '操作'},
            ]
            return {
                sortList: []
            }
        },
        mounted() {
            this.initSort(this.$refs.dragTable)
        },
        watch: {
            initData(newVal) {
                if (newVal.childMenuList) {
                    this.sortList = newVal.childMenuList
                }
            }
        },
        methods: {
            resetData() {
                Object.assign(this.$data, this.$options.data())
            },
            deleteFun(index) {
                this.sortList.splice(index, 1)
            },
            addNewGroupFun() {
                this.sortList.push({
                    sort: this.sortList.length + 1,
                    name: '',
                })
            },
            copyGroupFun(arr) {
                arr.map(obj => {
                    let name = ''
                    //当前copy的次数
                    let copyCount = 0
                    //存在同名的数量
                    let sameArr = this.sortList.filter(item => item.name.includes(obj.childMenuName) && item.hasOwnProperty('copyCount'))
                    if (sameArr.length) {
                        copyCount = Math.max(...sameArr.map(item => {
                            return item.copyCount
                        })) + 1
                        name = `${obj.childMenuName}copy${copyCount}`
                    } else {
                        name = `${obj.childMenuName}copy`
                    }
                    this.sortList.push({
                        sort: this.sortList.length + 1,
                        name,
                        isCopy: true,
                        isDelete: 0,
                        menuId: obj.childMenuId,
                        copyCount
                    })
                })
            },
            toEditPage(val) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: '确认要离开该界面？',
                    content: '如果要离开该界面，将不会保存您的以上修改。',
                    confirmCallback: ({hideModal}) => {
                        hideModal()
                        this.$store.commit('menuList/SET_ACTION_POPUP', {
                            visible: false
                        })
                        this.$store.commit('groupList/SET_ACTION_POPUP', {
                            visible: true,
                            menuId: val.menuId
                        })
                    }
                })
            }
        }
    }

</script>

<style>

</style>
