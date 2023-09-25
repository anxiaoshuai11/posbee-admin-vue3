<template>
    <section class="w-100">
        <b-row class="px-0 pt-40 m-0 align-items-center">
            <b-col class="p-0 m-0" lg="8" md="12" sm="12">
                <b-form-group
                    :label="$t('menuName')"
                    label-for="input-default"
                >
                    <b-row class="m-0 ">
                        <b-col lg="3" md="6" sm="12" class="p-0">
                            <b-form-input v-model="kewords" :placeholder="$t('placeholder.inputmenuName')"/>
                        </b-col>
                        <b-col lg="9" md="6" sm="12" class="pl-40">
                            <b-button
                                v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                                variant="primary"
                                class="px-32"
                                @click="getMenuParents"
                            >{{$t('query')}}
                            </b-button>
                            <b-button
                                class="resetBtn cancel-btn ml-20 px-32"
                                variant="outline-primary"
                                @click="kewords = ''"
                            >{{$t('reset')}}
                            </b-button>
                        </b-col>
                    </b-row>
                </b-form-group>
            </b-col>
            <b-col lg="4" md="12" sm="12" class="p-0 m-0 d-flex justify-content-end align-items-center">
                <!-- 已选择 <span class="text-danger">{{tableChecked.length}}</span> 个菜单 -->
                <span class="mr-20" v-html="`${langReplace(this.$t('selectNumMenu'), String(tableChecked.length))}`"></span>
                <b-button
                    v-ripple.400="'rgba(255, 255, 255, 0.15)'"
                    variant="danger"
                    class="px-32"
                    @click="changePriceFun"
                >{{$t('changePrice')}}
                </b-button>
            </b-col>
        </b-row>
        <div class="w-100 border-e6e6e6 mt-40">
            <div class="table-header d-flex align-items-center px-20">
                <div class="check-header d-flex align-items-center">
                    <b-form-checkbox v-model="isCheckAll" @change="checkAllChange">
                        <span class="color999">{{$t('allSelected')}}</span>
                    </b-form-checkbox>
                </div>
            </div>
            <vue-perfect-scrollbar
                :settings="{maxScrollbarLength: 150}"
                class="tableScrollWrp"
            >
                <div class="table-item px-20" v-for="(item, index) in tableData" :key="index">
                    <b-form-checkbox v-model="tableChecked" :value="item.id"/>
                    <span class="ml-40">{{item.name}}</span>
                </div>
            </vue-perfect-scrollbar>
        </div>
        <ChangePriceModal
            mode="menu"
            ref="ChangePriceModal"
            :optionType="2"
            :allMealTable="tableData"
            :checkIds="tableChecked"
            :activeIndex="activeIndex">
        </ChangePriceModal>
    </section>
</template>

<script>
    import ChangePriceModal from './ChangePriceModal'
    import {tableCheck} from '@/mixins/tableCheck'
    import {mapState} from 'vuex'
    import {menu_parents} from '@/api/modules/product'

    export default {
        components: {
            ChangePriceModal
        },
        props: {
            activeIndex: {
                type: [String, Number],
                default: 0
            }
        },
        mixins: [tableCheck],
        data() {
            return {
                kewords: '',
                tableData: [],
                tableChecked: [],
            }
        },
        computed: {
            ...mapState('user', ['merchantDetail'])
        },
        created() {
            this.getMenuParents()
        },
        methods: {
            getMenuParents() {
                menu_parents({
                    menuName: this.kewords,
                    merchantId: this.merchantDetail.merchantId
                }).then(res => {
                    this.tableData = res || []
                })
            },
            changePriceFun() {
                if (!this.tableChecked.length) {
                    this.$message.show({
                        title: this.$t('placeholder.selectmenu'),
                        icon: 'none',
                        variant: 'secondary'
                    })
                    return
                }
                this.$refs.ChangePriceModal.visible = true
            }
        }
    }

</script>

<style lang="scss" scoped>
    .table-header {
        width: 100%;
        background-color: #F5F5FA;
    }

    .tableScrollWrp {
        height: 56vh;
    }

    .table-item {
        min-height: 60px;
        display: flex;
        align-items: center;
        border-bottom: 1px solid #e6e6e6;
    }
</style>
