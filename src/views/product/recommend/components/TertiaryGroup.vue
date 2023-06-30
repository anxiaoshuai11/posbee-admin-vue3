<template>
    <div v-if="tertiaryGroup.length">
        <draggable
            v-model="tertiaryGroup"
            class="d-flex flex-wrap pl-40 pr-20"
            style="border-bottom: 1px solid #E6E6E6"
            group="tertiaryGroup"
            animation="300"
            dragClass="dragClass"
            ghostClass="ghostClass"
            chosenClass="chosenClass"
            filter=".disableDrag"
            @end="groupDragEndFun"
            :move="dragMoveFun"
        >
            <div
                :class="setTertiaryItemFun(item)"
                class="tertiary-group px-16 cursor-pointer mr-12 mb-20 user-select-none"
                @click.stop="clickTertiaryGroupFun(item)"
                v-for="item in tertiaryGroup" :key="item.menuId">
                <feather-icon class="canDragon mr-8" icon="ListIcon" size="20" v-if="item.menuId"/>
                <span>{{item.name}}</span>
                <Dropdown
                    v-if="item.menuId"
                    iconSize="16"
                    @edit="editFun(item.menuId)"
                    @delete="deleteFun([item.menuId])">
                </Dropdown>
            </div>
        </draggable>
    </div>
</template>

<script>
    import draggable from 'vuedraggable'
    import Dropdown from './Dropdown'
    import {mapState} from 'vuex'
    import {
        menu_list_next,
        menu_sort,
        menu_remove
    } from '@/api/modules/product'

    export default {
        components: {
            draggable,
            Dropdown
        },
        data() {
            return {
                //三级菜单
                tertiaryGroup: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('recommend', ['curSecondGroup', 'curTertiaryGroup'])
        },
        watch: {
            curSecondGroup(newVal) {
                if (newVal?.menuId) {
                    this.getTertiaryMenuList()
                } else {
                    this.tertiaryGroup = []
                }
            }
        },
        created() {
            this.$bus.$on('getTertiaryMenuList', this.getTertiaryMenuList)
        },
        beforeDestroy() {
            this.$bus.$off('getTertiaryMenuList')
        },
        methods: {
            //获取第三级的分组
            getTertiaryMenuList() {
                const {curSecondGroup, curTertiaryGroup} = this
                //查询下一级分组
                menu_list_next(curSecondGroup.menuId).then(res => {
                    if (res?.length) {
                        //vuex中有第三分组的数据时，则默认选中该分组
                        let list = res?.map(item => {
                            item.active = item.menuId === curTertiaryGroup.menuId
                            return item
                        })
                        this.tertiaryGroup = [{
                            menuId: '',
                            name: this.$t('allSubGroup'),
                            active: !list.some(item => item.active),
                            level: 3
                        }, ...list]
                        if(!curTertiaryGroup.menuId) {
                            //默认选中全部
                            this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', this.tertiaryGroup[0])
                        }
                    } else {
                        this.tertiaryGroup = []
                        //没有三级菜单的时候显示空
                        this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', {})
                    }
                })
            },
            clickTertiaryGroupFun(item) {
                this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', item)
                this.tertiaryGroup = this.tertiaryGroup.map(obj => {
                    obj.active = item.menuId === obj.menuId
                    return obj
                })
            },
            dragMoveFun(e) {
                //relatedContext: 将停靠的对象,设置为false表示不允许停靠和拖拽
                return e.relatedContext.element.key !== 0
            },
            setTertiaryItemFun(item) {
                let classArr = []
                if (item.key === 0) {
                    classArr.push('disableDrag')
                }
                if (item.active) {
                    classArr.push('tertiary-group-active')
                }
                return classArr
            },
            groupDragEndFun() {
                let sorts = this.tertiaryGroup.map((item, sort) => {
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
            deleteFun(ids) {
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
                            this.$message.success()
                            this.getTertiaryMenuList()
                            hideModal()
                            showSubmitLoading()
                        })
                    }
                })
            },
            editFun(menuId) {
                this.$store.commit('groupList/SET_ACTION_POPUP', {
                    visible: true,
                    menuId
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .tertiary-group {
        width: fit-content;
        height: 38px;
        display: flex;
        align-items: center;
    }

    .tertiary-group-active {
        background-color: #F3F2FF;

        span {
            color: #695AFF;
        }
    }
</style>
