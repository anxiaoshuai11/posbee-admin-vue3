<template>
    <div class="w-100">
        <div class="subgroup w-100 mb-20">
            <b-row class="w-100 pt-20 pb-24 m-0 px-40">
                <b-col lg="6" md="6" sm="12" class="p-0">
                    <div>{{$t('menugroup')}}</div>
                    <div class="d-flex align-items-center mt-8">
                        <span class="font-weight-bolder font-medium-4 mr-12">{{curFirstGroup.menuName}}</span>
                        <Dropdown @edit="editFun(curFirstGroup.menuId)" @delete="deleteFun([curFirstGroup.menuId], 1)"></Dropdown>
                    </div>
                </b-col>
                <b-col lg="6" md="6" sm="12" class="d-flex align-items-center justify-content-end p-0">
                    <b-button
                        v-if="curTableGroup.level !== 3"
                        v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                        variant="primary"
                        @click="manageGroupFun"
                    >{{$t('subGroupManage')}}
                    </b-button>
                </b-col>
            </b-row>
            <draggable
                v-if="subgroupList.length"
                v-model="subgroupList"
                id="subDraggable"
                class="d-flex flex-wrap pl-40 pr-20"
                group="subgroupList"
                animation="300"
                dragClass="dragClass"
                ghostClass="ghostClass"
                chosenClass="chosenClass"
                filter=".disableDrag"
                @start=""
                @end="groupDragEndFun"
                :move="dragMoveFun"
            >
                <div
                    :class="[...setSubItemFun(item), wrapClass]"
                    class="secondary-group px-16 cursor-pointer mr-12 user-select-none"
                    @click.stop="clickSubgroupFun(item)"
                    v-for="(item, index) in subgroupList" :key="index">
                    <feather-icon class="canDragon mr-8" icon="ListIcon" size="20" v-if="item.menuId"/>
                    <span>{{item.name}}</span>
                    <Dropdown
                        v-if="item.menuId"
                        iconSize="16"
                        @edit="editFun(item.menuId)"
                        @delete="deleteFun([item.menuId], 2)">
                    </Dropdown>
                </div>
            </draggable>
        </div>
        <TertiaryGroup></TertiaryGroup>
    </div>
</template>

<script>
    import draggable from 'vuedraggable'
    import Dropdown from './Dropdown'
    import TertiaryGroup from './TertiaryGroup'
    import {mapState, mapGetters} from 'vuex'
    import {
        menu_list_next,
        menu_remove,
        menu_sort
    } from '@/api/modules/product'

    export default {
        components: {
            draggable,
            Dropdown,
            TertiaryGroup,
        },
        data() {
            return {
                //二级菜单
                subgroupList: [],
                //是否换行了
                isWrap: false
            }
        },
        computed: {
            ...mapState('recommend', ['curFirstGroup', 'curSecondGroup', 'curTertiaryGroup']),
            ...mapState('user', ['merchantDetail']),
            ...mapGetters('recommend', ['curTableGroup']),
            wrapClass() {
                return this.isWrap ? 'mb-20' : ''
            }
        },
        watch: {
            curFirstGroup: {
                handler(newVal) {
                    if (!newVal?.menuId) {
                        return
                    }
                    this.$store.commit('recommend/SET_CUR_SECOND_GROUP', {})
                    this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', {})
                    this.getSecondMenuList()
                },
                immediate: true
            }
        },
        created() {
          this.$bus.$on('getSecondMenuList', this.getSecondMenuList)
        },
        mounted() {
            this.initDraggableClass()
            window.addEventListener('resize', this.initDraggableClass)
        },
        beforeDestroy() {
            window.removeEventListener('resize', this.initDraggableClass)
            this.$bus.$off('getSecondMenuList')
        },
        methods: {
            //获取第二级分组列表
            getSecondMenuList() {
                const {curFirstGroup, curSecondGroup} = this
                //查询下一级分组
                menu_list_next(curFirstGroup.menuId).then(res => {
                    if(res?.length) {
                        let list = res?.map(item => {
                            item.active = item.menuId === curSecondGroup.menuId
                            return item
                        })

                        this.subgroupList = [{
                            menuId: '',
                            name: this.$t('allSubGroup'),
                            //如果list中没有active，则默认选中全部子分组
                            active: !list.some(item => item.active),
                            level: 2
                        }, ...list]
                        this.$emit('update:flag', true)
                    }else {
                        this.subgroupList = []
                        //没有二级菜单的时候显示空
                        this.$store.commit('recommend/SET_CUR_SECOND_GROUP', {})
                        this.$emit('update:flag', false)
                    }
                })
            },
            editFun(menuId) {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$store.commit('groupList/SET_ACTION_POPUP', {
                    visible: true,
                    menuId
                })
            },
            deleteFun(ids, level) {
                if (this.$permissionIntercept(this.$route.name)) return;
                const {merchantDetail} = this
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: this.$t('sureRemoveGroup'),
                    confirmCallback: ({hideModal, showSubmitLoading}) => {
                        showSubmitLoading(true)
                        menu_remove({
                            ids,
                            merchantId: merchantDetail.merchantId
                        }).then(res => {
                            if(level === 1) {
                                //一级分组
                                this.$store.commit('recommend/SET_CUR_FIRST_GROUP', {})
                                this.$store.commit('recommend/SET_CUR_SECOND_GROUP', {})
                                this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', {})
                                this.$bus.$emit('menuListFirst')
                            }else if(level === 2) {
                                //二级分组
                                this.getSecondMenuList()
                            }
                            this.$message.success()
                            hideModal()
                            showSubmitLoading(false)
                        })
                    }
                })
            },
            //设置多行分组的样式
            initDraggableClass() {
                this.debounceFun(() => {
                    //判断拖拽的是否换行
                    const draggableNode = document.getElementById('subDraggable')
                    if (draggableNode?.clientHeight < 60) {
                        this.isWrap = false
                    }
                    if (draggableNode?.clientHeight > 60 && !this.isWrap) {
                        this.isWrap = true
                    }
                }, 500)()
            },
            setSubItemFun(item) {
                let classArr = []
                if (!item.menuId) {
                    classArr.push('disableDrag')
                }
                if (item.active) {
                    classArr.push('secondary-group-active')
                }
                return classArr
            },
            clickSubgroupFun(obj) {
                this.$store.commit('recommend/SET_CUR_SECOND_GROUP', obj)
                this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', {})
                this.subgroupList = this.subgroupList.map(item => {
                    item.active = item.menuId === obj.menuId
                    return item
                })
            },
            dragMoveFun(e) {
                //relatedContext: 将停靠的对象,设置为false表示不允许停靠和拖拽
                return e.relatedContext.element.menuId !== ''
            },
            groupDragEndFun(val) {
                if(val.newIndex === val.oldIndex) {
                    return
                }
                let sorts = this.subgroupList.map((item, sort) => {
                    return {
                        id: item.menuId,
                        sort
                    }
                })
                menu_sort({
                    merchantId: this.merchantDetail.merchantId,
                    pbSortDTO: {
                        sorts
                    }
                }).then(res => {
                    this.$message.success()
                })
            },
            //管理子分组
            manageGroupFun() {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$store.commit('groupList/SET_ACTION_POPUP', {
                    visible: true,
                    menuId: this.curTableGroup.menuId,
                    //滚动到对应的节点
                    scrollNode: 'groupSubGroup',
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .subgroup {
        background-color: #F5F5FA;
    }

    .secondary-group {
        width: fit-content;
        height: 38px;
        display: flex;
        align-items: center;
    }

    .secondary-group-active {
        background-color: #ffffff;
    }

</style>
