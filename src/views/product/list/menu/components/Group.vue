<template>
    <div class="default-card p-40 mt-12" id="menuGroup">
        <div class="color333 font-weight-bolder font-medium-4 mb-40">{{$t('menugroup')}}</div>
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
                    primary-key="sort"
                    no-sort-reset
                    hover
                    :empty-text="$t('tableNoData')"
                >
                    <template #cell(sort)="{item}">
                        <feather-icon icon="ListIcon" size="24" class="cursor-pointer"/>
                    </template>
                    <template #cell(name)="{item}">
                        <b-form-input v-model="item.name" :placeholder="$t('groupName')"/>
                    </template>
                    <template #cell(actions)="{item, index}">
                        <div class="ws-noWrp">
                            <b-button
                                v-if="item.menuId"
                                variant="flat-primary"
                                class="p-0 mr-20"
                                @click="toEditPage(item)"
                            >{{$t('view')}}
                            </b-button>
                            <b-button
                                variant="flat-primary"
                                class="p-0"
                                @click="deleteGroup(item, index)"
                            >{{$t('delete')}}
                            </b-button>
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button
            variant="outline-primary"
            @click="addNewGroup">
            {{sortList.length ? $t('addNewGroup') : $t('addGroup')}}
        </b-button>
        <b-button
            v-if="sortList.length"
            class="ml-20"
            variant="outline-primary"
            @click="$refs.SelectedGroupModal.visible = true">
            {{$t('copyExistGroup')}}
        </b-button>
        <!--复制已有分组弹窗-->
        <CopyGroupModal ref="SelectedGroupModal" @submit="copyGroupFun"></CopyGroupModal>
    </div>
</template>

<script>
    import {sortTable} from '@/mixins/sortTable'
    import CopyGroupModal from '../../../components/CopyGroupModal'

    export default {
        props: {
            initData: {
                type: Object,
                default: () => {
                }
            }
        },
        components: {
            CopyGroupModal
        },
        mixins: [sortTable],
        data() {
            this.tableColumns = [
                {key: 'sort', label: ''},
                {key: 'name', label: this.$t('groupName')},
                {key: 'actions', label: this.$t('actions')},
            ]
            return {
                sortList: [],
                //删除的数组
                deleteList: []
            }
        },
        computed: {
            childMenuList() {
                let list = this.sortList.filter(item => item.name !== '')
                return [
                    ...this.deleteList,
                    ...list.map((item, sort) => {
                        return {
                            ...item,
                            sort
                        }
                    })
                ]
            }
        },
        watch: {
            initData(newVal) {
                if (newVal.childMenuList?.length) {
                    this.deleteList = []
                    this.sortList = newVal.childMenuList?.map((item) => {
                        //标识是detail接口下发的数据
                        item.isServer = true
                        item.isCopy = false
                        item.isDelete = 0
                        return item
                    })
                }
            }
        },
        mounted() {
            this.initSort(this.$refs.dragTable)
        },
        methods: {
            resetData() {
                this.sortList = []
                this.deleteList = []
            },
            addNewGroup() {
                this.sortList.push({
                    sort: this.sortList.length,
                    name: '',
                    isDelete: 0,
                    isCopy: false,
                    menuId: ''
                })
            },
            deleteGroup(item, index) {
                //menuId有数值，代表是服务端返回,需要修改isDelete
                if(item?.menuId && item.isServer) {
                    this.deleteList.push({
                        ...item,
                        isDelete: 1
                    })
                }
                this.sortList.splice(index, 1)
            },
            toEditPage(val) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    title: this.$t('leavePage'),
                    content: this.$t('leaveNOSave'),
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
                        sort: this.sortList?.length + 1,
                        name,
                        isCopy: true,
                        isDelete: 0,
                        menuId: obj.childMenuId,
                        copyCount
                    })
                })
            }
        }
    }

</script>

<style>

</style>
