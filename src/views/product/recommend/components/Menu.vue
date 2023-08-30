<template>
    <div class="group">
        <div class="p-40 p-md-24">
            <SubTitle :title="$t('menuManage')"></SubTitle>
            <b-form-input
                v-model="menuName"
                trim
                class="mt-24 h-46"
                ref="searchInput"
                @blur="menuListFirst"
                @keyup.enter.native="menuListFirst"
                :placeholder="$t('searchMenuOrGroup')"/>
            <b-button
                size="md"
                class="w-100 mt-24 d-flex align-items-center justify-content-center"
                variant="primary"
                @click="creatMenuFun">
                <feather-icon icon="PlusIcon" size="18"/>
                <span class="ml-12">{{$t('addNew')}}</span>
            </b-button>
        </div>
        <div class="line"></div>
        <template v-if="groupMenuArr.length && !menuName">
            <div class="py-28 px-40 px-md-24 d-flex justify-content-between align-items-center">
                <b-form-checkbox
                    :checked="checkAllMenu"
                    class="custom-control-primary user-select-none"
                    @change="(val) => $emit('update:checkAllMenu', val)"
                >{{$t('allMenu')}}
                </b-form-checkbox>
                <div @click="sortVisible = true">
                    <svg class="cursor-pointer" width="24" height="24" viewBox="0 0 24 24" fill="none"
                         xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M20.1802 6.8156C20.0779 6.81448 19.9769 6.79263 19.8833 6.75138C19.7896 6.71013 19.7053 6.65033 19.6354 6.5756L17.9122 4.7288L16.189 6.5744C16.122 6.6477 16.041 6.70693 15.9508 6.74863C15.8606 6.79033 15.7631 6.81367 15.6638 6.81729C15.5645 6.8209 15.4655 6.80473 15.3725 6.7697C15.2795 6.73467 15.1945 6.68149 15.1223 6.61325C15.05 6.54502 14.9921 6.4631 14.9519 6.37226C14.9117 6.28142 14.8899 6.18349 14.8879 6.08416C14.8859 5.98483 14.9036 5.88609 14.9402 5.79369C14.9767 5.7013 15.0312 5.6171 15.1006 5.546L17.3998 3.0956C17.4697 3.02086 17.554 2.96106 17.6477 2.91981C17.7413 2.87856 17.8423 2.85672 17.9446 2.8556C18.0474 2.85365 18.1494 2.87411 18.2435 2.91555C18.3376 2.957 18.4215 3.01844 18.4894 3.0956L20.7874 5.5448C20.921 5.68966 20.9928 5.88085 20.9876 6.0778C20.9825 6.27474 20.9007 6.46192 20.7598 6.5996C20.5892 6.71756 20.3914 6.79024 20.185 6.8108L20.1802 6.8156ZM17.8798 21.3596C17.777 21.3615 17.6751 21.3411 17.581 21.2996C17.4869 21.2582 17.403 21.1968 17.335 21.1196L15.037 18.6704C14.9693 18.5988 14.9164 18.5145 14.8813 18.4224C14.8462 18.3304 14.8295 18.2323 14.8323 18.1338C14.8351 18.0353 14.8573 17.9383 14.8975 17.8483C14.9378 17.7584 14.9954 17.6773 15.067 17.6096C15.1387 17.5419 15.2229 17.489 15.315 17.4539C15.407 17.4188 15.5051 17.4021 15.6036 17.4049C15.7021 17.4077 15.7991 17.4298 15.8891 17.4701C15.979 17.5104 16.0601 17.568 16.1278 17.6396L17.851 19.484L19.5754 17.6396C19.7127 17.499 19.8997 17.4179 20.0962 17.4139C20.2926 17.41 20.4828 17.4834 20.6256 17.6183C20.7684 17.7533 20.8525 17.939 20.8596 18.1353C20.8668 18.3317 20.7965 18.523 20.6638 18.668L18.3658 21.1196C18.3058 21.2708 18.0934 21.3596 17.8858 21.3596H17.8798Z"
                            fill="#999999"/>
                        <path
                            d="M17.88 20.153C17.7805 20.1539 17.6818 20.135 17.5896 20.0974C17.4974 20.0597 17.4137 20.0041 17.3433 19.9337C17.2729 19.8633 17.2173 19.7796 17.1796 19.6874C17.142 19.5952 17.1231 19.4965 17.124 19.397V4.69936C17.124 4.49886 17.2037 4.30656 17.3455 4.16479C17.4872 4.02301 17.6795 3.94336 17.88 3.94336C18.0805 3.94336 18.2728 4.02301 18.4146 4.16479C18.5564 4.30656 18.636 4.49886 18.636 4.69936V19.397C18.637 19.4965 18.6181 19.5952 18.5805 19.6874C18.5428 19.7796 18.4872 19.8633 18.4168 19.9337C18.3464 20.0041 18.2626 20.0597 18.1705 20.0974C18.0783 20.135 17.9796 20.1539 17.88 20.153ZM11.9544 8.78176H4.00084C3.80034 8.78176 3.60805 8.70211 3.46627 8.56033C3.32449 8.41855 3.24484 8.22626 3.24484 8.02576C3.24484 7.82526 3.32449 7.63296 3.46627 7.49119C3.60805 7.34941 3.80034 7.26976 4.00084 7.26976H11.9544C12.054 7.2688 12.1527 7.2877 12.2449 7.32535C12.337 7.363 12.4208 7.41865 12.4912 7.48904C12.5616 7.55944 12.6172 7.64316 12.6549 7.73532C12.6925 7.82747 12.7114 7.92621 12.7104 8.02576C12.7074 8.2253 12.6267 8.4158 12.4856 8.55691C12.3445 8.69802 12.154 8.77867 11.9544 8.78176ZM11.9544 12.593H4.00084C3.80034 12.593 3.60805 12.5133 3.46627 12.3715C3.32449 12.2298 3.24484 12.0375 3.24484 11.837C3.24484 11.6365 3.32449 11.4442 3.46627 11.3024C3.60805 11.1606 3.80034 11.081 4.00084 11.081H11.9544C12.054 11.08 12.1527 11.0989 12.2449 11.1365C12.337 11.1742 12.4208 11.2298 12.4912 11.3002C12.5616 11.3706 12.6172 11.4544 12.6549 11.5465C12.6925 11.6387 12.7114 11.7374 12.7104 11.837C12.7074 12.0365 12.6267 12.227 12.4856 12.3681C12.3445 12.5092 12.154 12.5899 11.9544 12.593ZM11.9244 16.9478H3.97084C3.77034 16.9478 3.57805 16.8681 3.43627 16.7263C3.29449 16.5846 3.21484 16.3923 3.21484 16.1918C3.21484 15.9913 3.29449 15.799 3.43627 15.6572C3.57805 15.5154 3.77034 15.4358 3.97084 15.4358H11.9244C12.024 15.4348 12.1227 15.4537 12.2149 15.4913C12.307 15.529 12.3908 15.5847 12.4612 15.655C12.5316 15.7254 12.5872 15.8092 12.6249 15.9013C12.6625 15.9935 12.6814 16.0922 12.6804 16.1918C12.6774 16.3913 12.5967 16.5818 12.4556 16.7229C12.3145 16.864 12.124 16.9447 11.9244 16.9478Z"
                            fill="#999999"/>
                    </svg>
                </div>
            </div>
            <vue-perfect-scrollbar
                :settings="{maxScrollbarLength: 150}"
                class="listWrp pt-8"
            >
                <GroupItem
                    v-for="(item, index) in groupMenuArr"
                    :key="index"
                    :curItem="item"
                    @addGroupBtn="addGroupFun(item)"
                    @change="groupChangeFun"
                >
                </GroupItem>
            </vue-perfect-scrollbar>
        </template>
        <div
            v-if="!groupMenuArr.length && !menuName"
            class="listWrp font-medium-4 d-flex align-items-center justify-content-center"
        >{{$t('creatNew')}}
        </div>
        <div v-if="menuName && !groupMenuArr.length" class="pt-20 px-40 px-md-24 listWrp">
            <div>{{ $t('searchResults') }}</div>
            <div class="w-100 h-100 d-flex justify-content-center align-items-center font-weight-bolder font-medium-1">
                {{$t('noContent')}}
            </div>
        </div>
        <!--新建菜单-->
        <MenuActionPopup></MenuActionPopup>
        <!--添加分组-->
        <GroupActionPopup></GroupActionPopup>
        <SortTableModal
            v-model="sortVisible"
            ref="SortTable"
            :title="$t('menuSort')"
            :columns="sortColumns"
            :tableData="sortTable"
            @confirm="sortConfirmFun">
        </SortTableModal>
    </div>
</template>

<script>
    import GroupItem from './GroupItem'
    import MenuActionPopup from '../../list/menu/components/MenuActionPopup'
    import GroupActionPopup from '../../list/group/components/GroupActionPopup'
    import {mapState} from 'vuex'
    import {
        menu_list_first,
        menu_parents,
        menu_sort
    } from '@/api/modules/product'

    export default {
        components: {
            GroupItem,
            MenuActionPopup,
            GroupActionPopup
        },
        props: {
            checkAllMenu: {
                type: Boolean,
                default: false
            }
        },
        data() {
            this.sortColumns = [
                {key: 'sort', label: ''},
                {key: 'name', label: this.$t('menuName')}
            ]
            return {
                //搜索内容
                menuName: '',
                groupMenuArr: [
                    // {
                    //   menuName: '菜单名称',
                    //   highlight: false,
                    //   childs: [
                    //     {
                    //       key: 1,
                    //       menuName: '菜单分组',
                    //       //是否高亮
                    //       highlight: false,
                    //       active: false,
                    //       childs: [
                    //         {key: 1, menuName: '我是二级', active: false},
                    //         {key: 2, menuName: '我是二级2', active: false},
                    //         {key: 3, menuName: '我是二级3', active: false}
                    //       ]
                    //     }
                    //   ]
                    // }
                ],
                sortVisible: false,
                sortTable: []
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail']),
            ...mapState('recommend', ['curFirstGroup']),
        },
        watch: {
            sortVisible(newVal) {
                if (!newVal) {
                    return
                }
                menu_parents({
                    merchantId: this.merchantDetail.merchantId,
                    menuName: ''
                }).then(res => {
                    this.sortTable = res
                })
            },
            checkAllMenu(newVal) {
                if (!newVal) {
                    return
                }
                //设置当前选中的分组
                this.$store.commit('recommend/SET_CUR_FIRST_GROUP', {})
                this.groupMenuArr = this.groupMenuArr.map(menu => {
                    menu.childs = menu.childs.map(item => {
                        item.active = false
                        return item
                    })
                    return menu
                })
            }
        },
        created() {
            this.menuListFirst()
            this.$bus.$on('menuListFirst', this.menuListFirst)
        },
        beforeDestroy() {
            this.$bus.$off('menuListFirst')
        },
        methods: {
            menuListFirst() {
                menu_list_first({
                    menuName: this.menuName,
                    merchantId: this.merchantDetail.merchantId
                }).then((res) => {
                    const {curFirstGroup} = this
                    //对搜索的内容进行高亮显示
                    this.groupMenuArr = res?.map(menu => {
                        if (this.menuName && menu.menuName.includes(this.menuName)) {
                            menu.highlight = true
                        }
                        //遍历一级分组
                        menu.childs = menu.childs.map(child => {
                            if (this.menuName && child.menuName.includes(this.menuName)) {
                                child.highlight = true
                            }
                            //判断vuex中是否已经有选中的对象，有的话则高亮
                            if (curFirstGroup?.menuId && child.menuId === curFirstGroup.menuId) {
                                child.active = true
                                this.groupChangeFun(child)
                            }
                            return child
                        })
                        return menu
                    })
                })
            },
            addGroupFun(obj) {
                this.$store.commit('groupList/SET_ACTION_POPUP', {
                    visible: true,
                    pathForm: {
                        menu: {
                            ...obj,
                            id: obj.menuId,
                            name: obj.menuName
                        }
                    }
                })
            },
            groupChangeFun(val) {
                //设置当前选中的分组
                this.$store.commit('recommend/SET_CUR_FIRST_GROUP', val)
                this.$store.commit('recommend/SET_CUR_SECOND_GROUP', {})
                this.$store.commit('recommend/SET_CUR_TERTIARY_GROUP', {})
                //取消勾选全部菜单
                this.$emit('update:checkAllMenu', false)
                this.groupMenuArr = this.groupMenuArr.map(menu => {
                    menu.childs = menu.childs.map(item => {
                        item.active = val.menuName === item.menuName
                        return item
                    })
                    return menu
                })
            },
            creatMenuFun() {
                this.$store.commit('menuList/SET_ACTION_POPUP', {
                    visible: true
                })
            },
            sortConfirmFun(list, {showSubmitLoading}) {
                showSubmitLoading(true)
                menu_sort({
                    merchantId: this.merchantDetail.merchantId,
                    pbSortDTO: {
                        sorts: [...list]
                    }
                }).then(res => {
                    this.menuListFirst()
                    showSubmitLoading(false)
                    this.sortVisible = false
                    this.$message.success()
                })
            }
        }
    }

</script>

<style lang="scss" scoped>
    .group {
        width: 300px;
        height: inherit;
        border-right: 1px solid #E6E6E6;
        box-sizing: border-box;
    }

    .listWrp {
        width: inherit;
        height: calc(100% - 300px);
    }

    .h-46 {
        height: 46px;
    }
</style>
