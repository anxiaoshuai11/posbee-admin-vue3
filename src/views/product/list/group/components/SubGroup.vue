<template>
    <div class="default-card mt-12 p-40">
        <div class="color333 font-weight-bolder font-medium-4 mb-20">{{$t('subGroup')}}</div>
        <div class="line mb-32"></div>
        <b-row>
            <b-col lg="7" md="12" sm="12">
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
                        <b-form-input v-model="item.name" :placeholder="$t('groupName')"/>
                    </template>
                    <template #cell(actions)="{item, index}">
                        <div class="ws-noWrp">
                            <b-button v-if="item.menuId" variant="flat-primary" class="p-0" @click="toDetailFun(item)">{{ $t('view') }}</b-button>
                            <b-button variant="flat-primary" class="p-0 ml-20" @click="deleteFun(item, index)">{{ $t('delete') }}</b-button>
                        </div>
                    </template>
                </b-table>
            </b-col>
        </b-row>
        <b-button
            class="px-40"
            variant="outline-primary"
            @click="addNewGroupFun">
            {{ $t('addGroup') }}
        </b-button>
        <b-button
            v-show="sortList.length"
            class="px-40 ml-32"
            variant="outline-primary"
            @click="$refs.CopyGroupModal.visible = true">
            {{ $t('copyExistGroup') }}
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
                {key: 'name', label: this.$t('group')},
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
        mounted() {
            this.initSort(this.$refs.dragTable)
        },
        watch: {
            initData(newVal) {
                if (newVal.childMenuList?.length) {
                    this.deleteList = []
                    this.sortList = newVal.childMenuList.map(item => {
                        //标识是detail接口下发的数据
                        item.isServer = true
                        item.isCopy = false
                        item.isDelete = 0
                        return item
                    })
                }
            }
        },
        methods: {
            resetData() {
                this.sortList = []
                this.deleteList = []
            },
            deleteFun(item, index) {
                //menuId有数值，代表是服务端返回,需要修改isDelete
                if(item?.menuId && item.isServer) {
                    this.deleteList.push({
                        ...item,
                        isDelete: 1
                    })
                }
                this.sortList.splice(index, 1)
            },
            addNewGroupFun() {
                this.sortList.push({
                    sort: this.sortList.length,
                    name: '',
                    isDelete: 0,
                    isCopy: false,
                    menuId: ''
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
                        sort: this.sortList.length,
                        name,
                        isCopy: true,
                        isDelete: 0,
                        menuId: obj.childMenuId,
                        copyCount
                    })
                })
            },
            toDetailFun(val) {
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: `${this.$t('leavePageSure')}`,
                    confirmCallback: ({hideModal}) => {
                        hideModal()
                        this.$store.commit('groupList/SET_ACTION_POPUP', {
                            visible: false
                        })
                        setTimeout(() => {
                            this.$store.commit('groupList/SET_ACTION_POPUP', {
                                visible: true,
                                menuId: val.menuId
                            })
                        }, 100)
                    }
                })
            }
        }
    }

</script>

<style>

</style>
