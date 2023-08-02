<template>
    <section class="px-40">
        <div class="item w-100 p-20 mb-12 d-flex align-items-center" v-for="(item, index) in tableData" :key="index">
            <b-img class="image" :src="item.image || imageEmpty" alt=""/>
            <div style="width: 50%;" class="mx-20">
                <b-link @click="editFun(item)" :to="{}" class="font-weight-bold d-block text-nowrap">
                    {{item.name}}
                </b-link>
            </div>
            <div style="width: 20%;">{{priceTextFun(item)}}</div>
            <div style="width: 30%" class="d-flex justify-content-end">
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
                    class="p-0 ml-40"
                    @click="moveGroupFun(item)"
                >{{$t('move')}}
                </b-button>
                <b-button
                    v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                    variant="flat-primary"
                    class="p-0 ml-40"
                    @click="deleteFun([item.assId])"
                >{{$t('remove')}}
                </b-button>
            </div>
        </div>
        <MealActionPopup></MealActionPopup>
        <!--移动分组-->
        <MoveGroupModal ref="MoveGroupModal" :curItem="curItem"></MoveGroupModal>
    </section>
</template>

<script>
    import Dropdown from './Dropdown'
    import MealActionPopup from '../../list/meal/components/MealActionPopup'
    import MoveGroupModal from '../components/MoveGroupModal'
    import {mapState} from 'vuex'
    import {
        meal_list_recommend_menu,
        meal_menu_ass_remove
    } from '@/api/modules/product'

    export default {
        components: {
            Dropdown,
            MealActionPopup,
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
                this.$store.commit('mealList/SET_ACTION_POPUP', {
                    visible: true,
                    id: item.mealId
                })
            },
            moveGroupFun(item) {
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
