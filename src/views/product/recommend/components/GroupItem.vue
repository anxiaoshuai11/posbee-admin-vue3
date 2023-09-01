<template>
    <div class="px-40 px-md-24">
        <AppCollapse>
            <AppCollapseItem isVisible @visible="visibleChange">
                <template slot="header">
                    <div class="d-flex justify-content-between align-items-center cursor-pointer h-28"
                        :class="curItem.highlight ? 'highlight' : ''">
                        <div class="d-flex">
                            <svg class="icon" :class="contraction ? '' : 'contraction'" width="20" height="20"
                                 viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M10 14L4 6L16 6L10 14Z" :fill="iconColor"/>
                            </svg>
                            <span class="font-weight-bolder ml-8">{{curItem.menuName}}</span>
                        </div>
                        <Dropdown
                            offset="20px"
                            right
                            @edit="editFun"
                            @delete="deleteFun"
                            :fillColor="iconColor">
                        </Dropdown>
                    </div>
                </template>
                <div
                    class="group mt-16 pl-28 cursor-pointer user-select-none"
                    :class="itemClass(group)"
                    v-for="(group, index) in curItem.childs"
                    @click="$emit('change', group)"
                    :key="index">{{group.menuName}}
                </div>
            </AppCollapseItem>
        </AppCollapse>
        <b-button
            size="md"
            class="w-100 mt-24 mb-40 d-flex align-items-center justify-content-center"
            variant="outline-primary"
            @click="$emit('addGroupBtn', curItem)">
            <feather-icon icon="PlusIcon" size="18"/>
            <span class="ml-12">{{$t('addGroup')}}</span>
        </b-button>
    </div>
</template>

<script>
    import Dropdown from './Dropdown'
    import {mapState} from 'vuex'
    import {
        menu_remove
    } from '@/api/modules/product'

    export default {
        components: {
            Dropdown
        },
        props: {
            curItem: {
                type: Object,
                default: () => {}
            }
        },
        data() {
            return {
                //是否收缩
                contraction: true
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            iconColor() {
                return this.curItem.highlight ? '#695AFF' : '#333333'
            },
        },
        methods: {
            visibleChange(val) {
                this.contraction = val
            },
            itemClass(group) {
                return group.highlight ? 'highlight' : (group.active ? 'item-active' : '')
            },
            deleteFun() {
                if (this.$permissionIntercept(this.$route.name)) return;
                const {curItem, merchantDetail} = this

                this.$bus.$emit('confirmModal', {
                    visible: true,
                    // `确认要移除 {${curItem.menuName}} 菜单？`
                    content: this.langReplace(this.$t('confirmRemoveMenu'), curItem.menuName),
                    confirmCallback: ({hideModal, showSubmitLoading}) => {
                        showSubmitLoading(true)
                        menu_remove({
                            ids: [curItem.menuId],
                            merchantId: merchantDetail.merchantId
                        }).then(res => {
                            this.$bus.$emit('menuListFirst')
                            this.$store.commit( 'recommend/SET_CUR_FIRST_GROUP',{})
                            this.$message.success()
                            showSubmitLoading(false)
                            hideModal()
                        })
                    }
                })
            },
            editFun() {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$store.commit('menuList/SET_ACTION_POPUP', {
                    visible: true,
                    menuId: this.curItem.menuId
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .group {
        width: 100%;
        line-height: 24px;
    }

    .highlight {
        color: #695AFF;
        background-color: #E8E5FF;
    }

    .item-active {
        color: #695AFF;
    }

    .icon {
        transform: rotate(0);
        transition: 500ms all;
    }

    .contraction {
        transform: rotate(-90deg);
    }

    .h-28 {
        height: 28px;
    }
</style>
