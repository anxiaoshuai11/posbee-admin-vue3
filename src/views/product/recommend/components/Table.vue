<template>
    <section class="px-40 px-md-28 px-sm-28">
        <div class="item w-100 p-20 mb-12 d-flex justify-content-between" v-for="(item, index) in tableData" :key="index">
            <b-img class="image" :src="item.image || imageEmpty" alt=""/>
            <div class="d-flex align-items-center flex-fill text-truncate text-wrap mx-12">
                <b-link @click="editFun(item)" :to="{}" class="font-weight-bold d-block">
                    {{item.name}}
                </b-link>
            </div>
            <div class="d-flex align-items-center text-truncate text-wrap" style="min-width:60px">{{priceTextFun(item)}}</div>
            <div class="d-flex justify-content-between justify-content-end ml-12">
                <b-dropdown right no-caret variant="link" class="d-lg-none py-0 h-32">
                    <template #button-content>
                        <!--更多-->
                        {{ $t("actions") }}
                    </template>
                    <b-dropdown-item @click="editFun(item)">{{
                    $t("edit")
                    }}</b-dropdown-item>
                    <b-dropdown-item @click="moveGroupFun(item)">{{
                    $t("move")
                    }}</b-dropdown-item>
                    <b-dropdown-divider></b-dropdown-divider>
                    <b-dropdown-item @click="deleteFun([item.assId])">{{
                    $t("remove")
                    }}</b-dropdown-item>
                </b-dropdown>
                <div class="justify-content-end d-lg-flex d-none" style="min-width:130px;">
                    <b-button
                        v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                        variant="flat-primary"
                        class="p-0"
                        @click="editFun(item)"
                    >{{$t('edit')}}
                    </b-button>
                    <b-button
                        v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                        variant="flat-primary"
                        class="p-0 ml-8"
                        @click="moveGroupFun(item)"
                    >{{$t('move')}}
                    </b-button>
                    <b-button
                        v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                        variant="flat-primary"
                        class="p-0 ml-8"
                        @click="deleteFun([item.assId])"
                    >{{$t('remove')}}
                    </b-button>
                </div>
            </div>
        </div>
        <!--移动分组-->
        <MoveGroupModal ref="MoveGroupModal" :curItem="curItem"></MoveGroupModal>
    </section>
</template>

<script>
    import Dropdown from './Dropdown'
    import MoveGroupModal from '../components/MoveGroupModal'
    import {mapState} from 'vuex'
    import {
        meal_list_recommend_menu,
        meal_menu_ass_remove
    } from '@/api/modules/product'

    export default {
        components: {
            Dropdown,
            MoveGroupModal
        },
        props: {
            tableData: {
                type: Array,
                default: () => []
            }
        },
        data() {
            return {
                imageEmpty: require('../../../../assets/image/common/image-empty.png'),
                curItem: {}
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        methods: {
            deleteFun(ids) {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$bus.$emit('confirmModal', {
                    visible: true,
                    content: this.$t('sureMoveItem'),
                    confirmCallback: ({hideModal, showSubmitLoading}) => {
                        showSubmitLoading(true)

                        meal_menu_ass_remove({
                            ids,
                            merchantId: this.merchantDetail.merchantId
                        }).then(res => {
                            this.$message.success()
                            this.$bus.$emit('updateRecommendMenuList')
                            hideModal()
                            showSubmitLoading(false)
                        })
                    }
                })
            },
            priceTextFun(val) {
                if(val.priceStrategyType === 1) {
                    return `$${Number(val.basePrice) / 100}`
                }else {
                    //多规格
                    if(val.minPrice === val.maxPrice) {
                        return  `$${Number(val.minPrice) / 100}`
                    }else {
                        return `$${Number(val.minPrice) / 100} - $${Number(val.maxPrice) / 100}`
                    }
                }
            },
            editFun(item) {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.$store.commit('mealList/SET_ACTION_POPUP', {
                    visible: true,
                    id: item.mealId
                })
            },
            moveGroupFun(item) {
                if (this.$permissionIntercept(this.$route.name)) return;
                this.curItem = item
                this.$refs.MoveGroupModal.visible = true
            }
        }
    }

</script>

<style lang="scss" scoped>
    .header {
        height: 72px;
        position: sticky;
        top: 0;
        background-color: #ffffff;
    }

    .item {
        background-color: #FBFAFF;

        .image {
            width: 40px;
            height: 40px;
        }
    }
</style>
